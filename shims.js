/* היומן שלי — שכבת המכשיר: אחסון מקומי (IndexedDB), סנכרון ל־Google Drive, זיהוי דיבור של הטלפון, כותרת AI.
   החלק הזה מחליף את מה ש־Claude נתן ליומן הקודם, עם אותו ממשק, כך שקוד היומן עצמו כמעט לא השתנה. */
(() => {
'use strict';
const CFG = window.JCONFIG || {};
const $ = s => document.querySelector(s);

/* ================= local store ================= */
const IDB_NAME = 'journal-app', IDB_STORE = 'docs';
let idb = null;
const mem = new Map();          // path -> {path, body, u, dirty, del, rid}
function idbOpen() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(IDB_NAME, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(IDB_STORE, { keyPath: 'path' });
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
}
function idbAll() {
  return new Promise((res, rej) => {
    const t = idb.transaction(IDB_STORE, 'readonly').objectStore(IDB_STORE).getAll();
    t.onsuccess = () => res(t.result || []); t.onerror = () => rej(t.error);
  });
}
function idbPut(rec) {
  return new Promise((res, rej) => {
    const tx = idb.transaction(IDB_STORE, 'readwrite'); tx.objectStore(IDB_STORE).put(rec);
    tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error);
  });
}
const ready = (async () => {
  try { idb = await idbOpen(); for (const r of await idbAll()) mem.set(r.path, r); }
  catch (e) { console.warn('IndexedDB unavailable', e); }
  try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {}
})();

/* snapshots in the shape the journal code expects */
const md = pending => ({ fromCache: false, hasPendingWrites: !!pending });
const last = p => p.split('/').pop();
const parent = p => p.split('/').slice(0, -1).join('/');
const snap = (p, pending) => { const r = mem.get(p); const ex = !!(r && !r.del && r.body);
  return { id: last(p), exists: ex, data: () => (ex ? r.body : undefined), metadata: md(pending) }; };
const docL = [], colL = [];
function notify(p, type, pending) {
  for (const l of docL) if (l.p === p) l.cb(snap(p, pending));
  const par = parent(p);
  for (const l of colL) if (l.p === par) {
    const s = snap(p, pending); const d = type === 'removed' ? { ...s, exists: true, data: () => ({}) } : s;
    l.cb({ docs: [], size: 0, empty: true, docChanges: () => [{ type, doc: d, oldIndex: -1, newIndex: -1 }], metadata: md(pending) });
  }
}
async function localSet(p, body) {
  const old = mem.get(p);
  const rec = { path: p, body: JSON.parse(JSON.stringify(body)), u: Number(body.u) || Date.now(), dirty: 1, del: 0, rid: old && old.rid };
  mem.set(p, rec); if (idb) await idbPut(rec);
  notify(p, old && !old.del ? 'modified' : 'added', true);
  Sync.soon();
}
async function localDel(p) {
  const old = mem.get(p); if (!old || old.del) return;
  const rec = { ...old, body: null, del: 1, dirty: 1, u: Date.now() };
  mem.set(p, rec); if (idb) await idbPut(rec);
  notify(p, 'removed', true); Sync.soon();
}
const docRef = p => ({
  id: last(p), path: p,
  get: async () => { await ready; return snap(p); },
  set: async body => { await ready; await localSet(p, body); },
  update: async body => { await ready; const r = mem.get(p); if (!r || r.del) throw { code: 'invalid_argument' }; await localSet(p, { ...r.body, ...body }); },
  delete: async () => { await ready; await localDel(p); },
  onSnapshot(cb) { docL.push({ p, cb }); ready.then(() => setTimeout(() => cb(snap(p)), 0)); return () => { const i = docL.findIndex(l => l.cb === cb); if (i >= 0) docL.splice(i, 1); }; },
  collection: c => colRef(p + '/' + c)
});
const colRef = p => ({
  path: p,
  doc: id => docRef(p + '/' + (id || ('d' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7)))),
  onSnapshot(cb) {
    colL.push({ p, cb });
    ready.then(() => setTimeout(() => {
      const ks = [...mem.values()].filter(r => parent(r.path) === p && !r.del && r.body).map(r => r.path);
      cb({ docs: ks.map(k => snap(k)), size: ks.length, empty: !ks.length, docChanges: () => ks.map(k => ({ type: 'added', doc: snap(k), oldIndex: -1, newIndex: -1 })), metadata: md(false) });
    }, 0));
    return () => { const i = colL.findIndex(l => l.cb === cb); if (i >= 0) colL.splice(i, 1); };
  }
});
const dbNs = { doc: docRef, collection: colRef, hasLocal: async p => { await ready; const r = mem.get(p); return !!(r && !r.del); } };

/* ================= Google Drive sync (appDataFolder: hidden, only this app sees it) ================= */
const Sync = (() => {
  const SCOPE = 'https://www.googleapis.com/auth/drive.appdata';
  let token = null, tokenExp = 0, tokenClient = null, timer = null, running = false, again = false, state = 'idle', progress = null; // progress: {done,total} while pages come from Drive
  try { const t = JSON.parse(localStorage.getItem('jg-token') || 'null'); if (t && t.exp > Date.now() + 60000) { token = t.v; tokenExp = t.exp; } } catch (e) {}
  const configured = () => !!CFG.googleClientId;
  const wanted = () => { try { return localStorage.getItem('jg-on') === '1'; } catch (e) { return false; } };
  const pendingCount = () => [...mem.values()].filter(r => r.dirty).length;
  function show() {
    const el = $('#sync'); if (!el) return;
    const n = pendingCount();
    let t = '✓', title = 'הכול שמור במכשיר ומסונכרן', err = false;
    if (state === 'syncing') { t = progress && progress.total > 20 ? `${progress.done}/${progress.total}` : '…'; title = 'מסנכרן'; }
    else if (!configured() || !wanted()) { t = n ? '●' : '✓'; title = 'שמור במכשיר (סנכרון לא מחובר)'; }
    else if (!navigator.onLine) { t = n ? '☁︎' : '✓'; title = n ? `${n} שינויים יסונכרנו כשיחזור אינטרנט` : 'שמור במכשיר'; }
    else if (state === 'auth') { t = '⟲'; title = 'צריך להתחבר שוב ל־Google — לחץ'; err = true; }
    else if (state === 'error') { t = '!'; title = 'הסנכרון נכשל — ננסה שוב'; err = true; }
    else if (n) { t = '…'; title = 'ממתין לסנכרון'; }
    el.textContent = t; el.title = title; el.className = err ? 'err' : ''; el.style.cursor = 'pointer';
  }
  function loadGis() {
    return new Promise((res, rej) => {
      if (window.google && google.accounts && google.accounts.oauth2) return res();
      const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true;
      s.onload = () => res(); s.onerror = () => rej(new Error('gis')); document.head.appendChild(s);
    });
  }
  // nothing in a sync may wait forever: a stuck step left the mark on '…' and blocked every later sync
  const within = (p, ms, what) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error(what || 'net')), ms))]);
  const AUTH = String(CFG.authServer || '').replace(/\/+$/, '');
  const ls = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} } };
  function keep(at, exp) {
    token = at; tokenExp = Date.now() + (Number(exp) || 3600) * 1000;
    ls.set('jg-token', JSON.stringify({ v: token, exp: tokenExp })); ls.set('jg-on', '1');
    return token;
  }
  async function post(p, b) {
    const r = await within(fetch(AUTH + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }), 30000);
    return { status: r.status, j: await r.json().catch(() => ({})) };
  }
  // with the helper server: a long-lived permission kept (sealed) on this device, renewed quietly — no sign-in window
  async function codeFlow(retried) {
    const code = await within(new Promise((res, rej) => {
      google.accounts.oauth2.initCodeClient({
        client_id: CFG.googleClientId, scope: SCOPE, ux_mode: 'popup',
        callback: r => r && r.code ? res(r.code) : rej(new Error('auth')),
        error_callback: () => rej(new Error('auth'))
      }).requestCode();
    }), 180000, 'auth');
    const { status, j } = await post('/exchange', { code });
    if (status !== 200 || !j.access_token) throw new Error('auth');
    if (j.sealed) { ls.set('jg-seal', j.sealed); return keep(j.access_token, j.expires_in); }
    // Google gave no long-lived permission because an older one exists: clear it and ask once more
    await within(new Promise(r => { try { google.accounts.oauth2.revoke(j.access_token, r); } catch (e) { r(); } }), 8000).catch(() => {});
    if (retried) throw new Error('auth');
    return codeFlow(true);
  }
  async function getToken(interactive) {
    if (token && tokenExp > Date.now() + 60000) return token;
    if (!configured()) throw new Error('not-configured');
    if (AUTH && ls.get('jg-seal')) {
      let res;
      try { res = await post('/refresh', { sealed: ls.get('jg-seal') }); } catch (e) { throw new Error('net'); }
      if (res.status === 200 && res.j.access_token) return keep(res.j.access_token, res.j.expires_in);
      if (res.status === 401) ls.set('jg-seal', null); else throw new Error('net');
    }
    // never open Google's sign-in window by itself: that pulls the person out of the app in the middle of writing.
    // Pages stay saved on the device; sync waits until the person taps the sync mark.
    if (!interactive) throw new Error('auth');
    await within(loadGis(), 30000);
    if (AUTH) return codeFlow(false);
    return within(new Promise((res, rej) => {
      tokenClient = google.accounts.oauth2.initTokenClient({
        client_id: CFG.googleClientId, scope: SCOPE,
        callback: r => r && r.access_token ? res(keep(r.access_token, r.expires_in)) : rej(new Error('auth')),
        error_callback: () => rej(new Error('auth'))
      });
      tokenClient.requestAccessToken({ prompt: wanted() ? '' : 'consent' }); // after the first time: no consent screen again
    }), 180000, 'auth');
  }
  async function api(path, opts = {}, raw) {
    let r;
    for (let i = 0; i < 2; i++) {
      const t = await getToken(false);
      r = await within(fetch('https://www.googleapis.com/' + path, { ...opts, headers: { ...(opts.headers || {}), Authorization: 'Bearer ' + t } }), 60000);
      if (r.status !== 401) break;
      token = null; tokenExp = 0; ls.set('jg-token', null); // expired early: renew once (quietly, with the helper server)
    }
    if (r.status === 401) throw new Error('auth');
    if (!r.ok) throw new Error('http ' + r.status);
    return raw ? r : r.json();
  }
  const fname = p => encodeURIComponent(p);
  async function listRemote() {
    const out = []; let pt = '';
    do {
      const q = `drive/v3/files?spaces=appDataFolder&pageSize=1000&fields=nextPageToken,files(id,name,appProperties)${pt ? '&pageToken=' + encodeURIComponent(pt) : ''}`;
      const j = await api(q); out.push(...(j.files || [])); pt = j.nextPageToken || '';
    } while (pt);
    return out;
  }
  async function upload(rec) {
    const meta = { name: fname(rec.path), appProperties: { u: String(rec.u), d: rec.del ? '1' : '0' } };
    const content = JSON.stringify({ path: rec.path, u: rec.u, del: rec.del ? 1 : 0, body: rec.del ? null : rec.body });
    const b = 'jb' + Math.random().toString(36).slice(2);
    const body = `--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(rec.rid ? { appProperties: meta.appProperties } : { ...meta, parents: ['appDataFolder'] })}\r\n--${b}\r\nContent-Type: application/json\r\n\r\n${content}\r\n--${b}--`;
    const url = rec.rid ? `upload/drive/v3/files/${rec.rid}?uploadType=multipart&fields=id` : 'upload/drive/v3/files?uploadType=multipart&fields=id';
    const j = await api(url, { method: rec.rid ? 'PATCH' : 'POST', headers: { 'Content-Type': 'multipart/related; boundary=' + b }, body });
    return j.id;
  }
  async function run(interactive) {
    if (!configured() || (!wanted() && !interactive)) { show(); return; }
    if (!navigator.onLine) { show(); return; }
    if (running) { again = true; return; }
    running = true; state = 'syncing'; show();
    try {
      await ready;
      if (interactive) await getToken(true);
      const remote = await listRemote();
      const byPath = new Map();
      for (const f of remote) { const p = decodeURIComponent(f.name); const u = Number(f.appProperties?.u) || 0; const prev = byPath.get(p); if (!prev || u > prev.u) byPath.set(p, { id: f.id, u, del: f.appProperties?.d === '1' }); }
      // 1. pull newer remote copies — the journal's key and settings first, then pages, a few at a time;
      //    one file that fails does not stop the rest (it is tried again on the next sync)
      const order = p => /\/vault$/.test(p) ? 0 : /\/meta$/.test(p) ? 1 : 2;
      const todo = [...byPath].filter(([p, r]) => { const loc = mem.get(p); if (loc && !loc.rid) { loc.rid = r.id; if (idb) idbPut(loc); } return !(loc && loc.u >= r.u); })
        .sort((x, y) => order(x[0]) - order(y[0]));
      let failed = 0; progress = { done: 0, total: todo.length };
      const one = async ([p, r]) => {
        try {
          const loc = mem.get(p);
          const res = await api(`drive/v3/files/${r.id}?alt=media`, {}, true);
          const j = await within(res.json(), 60000);
          const rec = { path: p, body: j.del ? null : j.body, u: Number(j.u) || r.u, dirty: 0, del: j.del ? 1 : 0, rid: r.id };
          const had = loc && !loc.del;
          mem.set(p, rec); if (idb) await idbPut(rec);
          if (rec.del) { if (had) notify(p, 'removed', false); }
          else notify(p, had ? 'modified' : 'added', false);
        } catch (e) { if (String(e && e.message).includes('auth')) throw e; failed++; console.warn('pull', p, e); }
        progress.done++; if (progress.total > 20 && progress.done % 10 === 0) show();
      };
      const head = todo.filter(([p]) => order(p) < 2), rest = todo.filter(([p]) => order(p) === 2);
      for (const t of head) await one(t);
      for (let i = 0; i < rest.length; i += 6) await Promise.all(rest.slice(i, i + 6).map(one));
      // 2. push local changes
      for (const rec of [...mem.values()].filter(r => r.dirty)) {
        const r = byPath.get(rec.path); if (r && !rec.rid) rec.rid = r.id;
        rec.rid = await upload(rec); rec.dirty = 0; if (idb) await idbPut(rec);
      }
      state = failed ? 'error' : 'idle';
    } catch (e) {
      state = String(e && e.message).includes('auth') ? 'auth' : 'error';
      console.warn('sync', e);
    } finally {
      running = false; progress = null; show();
      if (again) { again = false; soon(); }
      else if (state === 'error') { clearTimeout(timer); timer = setTimeout(() => run(false), 30000); }
    }
  }
  function soon() { show(); clearTimeout(timer); timer = setTimeout(() => run(false), 1500); }
  addEventListener('online', () => soon()); addEventListener('offline', () => show());
  document.addEventListener('visibilitychange', () => { if (!document.hidden) soon(); });
  setInterval(() => { if (!document.hidden) run(false); }, 60000);
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#sync') && !running) run(true); }); // tap the mark = sync now
  return { soon, run, connect: () => run(true), configured, wanted, show, get state() { return state; }, get progress() { return progress; }, token: () => getToken(false),
    disconnect() { const sealed = ls.get('jg-seal'); if (AUTH && sealed) post('/revoke', { sealed }).catch(() => {}); ls.set('jg-on', null); ls.set('jg-token', null); ls.set('jg-seal', null); token = null; tokenExp = 0; show(); },
    pendingCount };
})();
window.JSync = Sync;
ready.then(() => Sync.soon());

/* ================= speech: the phone's own recognizer ================= */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const dictNs = SR ? (() => {
  let rec = null, want = false, onP = () => {}, onF = () => {}, onS = () => {}, stopRes = null;
  function make() {
    const r = new SR(); r.lang = CFG.speechLang || 'he-IL'; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
    r.onresult = ev => { let interim = '';
      for (let i = ev.resultIndex; i < ev.results.length; i++) { const t = ev.results[i][0].transcript; if (ev.results[i].isFinal) { if (t.trim()) onF({ text: t.trim() }); } else interim += t; }
      onP({ text: interim.trim() }); };
    r.onerror = ev => { if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') { want = false; onS({ state: 'idle', reason: 'not_granted' }); } };
    r.onend = () => { if (want) { try { r.start(); return; } catch (e) { setTimeout(() => { if (want) { try { rec = make(); rec.start(); } catch (e2) { want = false; onS({ state: 'idle', reason: 'error' }); } } }, 150); return; } }
      onS({ state: 'idle', reason: 'stopped' }); if (stopRes) { stopRes(); stopRes = null; } };
    return r;
  }
  return {
    start() { want = true; rec = make(); try { rec.start(); onS({ state: 'listening' }); return Promise.resolve(); } catch (e) { want = false; return Promise.reject({ code: 'dismissed' }); } },
    stop() { want = false; return new Promise(res => { stopRes = res; try { rec && rec.stop(); } catch (e) { res(); } setTimeout(res, 900); }); },
    onPartial: f => { onP = f; }, onFinal: f => { onF = f; }, onState: f => { onS = f; }
  };
})() : null;

/* ================= AI title (optional: the person's own Anthropic API key) ================= */
function aiKey() { try { return localStorage.getItem('j-ai-key') || ''; } catch (e) { return ''; } }
/* without a key of one's own: AI runs through the journal's helper server, on the owner's account, within limits */
async function aiViaServer(prompt, opts) {
  if (!navigator.onLine) throw { code: 'offline' };
  let t; try { t = await window.JSync.token(); } catch (e) { throw { code: 'need_sync' }; }
  const ac = new AbortController(); const tm = setTimeout(() => ac.abort(), 170000);
  let r;
  try { r = await fetch(String(CFG.authServer).replace(/\/+$/, '') + '/ai', { method: 'POST', signal: ac.signal,
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + t },
    body: JSON.stringify({ kind: opts.maxTokens > 1000 ? 'fix' : 'title', prompt: String(prompt) }) }); }
  catch (e) { clearTimeout(tm); throw { code: e && e.name === 'AbortError' ? 'timeout' : 'network', msg: String(e && e.message || e) }; }
  clearTimeout(tm);
  const j = await r.json().catch(() => ({}));
  if (j.who) { try { localStorage.setItem('j-ai-who', j.who); } catch (e) {} }
  if (r.status === 429) throw { code: 'limit', msg: j.error };
  if (r.status === 401) throw { code: 'not_recognized' };
  if (!r.ok) throw { code: 'error', status: r.status, msg: j.error === 'ai_not_configured' ? 'השרת עוד לא הוגדר ל־AI' : (j.msg || j.error || '') };
  return { text: j.text || '', truncated: j.stop === 'max_tokens', stop: j.stop, kinds: j.kinds };
}
const sampleNs = (aiKey() || CFG.authServer) ? Object.assign(async (prompt, opts = {}) => {
  if (!aiKey()) return aiViaServer(prompt, opts);
  if (!navigator.onLine) throw { code: 'offline' };
  const ac = new AbortController(); const tm = setTimeout(() => ac.abort(), 150000);
  let r;
  try { r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST', signal: ac.signal,
    headers: { 'content-type': 'application/json', 'x-api-key': aiKey(), 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
    body: JSON.stringify({ model: opts.maxTokens > 1000 ? (CFG.aiFixModel || 'claude-sonnet-5-5') : (CFG.aiModel || 'claude-haiku-5-5'), max_tokens: Number(opts.maxTokens) || 300, messages: [{ role: 'user', content: String(prompt) }] })
  }); } catch (e) { clearTimeout(tm); throw { code: e && e.name === 'AbortError' ? 'timeout' : 'network', msg: String(e && e.message || e) }; }
  clearTimeout(tm);
  if (!r.ok) { let msg = ''; try { const ej = await r.json(); msg = (ej.error && ej.error.message) || ''; } catch (e) {}
    console.warn('AI error', r.status, msg);
    throw { code: r.status === 429 ? 'rate_limited' : (r.status === 401 || r.status === 403) ? 'not_granted' : 'error', status: r.status, msg }; }
  const j = await r.json();
  const blocks = j.content || [];
  return { text: blocks.filter(c => c.type === 'text').map(c => c.text || '').join(''), truncated: j.stop_reason === 'max_tokens', stop: j.stop_reason || '', kinds: blocks.map(c => c.type).join(',') };
}, {}) : null;

/* ================= the same door the journal code knocks on ================= */
const userNs = { id: async () => 'local', isOwner: async () => true };
window.claude = { use: async n => { await ready; return ({ db: dbNs, user: userNs, dictation: dictNs, sample: sampleNs })[n] || null; } };
})();
