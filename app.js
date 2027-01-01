
{
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ic={
 eye:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
 eyeOff:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-2.6 3.4M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/><path d="M3 3l18 18"/></svg>',
 book:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/></svg>',
 down:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
 edit:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
 search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',
 plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
 mic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
 sep:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 12h18M7 6h10M7 18h10"/></svg>',
 page:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 3h9l4 4v14H6z"/><path d="M12 10v7M8.5 13.5h7" stroke-linecap="round"/></svg>',
 fix:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19l3-9 3 9M5 16h4"/><path d="M13 15l3 3 5-7"/></svg>',
 alignL:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 10h10M4 14h16M4 18h10"/></svg>',
 ai:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/></svg>'
};
const DEF_CATS=[ /* what a new journal starts with; everyone can rename, recolor, add and delete */
 {id:'c2',name:'תובנות לעצמי',color:'#4f86c6'},{id:'c3',name:'תובנות התפתחות',color:'#4c9a6a'},{id:'c1',name:'מחשבות על זוגיות',color:'#d0708a'},
 {id:'c4',name:'רגשות — מה עובר עליי',color:'#c4643c'},{id:'c5',name:'רעיונות',color:'#d39a2e'},{id:'c6',name:'הכרת תודה',color:'#3a9fa3'},
 {id:'c7',name:'משאלות וחלומות',color:'#8a6fc4'},{id:'c8',name:'מטרות וכוונות',color:'#5b6b8c'}];
const CHANNEL=(window.JCONFIG||{}).channel||'stable';
const PERSONAL=!!(window.JCONFIG||{}).personal; /* features only for Yaron's own version */
if(CHANNEL==='beta'){document.title+=' · בטא';document.addEventListener('DOMContentLoaded',()=>{});const h=document.querySelector('.top h1');if(h)h.insertAdjacentHTML('beforeend','<span class="beta">בטא</span>')}
let S={books:[],periods:[],cats:[],places:[],lastPlace:'',u:0,entries:[]};
let mcpNs=null,db=null,user=null,dict=null,sample=null,uid=null,K=null,vault=null,base='';
let fB='',fP='',fC='',q='',cur=null,lastP=0,loaded=false;
const openP=new Set(),openB=new Set();
const bks=()=>Array.isArray(S.books)?S.books:(S.books=[]);
const pBook=p=>p&&p.book&&bks().some(b=>b.id===p.book)?p.book:'';
const bookOf=e=>pBook(perOf(e));
const apartE=e=>e.cats.some(id=>S.cats.find(c=>c.id===id)?.apart); /* pages shown only inside their separate category */
const showIn=(e,fc)=>fc?e.cats.includes(fc)&&(!apartE(e)||!!S.cats.find(c=>c.id===fc)?.apart):!apartE(e);

/* ---------- crypto ---------- */
const enc=new TextEncoder(),dec=new TextDecoder();
const b64=u=>{let s='';const a=new Uint8Array(u);for(let i=0;i<a.length;i++)s+=String.fromCharCode(a[i]);return btoa(s)};
const ub64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const rnd=n=>crypto.getRandomValues(new Uint8Array(n));
const ITER=310000;
async function pwKey(pw,salt,iter){const k=await crypto.subtle.importKey('raw',enc.encode(pw),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:iter,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function seal(key,bytes){const iv=rnd(12);const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,bytes);return{iv:b64(iv),ct:b64(ct)}}
async function open_(key,o){return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:ub64(o.iv)},key,ub64(o.ct)))}
const importK=raw=>crypto.subtle.importKey('raw',raw,'AES-GCM',true,['encrypt','decrypt']);
const encObj=async o=>seal(K,enc.encode(JSON.stringify(o)));
const decObj=async o=>JSON.parse(dec.decode(await open_(K,o)));
const B32='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function newRecovery(){const b=rnd(20);let s='';for(const x of b)s+=B32[x%32];return s.match(/.{4}/g).join('-')}
const normRec=s=>s.toUpperCase().replace(/[^A-Z0-9]/g,'');
async function wrapWith(secret,raw){const salt=rnd(16);const k=await pwKey(secret,salt,ITER);return{salt:b64(salt),...(await seal(k,raw))}}
async function unwrapWith(secret,w){const k=await pwKey(secret,ub64(w.salt),ITER);return open_(k,w)}
const LK=()=>'journal-key-'+uid;
const storeKey=raw=>{try{localStorage.setItem(LK(),b64(raw))}catch(e){}};
const loadKey=()=>{try{return localStorage.getItem(LK())}catch(e){return null}};
const dropKey=()=>{try{localStorage.removeItem(LK())}catch(e){}};

/* ---------- helpers ---------- */
const days=['ראשון','שני','שלישי','רביעי','חמישי','שישי','שבת'];
const pad=n=>String(n).padStart(2,'0');
const sd=s=>{if(!s)return'';const[y,m,d]=s.split('-');return `${d}/${m}/${y.slice(2)}`};
const part=h=>h<5?'בלילה':h<12?'בבוקר':h<15?'בצהריים':h<18?'אחר הצהריים':h<22?'בערב':'בלילה';
const fdate=e=>{const d=new Date(e.date);return `יום ${days[d.getDay()]}, ${pad(d.getDate())}/${pad(d.getMonth()+1)}/${String(d.getFullYear()).slice(2)}`};
const ftime=e=>{if(e.nt)return '';const d=new Date(e.date);return `${d.getHours()}:${pad(d.getMinutes())} ${part(d.getHours())}`};
const meta=e=>[fdate(e),ftime(e),e.place||''].filter(Boolean).join(' · ');
const nowStr=()=>{const d=new Date();return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`};
const day=e=>e.date.slice(0,10);
const perOf=e=>{if(e.pid){const p=S.periods.find(x=>x.id===e.pid);if(p)return p}return S.periods.find(p=>!p.ex&&day(e)>=p.from&&(!p.to||day(e)<=p.to))};
const inOrder=(p,list)=>p&&p.ex?list.sort((a,b)=>(a.ord??0)-(b.ord??0)):list;
/* ---------- rich text: bold / italic / underline and left-aligned lines, kept as invisible marks inside the text ---------- */
const MKI={'\uE001':['b',1],'\uE002':['b',0],'\uE003':['i',1],'\uE004':['i',0],'\uE005':['u',1],'\uE006':['u',0]},MKO={b:['\uE001','\uE002'],i:['\uE003','\uE004'],u:['\uE005','\uE006']},LTR='\uE010';
const isMk=c=>c>='\uE000'&&c<='\uE01F';
const plain=s=>String(s??'').replace(/[\uE000-\uE01F]/g,'');
/* index in the stored text of the letter at a plain-text position (marks before it are skipped) */
function rawAt(raw,off){let n=0;for(let i=0;i<raw.length;i++){if(isMk(raw[i]))continue;if(n===off)return i;n++}return raw.length}
function rawEndAt(raw,off){return off<=0?rawAt(raw,0):rawAt(raw,off-1)+1}
function toHTML(raw){raw=String(raw??'');if(!plain(raw)&&!raw.includes('\n'))return '';
 return raw.split('\n').map(line=>{let ltr=false;if(line[0]===LTR){ltr=true;line=line.slice(1)}
  const f={b:0,i:0,u:0};let out='',buf='';
  const fl=()=>{if(!buf)return;let h=esc(buf);if(f.u)h='<u>'+h+'</u>';if(f.i)h='<i>'+h+'</i>';if(f.b)h='<b>'+h+'</b>';out+=h;buf=''};
  for(const ch of line){const k=MKI[ch];if(k){fl();f[k[0]]=k[1]}else if(!isMk(ch))buf+=ch}fl();
  return `<div${ltr?' dir="ltr"':''}>${out||'<br>'}</div>`}).join('')}
function fromDOM(root){
 const lines=[];let ln=null;
 const fmt=n=>{const f={b:0,i:0,u:0};for(let x=n.parentNode;x&&x!==root;x=x.parentNode){if(x.nodeType!==1)continue;const t=x.tagName,st=x.style||{};
  if(t==='B'||t==='STRONG'||st.fontWeight==='bold'||+st.fontWeight>=600)f.b=1;if(t==='I'||t==='EM'||st.fontStyle==='italic')f.i=1;if(t==='U'||/underline/.test((st.textDecoration||'')+(st.textDecorationLine||'')))f.u=1}return f};
 const dirOf=n=>{for(let x=n;x&&x!==root;x=x.parentNode)if(x.nodeType===1&&x.getAttribute('dir'))return x.getAttribute('dir')==='ltr';return false};
 const start=ltr=>{ln={ltr,runs:[],used:false};lines.push(ln)};
 const walk=node=>{for(const n of node.childNodes){
  if(n.nodeType===3){const ps=n.data.split('\n');ps.forEach((s,k)=>{if(k||!ln)start(ln?ln.ltr:dirOf(n.parentNode));ln.used=true;if(s)ln.runs.push([s,fmt(n)])})}
  else if(n.nodeType===1){const t=n.tagName;
   if(t==='BR'){if(!ln)start(dirOf(n));ln.used=true;ln=null}
   else if(/^(DIV|P|LI|H\d|BLOCKQUOTE|PRE)$/.test(t)){const d=n.getAttribute('dir')?n.getAttribute('dir')==='ltr':dirOf(n.parentNode);if(!ln||ln.used)start(d);else ln.ltr=d;walk(n);ln=null}
   else walk(n)}}};
 walk(root);
 return lines.map(l=>{let s=l.ltr?LTR:'';const st={b:0,i:0,u:0};
  for(const[t,f]of l.runs){for(const k of['b','i','u'])if(st[k]!==f[k]){s+=MKO[k][f[k]?0:1];st[k]=f[k]}s+=t}
  for(const k of['b','i','u'])if(st[k])s+=MKO[k][1];return s}).join('\n');
}
function fragRaw(r){const d=document.createElement('div');d.appendChild(r.cloneContents());return fromDOM(d)}
/* how many letters of plain text come before (node,off) inside a section */
function plainOff(el,node,off){const r=document.createRange();r.selectNodeContents(el);try{r.setEnd(node,off)}catch(e){return 0}
 let n=plain(fragRaw(r)).length;if(node===el&&off>0&&off<el.childNodes.length&&el.childNodes[off].nodeType===1&&el.childNodes[off].tagName==='DIV')n++;return n}
function locate(el,off){const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let t,last=null;
 while((t=w.nextNode())){const s=plainOff(el,t,0);if(off>=s&&off<=s+t.length)return{node:t,offset:off-s};if(s>off)break;last=t}
 for(const d of el.querySelectorAll('div'))if(!plain(d.textContent)&&plainOff(el,d,0)===off)return{node:d,offset:0};
 if(last)return{node:last,offset:last.length};return{node:el,offset:el.childNodes.length}}
function selectPlain(el,a,b){const s=document.getSelection(),r=document.createRange();const A=locate(el,a);r.setStart(A.node,A.offset);if(b!=null&&b!==a){const B=locate(el,b);r.setEnd(B.node,B.offset)}else r.collapse(true);s.removeAllRanges();s.addRange(r)}
const caretTo=(el,off)=>selectPlain(el,off);
const text=e=>plain(e.pages.flat().join('\n'));
/* ---------- order: by date; on the same day a hand-set order (seq), then the time, then the import order ---------- */
function chronoCmp(a,b){const da=day(a),db=day(b);if(da!==db)return da<db?-1:1;
 if(a.seq!=null&&b.seq!=null&&a.seq!==b.seq)return a.seq-b.seq;
 if(a.date!==b.date)return a.date<b.date?-1:1;
 if(a.pid&&a.pid===b.pid&&a.ord!=null&&b.ord!=null&&a.ord!==b.ord)return a.ord-b.ord;
 return a.id<b.id?-1:a.id>b.id?1:0}
/* the pages read together with e, oldest first: same period, same kind (separate categories apart) */
function chainOf(e){const p=perOf(e),ap=apartE(e);return S.entries.filter(x=>(!isEmpty(x)||x===e)&&perOf(x)===p&&apartE(x)===ap).sort(chronoCmp)}
function numMap(){const m=new Map(),seen=new Set();for(const e of S.entries){if(seen.has(e.id)||isEmpty(e))continue;const ch=chainOf(e);ch.forEach((x,i)=>{seen.add(x.id);m.set(x.id,{n:i+1,t:ch.length})})}return m}
const suggest=t=>{const s=(t.split(/[.!?\n:—]/).find(x=>x.trim().length>3)||'').trim();if(!s)return'';const w=s.split(/\s+/);return w.slice(0,15).join(' ').replace(/[,،]$/,'')+(w.length>15?'…':'')};
const titleOf=e=>e.title||suggest(text(e))||'דף ללא כותרת';
const catById=id=>S.cats.find(c=>c.id===id);
const sorted=()=>[...S.entries].sort((a,b)=>b.date.localeCompare(a.date));
const isEmpty=e=>!e.title&&!text(e).trim();
const newId=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const editing=()=>{const a=document.activeElement;return !!a&&(a.classList?.contains('sec')||a.id==='ttl'||a.id==='q')};
function toast(m){const t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(t._t);t._t=setTimeout(()=>t.hidden=true,m.length>40?7000:3000)}
function setSync(s){if(window.JSync)JSync.show()}

/* ---------- storage ---------- */
const entriesCol=()=>db.doc(base+'/journal').collection('entries');
const metaRef=()=>db.doc(base+'/meta');
const vaultRef=()=>db.doc(base+'/vault');
const W={};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function writeDoc(key,ref,makeBody){
 const w=W[key]||(W[key]={});if(w.busy){w.again=true;return}
 w.busy=true;setSync('saving');
 try{do{w.again=false;const body=await makeBody();
   for(let t=0;;t++){try{body===null?await ref.delete():await ref.set(body);break}catch(e){if(e?.code==='unavailable'&&t<2){await sleep(800+Math.random()*1500);continue}throw e}}
  }while(w.again);w.retry=0;setSync('ok')}
 catch(e){setSync('err');if(e?.code==='quota_exceeded')toast('אין מקום פנוי לשמירה. כדאי למחוק דפים ישנים.');else{w.retry=(w.retry||2000)*2;setTimeout(()=>{w.again=false;writeDoc(key,ref,makeBody)},Math.min(w.retry,60000))}}
 finally{w.busy=false}
}
const dirty=new Set();let dT,mT;
const entryBody=e=>({date:e.date,place:e.place,title:e.title,cats:e.cats,pages:e.pages,u:e.u,...(e.pid?{pid:e.pid,ord:e.ord}:{}),...(e.nt?{nt:1}:{}),...(e.seq!=null?{seq:e.seq}:{}),...(e.src?{src:e.src}:{}),...(e.dlog&&e.dlog.length?{dlog:e.dlog}:{})});
function touch(e){e.u=Date.now();dirty.add(e.id);clearTimeout(dT);dT=setTimeout(flush,700)}
function flush(){for(const id of[...dirty]){const e=S.entries.find(x=>x.id===id);if(!e||isEmpty(e))continue;dirty.delete(id);writeDoc('e:'+id,entriesCol().doc(id),async()=>({u:e.u,...(await encObj(entryBody(e)))}))}}
function delEntry(e){S.entries=S.entries.filter(x=>x!==e);dirty.delete(e.id);writeDoc('e:'+e.id,entriesCol().doc(e.id),async()=>null)}
function metaTouch(){S.u=Date.now();clearTimeout(mT);mT=setTimeout(()=>writeDoc('meta',metaRef(),async()=>({u:S.u,...(await encObj({books:bks(),periods:S.periods,cats:S.cats,places:S.places,lastPlace:S.lastPlace,skipped:S.skipped||[],lex:S.lex||null,learn:S.learn||{},learnNo:S.learnNo||[],aiNo:S.aiNo||[]}))})),600)}
window.addEventListener('pagehide',()=>{clearTimeout(dT);flush()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(dT);flush()}});

let chain=Promise.resolve(),lastRemoteRender=0;
function subscribe(){
 const timer=setTimeout(()=>{if(!loaded){$('#main').innerHTML='<div class="empty">החיבור איטי… היומן ייטען ברגע שיהיה חיבור.</div>'}},10000);
 metaRef().onSnapshot(snap=>{if(!snap.exists||snap.metadata.hasPendingWrites)return;const b=snap.data();if(b.u<=S.u)return;chain=chain.then(async()=>{try{const m=await decObj(b);Object.assign(S,m,{u:b.u});refresh()}catch(e){}})},e=>console.warn(e));
 entriesCol().onSnapshot(snap=>{
  const ch=snap.docChanges(),fromCache=snap.metadata.fromCache;
  chain=chain.then(async()=>{
   for(const c of ch){const d=c.doc;
    if(c.type==='removed'){if(W['e:'+d.id]?.busy)continue;const l=S.entries.find(x=>x.id===d.id);if(l&&!(cur===l&&editing()))S.entries=S.entries.filter(x=>x!==l);continue}
    if(d.metadata.hasPendingWrites)continue;
    const b=d.data();const l=S.entries.find(x=>x.id===d.id);if(l&&l.u>=b.u)continue;
    if(l&&cur===l&&editing())continue;
    try{const e=await decObj(b);e.id=d.id;e.u=b.u;if(l)Object.assign(l,e);else S.entries.push(e)}catch(err){console.warn('decrypt',err)}
   }
   if(!loaded&&!fromCache){loaded=true;clearTimeout(timer)}
   if(!loaded&&fromCache&&ch.length)loaded=true;
   refresh();
  });
 },e=>{$('#main').innerHTML='<div class="empty">אין גישה לנתונים כרגע. נסה לרענן מאוחר יותר.</div>'});
}
function refresh(){if(document.body.classList.contains('dragmode')){refresh.later=true;return}if(!cur&&location.hash.length>1&&S.entries.some(e=>e.id===location.hash.slice(1))){route();return}renderSide();if(cur&&!S.entries.includes(cur)){location.hash='';return}if(editing())return;if(cur)renderEntry(cur);else renderLib()}

/* ---------- gate: setup / unlock ---------- */
const gate=$('#gate'),gbox=$('#gbox');
const UNAME='<input type="text" name="username" autocomplete="username" value="היומן שלי" readonly tabindex="-1" aria-hidden="true" style="position:absolute;opacity:0;width:1px;height:1px;pointer-events:none">';
function gateMsg(h){gate.hidden=false;gbox.innerHTML=`<h2>היומן שלי</h2>${h}`;gbox.onsubmit=e=>e.preventDefault()}
function gateSetup(){
 gateMsg(`<p>ברוך הבא. בוחרים סיסמה פעם אחת, וכל מה שתכתוב יוצפן איתה לפני שהוא נשמר.</p>
 <p class="note">את הסיסמה צריך רק כשמחברים מכשיר חדש, כמו המחשב. בכניסות רגילות היומן ייפתח ישר. אם שוכחים אותה, רק מפתח השחזור (שיוצג בשלב הבא) יכול לפתוח את היומן.</p>
 ${UNAME}<label for="p1">סיסמה (לפחות 8 תווים)</label><input type="password" id="p1" autocomplete="new-password" minlength="8" required>
 <label for="p2">שוב, לאימות</label><input type="password" id="p2" autocomplete="new-password" required>
 <div class="err" id="gerr"></div><div class="acts"><button class="pri" type="submit" id="gbtn">יצירת יומן מוצפן</button></div>
 ${window.JSync&&JSync.configured()?'<button type="button" class="link" id="ghave">כבר יש לי יומן — התחברות ל־Google</button>':''}`);
 if($('#ghave'))$('#ghave').onclick=()=>gateFirst();
 gbox.onsubmit=async ev=>{ev.preventDefault();const a=$('#p1').value,b=$('#p2').value;
  if(a.length<8)return $('#gerr').textContent='הסיסמה קצרה מדי';if(a!==b)return $('#gerr').textContent='הסיסמאות לא זהות';
  $('#gbtn').disabled=true;$('#gbtn').textContent='מצפין…';
  try{const raw=rnd(32);const rec=newRecovery();
   K=await importK(raw);
   vault={v:1,iter:ITER,pw:await wrapWith(a,raw),rk:await wrapWith(normRec(rec),raw),chk:await encObj({ok:1}),created:Date.now()};
   await vaultRef().set(vault);
   S.cats=DEF_CATS.map(c=>({...c}));S.u=Date.now();
   await metaRef().set({u:S.u,...(await encObj({books:bks(),periods:S.periods,cats:S.cats,places:S.places,lastPlace:S.lastPlace}))});
   storeKey(raw);gateRecovery(rec);
  }catch(e){$('#gbtn').disabled=false;$('#gbtn').textContent='יצירת יומן מוצפן';$('#gerr').textContent='משהו נכשל בשמירה. נסה שוב.'}};
}
function gateRecovery(rec){
 gateMsg(`<p><strong>מפתח השחזור שלך:</strong></p><div class="code" id="rcode">${esc(rec)}</div>
 <p class="note">שמור אותו במנהל הסיסמאות, ליד הסיסמה. אם תשכח את הסיסמה, רק המפתח הזה יפתח את היומן. הוא לא יוצג שוב.</p>
 <div class="acts"><button type="button" id="rcopy">העתקה</button></div>
 <label class="chk"><input type="checkbox" id="rok"> שמרתי את הסיסמה ואת מפתח השחזור</label>
 <div class="acts"><button class="pri" type="submit" id="rgo" disabled>לפתוח את היומן</button></div>`);
 $('#rcopy').onclick=()=>{navigator.clipboard?.writeText(rec).then(()=>toast('הועתק'),()=>toast('ההעתקה נחסמה — סמן את הטקסט והעתק ידנית'))};
 $('#rok').onchange=e=>$('#rgo').disabled=!e.target.checked;
 gbox.onsubmit=e=>{e.preventDefault();startApp()};
}
function gateUnlock(mode){
 const rec=mode==='rec';
 gateMsg(`<p>${rec?'הקלד את מפתח השחזור כדי לפתוח את היומן במכשיר הזה.':'מכשיר חדש — הקלד את הסיסמה פעם אחת, ומכאן היומן ייפתח כאן ישר.'}</p>
 ${UNAME}<label for="up">${rec?'מפתח שחזור':'סיסמה'}</label><input type="${rec?'text':'password'}" id="up" ${rec?'autocomplete="off" dir="ltr"':'autocomplete="current-password"'} required>
 <div class="err" id="gerr"></div><div class="acts"><button class="pri" type="submit" id="gbtn">פתיחה</button></div>
 <button type="button" class="link" id="gswap">${rec?'יש לי את הסיסמה':'שכחתי את הסיסמה — יש לי מפתח שחזור'}</button>`);
 $('#gswap').onclick=()=>gateUnlock(rec?'pw':'rec');
 gbox.onsubmit=async ev=>{ev.preventDefault();const v=$('#up').value;$('#gbtn').disabled=true;$('#gbtn').textContent='פותח…';
  try{const raw=await unwrapWith(rec?normRec(v):v,rec?vault.rk:vault.pw);K=await importK(raw);storeKey(raw);
   if(rec){toast('נפתח. כדאי לבחור סיסמה חדשה בתפריט.')}startApp()}
  catch(e){$('#gbtn').disabled=false;$('#gbtn').textContent='פתיחה';$('#gerr').textContent=rec?'מפתח השחזור לא נכון':'סיסמה לא נכונה'}};
}
function startApp(){gate.hidden=true;subscribe();route();setTimeout(handleShare,400)}
function handleShare(){
 const q=new URLSearchParams(location.search);const t=[q.get('share_title'),q.get('share_text'),q.get('share_url')].filter(Boolean).join('\n').trim();
 if(!t)return;history.replaceState(null,'',location.pathname+location.hash);
 newEntry(toSections(t));toast('הטקסט נכנס לדף חדש');
}
function aiErr(err,what){const c=err?.code;
 if(c==='limit')return err.msg==='limit_all'?'ה־AI המשותף הגיע לתקרה החודשית. אפשר להמשיך עם מפתח API משלך — בתפריט, "AI — הגדרות".':`הגעת למגבלת ה־AI ${err.msg==='limit_month'?'החודשית':'היומית'}. אפשר להמשיך עם מפתח API משלך — בתפריט, "AI — הגדרות".`;
 if(c==='need_sync')return 'כדי להשתמש ב־AI צריך לחבר את היומן ל־Google: בתפריט ← "חיבור סנכרון ל־Google" (גם אם הדפדפן כבר מחובר ל־Google, היומן צריך חיבור משלו).';
 if(c==='not_recognized')return 'השרת לא הצליח לזהות את חשבון ה־Google שלך. נסה שוב בעוד רגע; אם זה חוזר — ספר לי.';
 if(c==='not_granted')return 'מפתח ה־AI לא התקבל — בדוק אותו בתפריט, "AI — הגדרות"';
 if(c==='rate_limited')return 'יותר מדי בקשות — נסה שוב בעוד דקה';
 if(c==='timeout')return 'ה־AI לא ענה בזמן. נסה שוב.';
 if(c==='offline')return 'אין אינטרנט כרגע';
 return what+(err?.status?` (${err.status}${err.msg?': '+String(err.msg).slice(0,120):''})`:err?.msg?` (${String(err.msg).slice(0,120)})`:'')}
function aiKeyDlg(){
 let k='';try{k=localStorage.getItem('j-ai-key')||''}catch(e){}
 let who='';try{who=localStorage.getItem('j-ai-who')||''}catch(e){}
 openDlg(`<h3>AI — הגדרות</h3><p class="note">כותרת AI ותיקון AI עובדים בלי שום הגדרה, דרך השרת של היומן, עם מגבלה יומית וחודשית. מי שרוצה יותר — יכול להכניס כאן מפתח API משלו של Anthropic, ואז השימוש עליו ובלי מגבלה. המפתח נשמר רק במכשיר הזה. בלחיצה על כפתור AI נשלח רק הדף הנוכחי.</p><label for="ak">מפתח משלך (לא חובה, מתחיל ב־sk-ant-)</label><input type="password" id="ak" name="k" autocomplete="off" value="${esc(k)}">${who?`<p class="note">המזהה שלך למגבלות: <code style="user-select:all">${esc(who)}</code></p>`:''}`,
 fd=>{const v=(fd.get('k')||'').trim();try{v?localStorage.setItem('j-ai-key',v):localStorage.removeItem('j-ai-key')}catch(e){}setTimeout(()=>location.reload(),200)},null,'שמירה');
}
function exportBackup(){
 const data={format:'yomani-export',v:1,at:new Date().toISOString(),books:bks(),periods:S.periods,cats:S.cats,places:S.places,lastPlace:S.lastPlace,skipped:S.skipped||[],lex:Array.isArray(S.lex)?S.lex:[],learn:S.learn||{},learnNo:S.learnNo||[],entries:S.entries.map(e=>({id:e.id,...entryBody(e)}))};
 const blob=new Blob([JSON.stringify(data)],{type:'application/json'});const a=document.createElement('a');
 a.href=URL.createObjectURL(blob);a.download=`היומן שלי - גיבוי - ${nowStr().slice(0,10)}.json`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);
 toast('הגיבוי ירד לטלפון. שים לב: הקובץ לא מוצפן — שמור אותו במקום בטוח.');
}
async function importFiles(files){
 let n=0,skip=0;
 for(const f of files){
  const txt=await f.text();
  if(/\.json$/i.test(f.name)){let j;try{j=JSON.parse(txt)}catch(e){toast('קובץ JSON לא תקין: '+f.name);continue}
   if(j.format!=='yomani-export'){toast('הקובץ '+f.name+' לא נראה כמו גיבוי של היומן');continue}
   for(const op of j.catOps||[]){ /* delete a category, or merge one into another; pages keep their text */
    const from=op.del||op.merge;if(!S.cats.some(c=>c.id===from))continue;
    if(op.merge&&op.into&&!S.cats.some(c=>c.id===op.into))continue;
    for(const e of S.entries)if(e.cats.includes(from)){e.cats=e.cats.filter(x=>x!==from);if(op.into&&!e.cats.includes(op.into))e.cats.push(op.into);touch(e)}
    S.cats=S.cats.filter(c=>c.id!==from);if(fC===from)fC='';
    if(op.into&&op.name){const t=S.cats.find(c=>c.id===op.into);if(t)t.name=op.name}
   }
   for(const b of j.books||[]){const ex=bks().find(x=>x.id===b.id);if(!ex)S.books.push({id:b.id,name:b.name});else if(b.replace)ex.name=b.name}
   for(const p0 of j.periods||[]){const p={...p0};if(p.bookName){const nm=p.bookName.trim();let b=bks().find(x=>x.name.trim()===nm);if(!b){b={id:newId('b'),name:nm};S.books.push(b)}p.book=b.id;delete p.bookName}const ex=S.periods.find(x=>x.id===p.id);if(!ex){if(!p.name||!p.from)continue;const q={...p};delete q.replace;S.periods.push(q)}else{if(p.replace)for(const k of ['name','from','to','book'])if(k in p)ex[k]=p[k];if(p.book&&!pBook(ex))ex.book=p.book}}
   for(const c of j.cats||[]){const ex=S.cats.find(x=>x.id===c.id);if(!ex){const q={...c};delete q.replace;S.cats.push(q)}else if(c.replace){ex.name=c.name;if(c.color)ex.color=c.color}}
   for(const p of j.places||[])if(!S.places.includes(p))S.places.push(p);
   S.skipped=[...new Set([...(S.skipped||[]),...(j.skipped||[])])];
   if(Array.isArray(j.lex)){S.lex=Array.isArray(S.lex)?S.lex:[];for(const x of j.lex){const y=S.lex.find(z=>z.w===x.w);if(!y)S.lex.push(x);else for(const w of x.wrong||[])if(!y.wrong.includes(w))y.wrong.push(w)}}
   if(j.learn){S.learn=S.learn||{};for(const[k,v]of Object.entries(j.learn))S.learn[k]=Math.max(S.learn[k]||0,v)}
   if(j.learnNo)S.learnNo=[...new Set([...(S.learnNo||[]),...j.learnNo])];
   for(const r of j.entries||[]){const ex=S.entries.find(x=>x.id===r.id);
    if(r.patch){if(!ex){skip++;continue}const f={...r};delete f.patch;delete f.id;Object.assign(ex,f,{u:Date.now()});await entriesCol().doc(ex.id).set({u:ex.u,...(await encObj(entryBody(ex)))});n++;continue}
    if(ex&&ex.u>=r.u){skip++;continue}
    const e={...r};if(ex)Object.assign(ex,e);else S.entries.push(e);
    await entriesCol().doc(e.id).set({u:e.u,...(await encObj(entryBody(e)))});n++}
   metaTouch();continue}
  /* a note: .txt / .md — one page per file */
  let t=txt.replace(/^\uFEFF/,'');let title=f.name.replace(/\.[^.]+$/,'');
  const fm=t.match(/^---\n([\s\S]*?)\n---\n?/);if(fm){const tm=fm[1].match(/^title:\s*(.+)$/m);if(tm)title=tm[1].trim().replace(/^["']|["']$/g,'');t=t.slice(fm[0].length)}
  const h=t.match(/^#\s+(.+)\n/);if(h){title=h[1].trim();t=t.slice(h[0].length)}
  const d=new Date(f.lastModified||Date.now());
  const e={id:newId('f'),date:`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`,place:'',title,cats:[],pages:[toSections(t).length?toSections(t):['']],src:'file',u:Date.now()};
  S.entries.push(e);await entriesCol().doc(e.id).set({u:e.u,...(await encObj(entryBody(e)))});n++;
 }
 refresh();toast(`יובאו ${n} דפים${skip?`, ${skip} כבר היו ביומן`:''}`);
}

async function init(){
 [db,user,dict,sample]=await Promise.all(['db','user','dictation','sample'].map(n=>window.claude.use(n).catch(()=>null)));
 uid=user?await user.id():null;
 if(!db||!uid){gateMsg('<p>הדפדפן לא מאפשר לשמור נתונים. ודא שאתה לא בגלישה בסתר, ונסה שוב.</p>');return}
 base='data/users/'+uid;
 let v=await vaultRef().get();
 if(!v.exists&&window.JSync&&JSync.configured()&&navigator.onLine&&!JSync.wanted()){gateFirst();return}
 if(!v.exists&&window.JSync&&JSync.wanted()&&navigator.onLine){v=await waitVault(JSync.run(false))}
 if(!v.exists){if(window.JSync&&JSync.configured()&&navigator.onLine){gateFirst()}else{gateSetup()}return}
 vault=v.data();
 const kb=loadKey();
 if(kb){try{K=await importK(ub64(kb));await decObj(vault.chk);startApp();return}catch(e){dropKey();K=null}}
 gateUnlock('pw');
}
/* open the journal as soon as its key has arrived from Drive; the pages keep arriving in the background */
async function waitVault(p,say){let done=false;Promise.resolve(p).finally(()=>done=true);
 for(;;){const v=await vaultRef().get();if(v.exists)return v;if(done)return vaultRef().get();
  const pr=window.JSync&&JSync.progress;if(say)say(pr&&pr.total?`מביא את היומן מ־Google Drive… ${pr.done}/${pr.total}`:'מתחבר…');
  await new Promise(r=>setTimeout(r,700))}}
function gateFirst(){
 gateMsg(`<p>ברוך הבא ליומן.</p><p class="note">אם כבר יש לך יומן במכשיר אחר, התחבר ל־Google כדי להביא אותו לכאן. אם זה היומן הראשון שלך, אפשר להתחיל ישר — ולחבר סנכרון אחר כך מהתפריט.</p>
 <div class="err" id="gerr"></div><div class="acts"><button class="pri" type="button" id="gg">יש לי יומן — התחברות ל־Google</button><button type="button" id="gn">יומן חדש</button></div><p class="note" style="text-align:center;margin-top:14px"><a href="/welcome/">מה זה היומן? · פרטיות · איך מתקינים</a></p>`);
 $('#gg').onclick=async()=>{$('#gg').disabled=true;$('#gg').textContent='מתחבר…';
  const v=await waitVault(JSync.connect().catch(()=>{}),n=>{$('#gg').textContent=n});if(v.exists){init()}else{$('#gg').disabled=false;$('#gg').textContent='יש לי יומן — התחברות ל־Google';$('#gerr').textContent=!JSync.wanted()?'ההתחברות לא הצליחה. נסה שוב.':JSync.state==='idle'?'לא נמצא יומן בחשבון הזה. אפשר להתחיל יומן חדש.':'לא הצלחתי להביא את היומן מ־Google Drive — כנראה בעיית חיבור. היומן לא נמחק. נסה שוב בעוד רגע.'}};
 $('#gn').onclick=()=>gateSetup();
}
/* ---------- render ---------- */
function bookLast(b){const ds=S.entries.filter(e=>!isEmpty(e)&&perOf(e)&&bookOf(e)===b.id).map(e=>e.date||'');if(ds.length)return ds.sort().pop();const ps=S.periods.filter(p=>pBook(p)===b.id);return ps.length?ps.map(p=>p.from||'').sort().pop():'9999'}
function bookList(){const l=[...bks()].sort((x,y)=>bookLast(y).localeCompare(bookLast(x)));if(!l.length||S.periods.some(p=>!pBook(p)))l.push({id:'',name:l.length?'ללא ספר':'כל התקופות'});return l}
function perCats(p){const lib=!cur,es=S.entries.filter(e=>perOf(e)===p&&!isEmpty(e)),cs=S.cats.filter(c=>es.some(e=>e.cats.includes(c.id)));if(!cs.length)return'';
 return `<div class="pcats">${cs.map(c=>`<button class="pcat ${lib&&fP===p.id&&fC===c.id?'on':''}" data-fpc="${esc(p.id)}|${esc(c.id)}"><span class="dot" style="background:${esc(c.color)}"></span>${esc(c.name)}<b>${es.filter(e=>e.cats.includes(c.id)).length}</b></button>`).join('')}</div>`}
function perRow(p){const cnt=f=>S.entries.filter(f).length,lib=!cur;return `<div class="srow ${lib&&fP===p.id?'on':''}"><button data-fp="${esc(p.id)}"><span>${esc(p.name)}<small>${sd(p.from)} – ${p.to?sd(p.to):'היום'}</small></span></button><b>${cnt(e=>perOf(e)===p&&!apartE(e))}</b><button class="xp ${openP.has(p.id)?'open':''}" data-xp="${esc(p.id)}" aria-label="הצג קטעים" aria-expanded="${openP.has(p.id)}">${ic.down}</button><button class="ed" data-ep="${esc(p.id)}" aria-label="עריכת תקופה">${ic.edit}</button></div>${openP.has(p.id)?`<div class="sub">${perCats(p)}${inOrder(p,sorted().filter(e=>perOf(e)===p&&showIn(e,lib&&fP===p.id?fC:''))).map(e=>`<a href="#${esc(e.id)}" class="${cur===e?'on':''}">${esc(titleOf(e))}<small>${esc(fdate(e))}</small></a>`).join('')||'<a><small>אין עדיין קטעים</small></a>'}</div>`:''}`}
function renderSide(){
 if(!bks().length)openB.add('-');
 const cnt=f=>S.entries.filter(f).length,lib=!cur;
 $('#side').innerHTML=`
 <div class="srow ${lib&&!fB&&!fP&&!fC?'on':''}"><button data-all>כל היומן</button><b>${cnt(e=>!apartE(e))}</b></div>
 <h4>ספרים<button data-addb aria-label="ספר חדש">+</button></h4>
 ${bookList().map(b=>{const ps=S.periods.filter(p=>pBook(p)===b.id).sort((x,y)=>(y.from||'').localeCompare(x.from||''));const open=openB.has(b.id||'-');
  return `<div class="srow book ${lib&&fB===(b.id||'-')&&!fP?'on':''}"><button data-fb="${esc(b.id)}"><span class="bk">${ic.book}</span><span>${esc(b.name)}<small>${ps.length} תקופות</small></span></button><b>${cnt(e=>perOf(e)&&bookOf(e)===b.id&&!apartE(e))}</b><button class="xp ${open?'open':''}" data-xb="${esc(b.id||'-')}" aria-label="הצג תקופות" aria-expanded="${open}">${ic.down}</button>${b.id?`<button class="ed" data-eb="${esc(b.id)}" aria-label="עריכת ספר">${ic.edit}</button>`:'<span class="edsp"></span>'}</div>
  ${open?`<div class="pers">${ps.map(perRow).join('')||'<p class="note" style="color:inherit;opacity:.6;margin:4px 10px">אין עדיין תקופות בספר הזה</p>'}<button class="addp" data-addp="${esc(b.id)}">+ תקופה חדשה</button></div>`:''}`}).join('')}
 <h4>קטגוריות<button data-addc aria-label="קטגוריה חדשה">+</button></h4>
 ${S.cats.map(c=>`<div class="srow ${lib&&fC===c.id&&!fB&&!fP?'on':''}"><button data-fca="${esc(c.id)}"><span class="dot" style="background:${esc(c.color)}"></span>${esc(c.name)}</button><b>${cnt(e=>e.cats.includes(c.id))}</b><button class="ed eye ${c.apart?'off':''}" data-ap="${esc(c.id)}" aria-pressed="${!!c.apart}" aria-label="${c.apart?'הדפים מוסתרים מהרשימה הכללית — לחץ כדי להציג':'הדפים מופיעים ברשימה הכללית — לחץ כדי להסתיר'}" title="${c.apart?'מוסתר מהרשימה הכללית':'מופיע ברשימה הכללית'}">${c.apart?ic.eyeOff:ic.eye}</button><button class="ed" data-ec="${esc(c.id)}" aria-label="עריכת קטגוריה">${ic.edit}</button></div>`).join('')}
 <div class="sfoot"><p>מוצפן בסיסמה שלך. ${window.JSync&&JSync.wanted()?'מסונכרן ל־Google Drive שלך.':'נשמר במכשיר הזה.'} עובד גם בלי אינטרנט.</p>
 ${window.JSync&&JSync.configured()?(JSync.wanted()?'<button data-syncnow>סנכרון עכשיו</button><button data-syncoff>ניתוק הסנכרון</button>':'<button data-syncon>חיבור סנכרון ל־Google</button>'):''}
 <button data-impfiles>ייבוא קבצים (פתקים, גיבוי)</button><button data-export>הורדת גיבוי</button><button data-aikey>AI — הגדרות</button>
 <button data-lex>מילון אישי (שמות ומילים)</button><button data-chk>בדיקת תאריכים וסדר</button><button data-chpw>שינוי סיסמה</button><button data-logout>ניתוק המכשיר הזה</button></div>`;
}
function snippet(e){
 const t=text(e).replace(/\n+/g,' ');
 if(q){const i=t.toLowerCase().indexOf(q.toLowerCase());if(i>=0){const a=Math.max(0,i-30);return (a?'…':'')+esc(t.slice(a,i))+'<mark>'+esc(t.slice(i,i+q.length))+'</mark>'+esc(t.slice(i+q.length,i+q.length+110))}}
 return esc(t.slice(0,160));
}
function renderLib(){
 $('#main').className='';$('#htools').innerHTML='';fbarShow(false);$('#hback').hidden=true;document.body.classList.remove('inentry');
 const ql=q.toLowerCase();
 const inView=e=>!isEmpty(e)&&(!fP||perOf(e)?.id===fP)&&(!fB||fP||(fB==='-'?!bookOf(e):bookOf(e)===fB));
 const viewCats=new Set(sorted().filter(inView).flatMap(e=>e.cats));
 const list=sorted().filter(e=>inView(e)&&showIn(e,fC)&&(!q||(titleOf(e)+' '+text(e)+' '+e.place).toLowerCase().includes(ql)));
 const groups=[];
 for(const e of list){const p=perOf(e);const k=p?p.id:'_';let g=groups.find(x=>x.k===k);if(!g)groups.push(g={k,p,items:[]});g.items.push(e)}
 groups.forEach(g=>{g.items.sort(chronoCmp);if(!(g.p&&g.p.ex))g.items.reverse()});const NUM=numMap();
 const pend=0;
 const bname=fB?(fB==='-'?'ללא ספר':bks().find(b=>b.id===fB)?.name):'';const pname=fP?S.periods.find(p=>p.id===fP)?.name:'';
 const fname=[bname,pname,fC?catById(fC)?.name:''].filter(Boolean).join(' › ');
 const none=!S.entries.length;
 $('#main').innerHTML=`
 ${pend&&loaded?`<div class="imp"><div><strong>ייבוא מהמייל</strong><br>${pend} קטעים ממוספרים בחמש סדרות מחכים לייבוא. כל סדרה תיכנס לתקופה משלה.</div><button data-import>${mcpNs?'ייבוא ליומן':'פתח ב־Chrome כדי לייבא'}</button></div>`:''}
 ${learnTip()}
 <div class="search">${ic.search}<input id="q" type="search" placeholder="חיפוש בכל היומן…" value="${esc(q)}" autocomplete="off"></div>
 <div class="chips">${S.cats.filter(c=>viewCats.has(c.id)||fC===c.id).map(c=>`<button class="chip ${fC===c.id?'on':''}" data-fc="${esc(c.id)}"><span class="dot" style="background:${esc(c.color)}"></span>${esc(c.name)}</button>`).join('')}</div>
 ${fname?`<div class="filt">מסונן: <strong>${esc(fname)}</strong><button data-all>הצג הכול</button></div>`:''}
 ${groups.length?groups.map(g=>`<section class="grp"><div class="ghead"><h2>${g.p?esc(g.p.name):'ללא תקופה'}</h2><span>${g.p?`${sd(g.p.from)} – ${g.p.to?sd(g.p.to):'היום'} · `:''}${g.items.length} דפים</span></div>
 ${g.items.map(e=>`<a class="card${e.id===lastRead?' last':''}" href="#${esc(e.id)}" data-card="${esc(e.id)}"><div class="cmeta">${NUM.get(e.id)?`<b class="num">${NUM.get(e.id).n}</b>`:''}${esc(meta(e))}</div><h3>${esc(titleOf(e))}${e.title?'':'<span class="auto">כותרת אוטומטית</span>'}</h3><p class="snip">${snippet(e)}</p>${e.cats.length?`<div class="tags">${e.cats.map(catById).filter(Boolean).map(c=>`<span><span class="dot" style="background:${esc(c.color)}"></span>${esc(c.name)}</span>`).join('')}</div>`:''}</a>`).join('')}</section>`).join(''):`<div class="empty">${!loaded?'טוען את היומן…':none?'היומן ריק עדיין.<br>לחץ על <b>+</b> למטה כדי לכתוב,<br>או על המיקרופון כדי לדבר.':q?'לא נמצא כלום עבור החיפוש הזה':'אין דפים כאן'}</div>`}
 <div class="fab">${dict?`<button class="mic" data-rec aria-label="הקלטה">${ic.mic}</button>`:''}<button data-new>${ic.plus}<span class="lbl">כתיבה חדשה</span></button></div>`;
}
let shownId='';
function renderEntry(e){
 const keepY=shownId===e.id?window.scrollY:null;shownId=e.id;
 $('#main').className='entry';$('#hback').hidden=false;document.body.classList.add('inentry');
 $('#htools').innerHTML=`<button data-sep aria-label="קו מפריד" title="קו מפריד">${ic.sep}</button><button data-newpage aria-label="עמוד חדש" title="עמוד חדש">${ic.page}</button>${sample?`<button data-ai aria-label="כותרת AI" title="כותרת AI">${ic.ai}</button><button data-fix aria-label="תיקון AI" title="תיקון לשון ודקדוק (AI)">${ic.fix}</button>`:''}${dict?`<button class="hrec" data-rec data-here aria-label="הקלטה" title="הקלטה">${ic.mic}</button>`:''}`;
 const p=perOf(e),ch=chainOf(e),i=ch.indexOf(e);let older=ch[i-1],newer=ch[i+1];
 if(!older||!newer){const ap=apartE(e),G=S.entries.filter(x=>!isEmpty(x)&&apartE(x)===ap&&perOf(x)!==p);
  if(!older)older=G.filter(x=>chronoCmp(x,e)<0).sort(chronoCmp).pop();if(!newer)newer=G.filter(x=>chronoCmp(x,e)>0).sort(chronoCmp)[0]}
 const nm=x=>{const c=chainOf(x);return c.indexOf(x)+1};
 $('#main').innerHTML=`
 
 <div class="ehead"><a href="#">→ כל היומן</a><span>${p?esc(p.name)+' · ':''}${isEmpty(e)&&i<0?'':`קטע ${i+1} מתוך ${ch.length}`}</span><button data-delentry>מחיקה</button></div>
 ${e.pages.map((pg,pi)=>`<section class="page">
  ${pi===0?`<div class="phead"><div class="meta"><button class="when" data-when title="שינוי תאריך ושעה">${esc(fdate(e))} · ${e.nt?'<span class="addt">+ שעה</span>':esc(ftime(e))}</button> · <button class="place" data-place>${esc(e.place||'בחר מיקום')}</button></div>
   <input class="ttl" id="ttl" value="${esc(e.title)}" aria-label="כותרת">
   <div class="chips">${S.cats.map(c=>`<button class="chip ${e.cats.includes(c.id)?'on':''}" data-tc="${esc(c.id)}"><span class="dot" style="background:${esc(c.color)}"></span>${esc(c.name)}</button>`).join('')}</div></div>`
  :`<div class="pnum">עמוד ${pi+1}</div>`}
  <div class="pbody">${pg.map((s,si)=>(si?'<div class="sep"></div>':'')+`<div class="sec" contenteditable="true" data-p="${pi}" data-s="${si}" data-ph="${pi===0&&si===0?'מה עובר עליך?':'המשך לכתוב…'}"></div>`).join('')}</div>
 </section>`).join('')}
 <div class="pnav">${older?`<a href="#${esc(older.id)}"><small>→ הקודם</small>${nm(older)}. ${esc(titleOf(older))}</a>`:'<span></span>'}${newer?`<a href="#${esc(newer.id)}" class="nx"><small>הבא ←</small>${nm(newer)}. ${esc(titleOf(newer))}</a>`:''}</div>${dict?`<button class="fmic" data-rec data-here aria-label="הקלטה לעמוד הנוכחי">${ic.mic}</button>`:''}`;
 window.__placeBars&&window.__placeBars();
 document.querySelectorAll('.sec').forEach(el=>{const v=e.pages[el.dataset.p][el.dataset.s];el.innerHTML=toHTML(v);el.classList.toggle('blank',!plain(v))});
 setPh();
 if(keepY!=null)window.scrollTo(0,keepY); /* the page stays where it was, no jump */
}
function setPh(){const t=$('#ttl');if(t){const s=suggest(text(cur));t.placeholder=s?s+'  (אוטומטית)':'כותרת — או שתיווצר לבד'}}
function herePage(){const a=document.activeElement;if(a?.classList?.contains('sec'))return +a.dataset.p;let i=0;document.querySelectorAll('.page').forEach((el,k)=>{if(el.getBoundingClientRect().top<innerHeight-120)i=k});return i}
function focusSec(p,s){const el=document.querySelector(`.sec[data-p="${p}"][data-s="${s}"]`);if(!el)return;el.focus({preventScroll:true});const r=el.getBoundingClientRect();if(r.top<70||r.top>innerHeight-120)el.scrollIntoView({block:'nearest'})}

let libY=0,libKey='',lastRead='',libShown=null;
const viewKey=()=>[fB,fP,fC,q].join('|');
function route(){
 if(!K)return;
 const id=location.hash.slice(1);const was=cur;
 if(!was&&id)libY=window.scrollY,libKey=viewKey();
 if(cur&&cur.id!==id&&!isEmpty(cur))learnFrom(cur);
 if(cur&&cur.id!==id&&isEmpty(cur)&&S.entries.includes(cur))delEntry(cur);
 cur=S.entries.find(e=>e.id===id)||null;
 document.body.classList.remove('open');
 if(cur){lastRead=cur.id;libShown=null;const same=was===cur;if(!same)lastP=0;const pp=perOf(cur);if(pp){openP.add(pp.id);openB.add(pBook(pp)||'-')}renderEntry(cur);renderSide();if(!same)window.scrollTo(0,0);return}
 if(fP)openP.add(fP);renderLib();renderSide();const k=viewKey(),sameList=libShown===k;libShown=k;
 if(was&&!id){/* back from a page: the list opens where it was, with the page just read in view */
  window.scrollTo(0,libKey===viewKey()?libY:0);
  const c=document.querySelector(`.card[data-card="${CSS.escape(lastRead)}"]`);
  if(c){const r=c.getBoundingClientRect();if(r.top<70||r.bottom>innerHeight-20)c.scrollIntoView({block:'center'})}}
 else if(!sameList)window.scrollTo(0,0);
}
function newEntry(parts){
 const e={id:newId('e'),date:nowStr(),place:S.lastPlace||'',title:'',cats:fC?[fC]:[],pages:[parts&&parts.length?parts:['']],u:Date.now()};
 S.entries.push(e);if(parts)touch(e);location.hash=e.id;
 setTimeout(()=>focusSec(0,0),60);
 autoPlace(e);
}
/* where am I: the phone's location, named in Hebrew; offline or refused -> the last place stays */
function autoPlace(e){
 if(!navigator.geolocation)return;const before=e.place;
 navigator.geolocation.getCurrentPosition(async pos=>{
  try{const{latitude:la,longitude:lo}=pos.coords;
   const r=await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${la}&lon=${lo}&zoom=14&accept-language=he`);
   if(!r.ok)return;const j=await r.json();const a=j.address||{};
   const local=a.village||a.town||a.city||a.hamlet||a.suburb||a.municipality||a.county||j.name||'';
   const country=a.country_code==='il'?'':(a.country||'');
   const name=[local,country].filter(Boolean).join(', ');
   if(!name||e.place!==before)return;
   e.place=name;S.places=[name,...S.places.filter(x=>x!==name)].slice(0,12);S.lastPlace=name;metaTouch();if(!isEmpty(e))touch(e);
   const b=document.querySelector('[data-place]');if(b&&cur===e)b.textContent=name;
  }catch(err){}
 },()=>{},{enableHighAccuracy:false,timeout:10000,maximumAge:600000});
}

const IMPORT=[];

const importId=t=>'m'+t;
function pendingImport(){const have=new Set(S.entries.map(e=>e.id)),sk=new Set(S.skipped||[]);let n=0;for(const s of IMPORT)for(const it of s.items)if(!have.has(importId(it[0]))&&!sk.has(it[0]))n++;return n}
function findBody(p){if(typeof p==='string'){try{p=JSON.parse(p)}catch(e){return p.length>20?p:''}}
 if(!p||typeof p!=='object')return '';
 if(Array.isArray(p.messages)&&p.messages.length){const parts=p.messages.map(m=>m.plaintextBody||'').filter(Boolean);if(parts.length)return parts.join('\n\n')}
 if(typeof p.plaintextBody==='string')return p.plaintextBody;
 for(const v of Object.values(p)){if(v&&typeof v==='object'){const r=findBody(v);if(r)return r}}return ''}
function toSections(t){t=t.replace(/\r\n?/g,'\n').replace(/ /g,' ').replace(/[ \t]+\n/g,'\n').replace(/\n{3,}/g,'\n\n').trim();
 return t.split(/\n[ \t]*[-_—–=*~]{3,}[ \t]*(?:\n|$)/).map(x=>x.trim()).filter(Boolean)}
const norm=t=>t.replace(/\s+/g,' ').trim();
let impStop=false;
function impDlg(html){const f=$('#dlgForm');f.innerHTML=html;$('#dlg').hidden=false;dlgSubmit=null}
async function runImport(){
 impStop=false;const cat=catById('c1')?['c1']:[];
 for(const s of IMPORT){const id='pimp-'+s.key;if(!S.periods.some(p=>p.id===id))S.periods.push({id,name:s.name,from:s.from,to:s.to,ex:true})}
 metaTouch();
 const todo=[];for(const s of IMPORT)s.items.forEach((it,i)=>todo.push({s,it,i}));
 const have=()=>new Set(S.entries.map(e=>e.id));
 let done=0,dup=0,fail=[],stopMsg='';const total=pendingImport();
 const show=()=>impDlg(`<h3>מייבא מהמייל…</h3><p>${done+dup} מתוך ${total}</p><div style="height:8px;background:var(--bg);border-radius:4px;overflow:hidden"><div style="height:100%;width:${total?Math.round((done+dup)/total*100):100}%;background:var(--accent)"></div></div><p class="note">כל קטע מוצפן כאן במכשיר לפני שהוא נשמר. אפשר להשאיר את המסך פתוח עד הסוף.</p><div class="acts"><button type="button" id="impStop">עצירה</button></div>`);
 show();$('#dlgForm').onclick=e=>{if(e.target.id==='impStop')impStop=true};
 for(const {s,it,i} of todo){
  if(impStop)break;const[tid,d,place]=it;
  if(have().has(importId(tid))||(S.skipped||[]).includes(tid))continue;
  let body='';
  for(let a=0;a<2;a++){try{const r=await mcpNs.callTool('Gmail','get_thread',{threadId:tid,messageFormat:'PLAIN_TEXT'});body=findBody(r.payload??r);break}
   catch(err){const c=err?.code;
    if(['needs_reauth','server_not_connected','not_in_manifest','approval_required','blocked_by_policy','selection_required','not_granted','capability_disabled'].includes(c)){stopMsg=c==='needs_reauth'?'צריך לחבר מחדש את Gmail בהגדרות של Claude ← Connectors.':c==='server_not_connected'?'Gmail לא מחובר לחשבון. מחברים אותו בהגדרות של Claude ← Connectors.':c==='approval_required'||c==='not_in_manifest'?'צריך לאשר ליומן גישה ל־Gmail כשהבקשה קופצת.':'אין כרגע גישה ל־Gmail מהיומן.';break}
    if(err?.retryable&&a===0){await sleep(Math.min(err.retryAfterMs||1500,8000));continue}
    fail.push(tid);break}}
  if(stopMsg)break;
  if(!body){if(!fail.includes(tid))fail.push(tid);show();continue}
  const secs=toSections(body);const nb=norm(body);
  if(S.entries.some(e=>e.pid==='pimp-'+s.key&&norm(text(e))===norm(secs.join('\n')))){S.skipped=[...(S.skipped||[]),tid];dup++;show();continue}
  let date=d,nt=false;
  if(d.length<=10){const m=body.slice(0,300).match(/(?:^|[^\d:])([01]?\d|2[0-3]):([0-5]\d)(?![\d:])/);if(m)date=`${d}T${pad(+m[1])}:${m[2]}`;else{date=d+'T12:00';nt=true}}
  const e={id:importId(tid),date,nt,place:place||'',title:'',cats:cat.slice(),pages:[secs.length?secs:['']],pid:'pimp-'+s.key,ord:i,src:'gmail',u:Date.now()};
  S.entries.push(e);try{await entriesCol().doc(e.id).set({u:e.u,...(await encObj(entryBody(e)))});done++}
  catch(err){S.entries=S.entries.filter(x=>x!==e);fail.push(tid);if(err?.code==='quota_exceeded'){stopMsg='אין מקום פנוי לשמירה.';break}}
  show();renderSide();
 }
 metaTouch();refresh();
 const left=pendingImport();
 impDlg(`<h3>${left?'הייבוא נעצר':'הייבוא הסתיים'}</h3><p>יובאו ${done} קטעים${dup?`, ו־${dup} כפולים דולגו`:''}.${fail.length?` ${fail.length} קטעים לא נטענו.`:''}</p>${stopMsg?`<p class="err">${esc(stopMsg)}</p>`:''}${left?`<p class="note">נשארו ${left}. אפשר להמשיך מאותה נקודה.</p>`:'<p class="note">כל סדרה נמצאת בתקופה משלה בתפריט ☰.</p>'}<div class="acts">${left?'<button type="button" class="pri" data-imp-again>להמשיך</button>':''}<button type="button" data-close>סגירה</button></div>`);
 $('#dlgForm').onclick=e=>{if(e.target.closest('[data-imp-again]'))runImport()};
}

/* ---------- separator exactly where the cursor is ---------- */
function splitAtCaret(){
 const el=document.activeElement,sel=document.getSelection();
 if(!(el&&el.classList&&el.classList.contains('sec')&&sel&&sel.rangeCount&&el.contains(sel.focusNode))){
  const pg=cur.pages[lastP]||cur.pages.at(-1);const p=cur.pages.indexOf(pg);pg.push('');touch(cur);renderEntry(cur);focusSec(p,pg.length-1);return}
 const p=+el.dataset.p,si=+el.dataset.s;
 const r1=document.createRange();r1.selectNodeContents(el);r1.setEnd(sel.focusNode,sel.focusOffset);
 const r2=document.createRange();r2.selectNodeContents(el);r2.setStart(sel.focusNode,sel.focusOffset);
 let before=fragRaw(r1),after=fragRaw(r2);
 const pgS=cur.pages[p];
 if((!plain(before).trim()&&si>0)||(!plain(after).trim()&&si<pgS.length-1)){toast('כבר יש כאן קו מפריד');return}
 const atLineStart=plain(before)===''||plain(before).endsWith('\n'),atLineEnd=plain(after)===''||plain(after).startsWith('\n');
 if(atLineStart&&atLineEnd){/* the cursor is on an empty line: the separator takes that line's place, nothing else moves */
  if(before.endsWith('\n'))before=before.slice(0,-1);if(after.startsWith('\n'))after=after.slice(1)}
 else{before=before.replace(/[ \t]+$/,'');after=after.replace(/^[ \t]+/,'')}
 cur.pages[p].splice(si,1,before,after);touch(cur);renderEntry(cur);
 const nx=document.querySelector(`.sec[data-p="${p}"][data-s="${si+1}"]`);
 if(nx){nx.focus({preventScroll:true});const r=document.createRange();r.selectNodeContents(nx);r.collapse(true);sel.removeAllRanges();sel.addRange(r)}
}

/* ---------- personal dictionary: names and words the recognizer gets wrong ---------- */
function getLex(){if(!Array.isArray(S.lex)){S.lex=[];metaTouch()}return S.lex}
const HEB='\u05D0-\u05EA';
const FINALS={'כ':'ך','מ':'ם','נ':'ן','פ':'ף','צ':'ץ'};
function fixFinals(t){return t.replace(/([\u05D0-\u05EA])([כמנפצ])(?=$|[^\u05D0-\u05EA'"״׳])/g,(m,a,b)=>a+FINALS[b])}
/* typical recognition mistakes, given to the AI fix as examples (not personal data) */
const COMMON_FIXES=[['שורה הרכה','השורה הריקה'],['יוסיף או יחזיר','יוסיף או יחסיר'],['הקרב המפריד','הקו המפריד'],['בעל חשבוני','בא על חשבוני'],['זה לא התאים לה (כשמדובר בעתיד)','זה לא יתאים לה']];
function applyLexAlways(t){t=fixFinals(t);for(const x of (Array.isArray(S.lex)?S.lex:[]))if(x.always)for(const w of x.wrong||[])if(w)t=t.replace(new RegExp(`(^|[^${HEB}])${w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}(?=[^${HEB}]|$)`,'g'),'$1'+x.w);return t}
function addToLex(key){const[from,to]=key.split('→');if(!from||!to)return;const L=getLex();let x=L.find(y=>y.w===to);if(!x){x={w:to,wrong:[],always:false};L.push(x)}if(!x.wrong.includes(from))x.wrong.push(from);metaTouch();toast(`נוסף למילון: "${from}" ← "${to}"`)}
function lexDlg(){
 const L=getLex();
 const rows=L.map((x,i)=>`<div class="lexrow"><div><strong>${esc(x.w)}</strong><small>${x.wrong.length?'בטעות נכתב: '+esc(x.wrong.join(', ')):''}${x.always?' · מוחלף תמיד':' · מתוקן לפי הקשר'}</small></div><button type="button" data-lexdel="${i}" aria-label="מחיקה">✕</button></div>`).join('')||'<p class="note">המילון ריק.</p>';
 const no=S.learnNo||[];
 const learned=Object.entries(S.learn||{}).filter(([k])=>!no.includes(k)&&!L.some(x=>x.w===k.split('→')[1]&&x.wrong.includes(k.split('→')[0]))).sort((x,y)=>y[1]-x[1]).slice(0,30);
 const lrows=learned.map(([k,c])=>{const[f,t]=k.split('→');return `<div class="lexrow"><div><span>${esc(f)} ← <strong>${esc(t)}</strong></span><small>תיקנת ${c===1?'פעם אחת':c+' פעמים'}</small></div><span style="display:flex;gap:4px"><button type="button" data-lexadd="${esc(k)}" aria-label="הוספה למילון">+</button><button type="button" data-lexno="${esc(k)}" aria-label="להתעלם">✕</button></span></div>`}).join('');
 openDlg(`<h3>מילון אישי</h3><p class="note">שמות ומילים שחשוב שייכתבו נכון. "תיקון AI" משתמש בהם תמיד. אם הטעות היא לא מילה אמיתית אפשר גם להחליף אותה אוטומטית בכל הקלטה.</p>${rows}
 <h4 style="margin:16px 0 4px">מה למדתי מהתיקונים שלך</h4><p class="note">כשאתה מתקן טקסט שהקלטת, היומן משווה לגרסה המקורית ורושם כאן מה החלפת. "תיקון AI" כבר משתמש בזה. <b>+</b> מוסיף למילון, <b>✕</b> מתעלם.</p>${lrows||'<p class="note">עוד אין. זה יתמלא אחרי שתקליט ותתקן.</p>'}
 <label for="lw">המילה הנכונה</label><input type="text" id="lw" name="w" placeholder="למשל: שם של חבר">
 <label for="lx">איך הזיהוי טועה (מופרד בפסיקים)</label><input type="text" id="lx" name="x" placeholder="למשל: שעיה, שהיה">
 <label class="chk"><input type="checkbox" name="al"> להחליף אוטומטית בכל הקלטה (רק אם הטעות היא לא מילה אמיתית)</label>`,
 fd=>{const w=(fd.get('w')||'').trim();if(!w)return;const wr=(fd.get('x')||'').split(/[,،]/).map(v=>v.trim()).filter(Boolean);let x=L.find(y=>y.w===w);if(!x){x={w,wrong:[],always:false};L.push(x)}for(const v of wr)if(!x.wrong.includes(v))x.wrong.push(v);x.always=!!fd.get('al');metaTouch()},null,'הוספה');
 $('#dlgForm').onclick=e=>{const b=e.target.closest('[data-lexdel]');if(b){L.splice(+b.dataset.lexdel,1);metaTouch();lexDlg();return}
  const ad=e.target.closest('[data-lexadd]');if(ad){addToLex(ad.dataset.lexadd);lexDlg();return}
  const nb=e.target.closest('[data-lexno]');if(nb){S.learnNo=[...(S.learnNo||[]),nb.dataset.lexno];metaTouch();lexDlg()}};
}

/* ---------- learning from my own corrections of dictated text ---------- */
const normW=w=>w.replace(/[\u0591-\u05C7]/g,'').replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu,'');
function learnFrom(e){
 if(!e.dlog||!e.dlog.length)return;
 const b=text(e).split(/\s+/).map(normW).filter(Boolean);if(!b.length)return;
 let changed=false;S.learn=S.learn||{};
 for(const item of e.dlog){
  const a=item.t.split(/\s+/).map(normW).filter(Boolean);if(!a.length||a.length*b.length>3e6)continue;
  const n=a.length,m=b.length,L=Array.from({length:n+1},()=>new Uint16Array(m+1));
  for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)L[i][j]=a[i]===b[j]?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
  if(L[0][0]<Math.min(n,3))continue;
  let i=0,j=0;const pairs=[];
  while(i<n&&j<m){if(a[i]===b[j]){i++;j++;continue}
   if(i+1<=n&&j+1<=m&&(i+1===n||j+1===m||a[i+1]===b[j+1])&&L[i+1][j+1]===L[i][j]){if(a[i].length>1&&b[j].length>1)pairs.push(a[i]+'→'+b[j]);i++;j++;continue}
   if(L[i+1][j]>=L[i][j+1])i++;else j++}
  item.seen=item.seen||[];
  for(const k of pairs)if(!item.seen.includes(k)){item.seen.push(k);S.learn[k]=(S.learn[k]||0)+1;changed=true}
 }
 e.dlog=e.dlog.filter(x=>Date.now()-x.at<3*864e5);
 if(changed){metaTouch();touch(e)}
}
function learnTip(){
 const L=Array.isArray(S.lex)?S.lex:[];const no=S.learnNo||[];
 const k=Object.entries(S.learn||{}).filter(([k,c])=>c>=2&&!no.includes(k)&&!L.some(x=>x.wrong.includes(k.split('→')[0])&&x.w===k.split('→')[1])).sort((x,y)=>y[1]-x[1])[0];
 if(!k)return '';const[from,to]=k[0].split('→');
 return `<div class="imp"><div>שמתי לב שתיקנת <strong>"${esc(from)}"</strong> ל־<strong>"${esc(to)}"</strong> ${k[1]} פעמים. להוסיף למילון האישי?</div><span style="display:flex;gap:6px"><button data-learnyes="${esc(k[0])}">הוספה</button><button data-learnno="${esc(k[0])}" style="background:none;color:inherit;border:1px solid var(--line)">לא</button></span></div>`;
}

/* ---------- AI proofreading: reads every sentence, fixes what a careful reader would, shown for approval ---------- */
/* find the AI's quote in the text even if spaces, quote marks or dashes differ slightly */
function looseFind(hay,needle){
 const i=hay.indexOf(needle);if(i>=0)return{i,len:needle.length};
 const pat=needle.trim().split(/\s+/).map(w=>w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/["״“”]/g,'["״“”]').replace(/['׳‘’]/g,"['׳‘’]").replace(/[-–—־]/g,'[-–—־]')).join('\\s+');
 try{const m=new RegExp(pat).exec(hay);if(m)return{i:m.index,len:m[0].length}}catch(e){}
 return null;
}
/* the words that changed between two short quotes, for learning ("שעיה" → "שיה") */
function changedPart(a,b){const A=a.split(/\s+/),B=b.split(/\s+/);let s0=0;while(s0<A.length&&s0<B.length&&A[s0]===B[s0])s0++;let e0=0;while(e0<A.length-s0&&e0<B.length-s0&&A[A.length-1-e0]===B[B.length-1-e0])e0++;
 return[A.slice(s0,A.length-e0).join(' '),B.slice(s0,B.length-e0).join(' ')]}
function aiPrompt(t){
 const lex=getLex().map(x=>`- "${x.w}"${x.wrong.length?` (הזיהוי הקולי כותב לפעמים בטעות: ${x.wrong.join(', ')})`:''}`).join('\n');
 const learned=Object.entries(S.learn||{}).sort((x,y)=>y[1]-x[1]).slice(0,60).map(([k])=>'- '+k.replace('→',' ← ')).join('\n');
 const no=(S.aiNo||[]).slice(-40).map(k=>'- '+k.replace('→',' ← ')).join('\n');
 return `אתה עורך לשוני קפדני ועדין של יומן אישי בעברית. רוב הטקסט הוקלט בהכתבה קולית, ולכן יש בו טעויות זיהוי: מילים שנשמעות דומה אבל לא מתאימות, מילים שהתחברו או התפצלו, ופיסוק חסר.

איך לעבוד: קרא כל משפט מתחילתו ועד סופו, ושאל: האם זה משפט תקין והגיוני בעברית? האם כל מילה במקומה? אם משהו לא הגיוני — חשוב מה הכותב אמר בקול, ותקן לזה.

מה לתקן (חובה לתקן כל מקרה כזה):
1. מילה או צירוף שלא הגיוניים במשפט ונשמעים דומה למה שהתכוון — גם אם התיקון משנה שתיים־שלוש מילים. דוגמאות: "אם משהו בעיה רוצה לנסות" ← "אם משהו בה היה רוצה לנסות"; "בעל חשבוני" ← "בא על חשבוני"; "שעיה" ← "שיה" (שם).
2. מילים שהתחברו או התפצלו בטעות.
3. זמן או התאמה דקדוקית שגויים ("אני חושב שזה לא התאים לה" כשמדובר בעתיד ← "יתאים").
4. פיסוק: נקודה בסוף משפט, פסיק בין משפטים שהתחברו, סימן שאלה בשאלה. מילים כמו "פסיק", "נקודה", "סימן שאלה", "שורה חדשה" שנכתבו כמילה — להחליף בסימן.
5. אות סופית שנכתבה כרגילה ("יוסיפ" ← "יוסיף"), אות חיבור תלושה ("ו" לבד).
6. שמות ומילים מהמילון האישי שנכתבו לא נכון.

מה לא לעשות: לא לשפר סגנון, לא לנסח מחדש משפט שהוא הגיוני, לא להחליף סלנג או דיבור יומיומי, לא לקצר.

חוקים לתשובה:
- "from" — ציטוט מדויק מהטקסט, אות באות, כולל 2–5 מילים סביב הטעות כדי שיהיה ייחודי.
- "to" — אותו ציטוט אחרי התיקון.
- "why" — כמה מילים בעברית.
- עדיף להציע תיקון שהכותב ידחה, מאשר לפספס טעות ברורה. אבל אל תמציא טעויות.

המילון האישי של הכותב:
${lex||'- (ריק)'}
${learned?`\nתיקונים שהכותב עשה בעבר (ככה הוא מתקן — למד מזה את הסגנון שלו):\n${learned}\n`:''}${no?`\nתיקונים שהכותב דחה בעבר — אל תציע אותם שוב:\n${no}\n`:''}
החזר JSON בלבד, בלי שום טקסט נוסף:
{"edits":[{"from":"...","to":"...","why":"..."}]}

הטקסט:
<<<
${t}
>>>`;
}
async function aiFix(btn){
 const e=cur;let secs=e.pages.flat().filter(x=>x.trim());let scope='הדף';
 if(plain(secs.join('\n')).length>24000){secs=(e.pages[lastP]||e.pages[0]).filter(x=>x.trim());scope='העמוד הנוכחי'}
 if(!secs.join('').trim()){toast('אין עדיין טקסט לתקן');return}
 /* long pages go in parts, so nothing is skimmed */
 const parts=[];let buf=[];for(const x of secs){if(buf.length&&(buf.join('\n\n')+x).length>6000){parts.push(buf.join('\n\n'));buf=[]}buf.push(x)}if(buf.length)parts.push(buf.join('\n\n'));
 const lbl=btn.innerHTML;btn.disabled=true;btn.innerHTML='…';
 toast(parts.length>1?`בודק את הטקסט ב־${parts.length} חלקים… זה יכול לקחת כמה דקות`:'בודק את הטקסט… בדף ארוך זה יכול לקחת עד דקה');
 let edits=[],lost=0,raw=[];
 try{for(const t of parts){
   const r=await sample(aiPrompt(plain(t)),{modelTier:'default',cache:false,maxTokens:16000});
   raw.push(String(r.text||'').slice(0,600)||`[תשובה ריקה · stop: ${r.stop||'?'} · ${r.kinds||'אין בלוקים'}]`);
   const m=(r.text||'').match(/\{[\s\S]*\}/);let j={edits:[]};try{if(m)j=JSON.parse(m[0])}catch(pe){raw.push('[JSON לא תקין]')}
   for(const x of (j.edits||[])){if(!x||typeof x.from!=='string'||typeof x.to!=='string'||x.from===x.to)continue;
    if(secs.some(sct=>looseFind(plain(sct),x.from)))edits.push(x);else lost++}
  }
 }catch(err){toast(aiErr(err,'התיקון לא הצליח. נסה שוב.'));btn.disabled=false;btn.innerHTML=lbl;return}
 btn.disabled=false;btn.innerHTML=lbl;
 if(cur!==e)return;
 if(!edits.length){ /* show what actually came back, so a failure can be seen and fixed */
  openDlg(`<h3>לא נמצאו תיקונים</h3><p class="note">${lost?`ה־AI הציע ${lost} תיקונים, אבל לא מצאתי אותם בטקסט.`:'ה־AI לא הציע תיקונים.'} אם יש בדף טעויות, צלם את המסך הזה ושלח — כך אפשר לראות מה קרה.</p><p class="note">גרסה: ${esc((window.YOMAN_VERSION||'')+' · '+(typeof CHANNEL!=='undefined'?CHANNEL:''))} · ${parts.length} חלקים · ${secs.join('').length} תווים</p><pre style="white-space:pre-wrap;direction:rtl;font-size:12px;max-height:40vh;overflow:auto;background:#0001;padding:8px;border-radius:8px">${esc(raw.join('\n---\n'))}</pre>`,()=>{},null,'סגירה');return}
 /* each fix: the changed words can be edited by hand before applying — the person's own word wins and is learned */
 const cut=edits.map(x=>{const a=x.from,b=x.to;let s0=0;while(s0<a.length&&a[s0]===b[s0])s0++;let e0=0;while(e0<a.length-s0&&e0<b.length-s0&&a[a.length-1-e0]===b[b.length-1-e0])e0++;
  /* widen to whole words so the field holds full words */
  while(s0>0&&!/\s/.test(a[s0-1]))s0--;while(e0>0&&!/\s/.test(a[a.length-e0]))e0--;
  return{pre:a.slice(0,s0),old:a.slice(s0,a.length-e0),neu:b.slice(s0,b.length-e0),post:a.slice(a.length-e0)}});
 const show=(x,i)=>{const c=cut[i];
  return `<div class="fixrow"><label class="fixhead"><input type="checkbox" name="f${i}" checked><span>${esc(c.pre)}<del>${esc(c.old)}</del>${esc(c.post)}<small>${esc(x.why||'')}</small></span></label>
  <div class="fixto"><span>←</span><input type="text" name="t${i}" value="${esc(c.neu)}" aria-label="המילה הנכונה" dir="rtl"></div></div>`};
 openDlg(`<h3>תיקונים מוצעים (${edits.length})</h3><p class="note">${scope}. מה שמסומן יתוקן. אפשר לשנות את התיקון בשדה שליד כל שורה — היומן ילמד את המילה שלך. מה שתבטל — היומן יזכור ולא יציע שוב.</p><div class="fixlist">${edits.map(show).join('')}</div>`,
 fd=>{const before=JSON.stringify(e.pages);let n=0;S.learn=S.learn||{};S.aiNo=S.aiNo||[];
  edits.forEach((x,i)=>{const c=cut[i];const mine=String(fd.get('t'+i)??c.neu).trim();const own=mine!==c.neu.trim();
   const aiKey=c.old&&c.neu&&c.old.length<40&&c.neu.length<40?c.old.trim()+'→'+c.neu.trim():'';
   if(!fd.get('f'+i)){if(aiKey&&!S.aiNo.includes(aiKey))S.aiNo.push(aiKey);return}
   const to=c.pre+mine+c.post;
   for(const pg of e.pages){const k=pg.findIndex(s=>looseFind(plain(s),x.from));if(k>=0){const f=looseFind(plain(pg[k]),x.from),raw=pg[k];pg[k]=raw.slice(0,rawAt(raw,f.i))+to+raw.slice(rawEndAt(raw,f.i+f.len));n++;break}}
   if(own){if(aiKey&&!S.aiNo.includes(aiKey))S.aiNo.push(aiKey);
    const k2=c.old.trim()&&mine&&c.old.length<40&&mine.length<40?c.old.trim()+'→'+mine:'';if(k2)S.learn[k2]=(S.learn[k2]||0)+2}
   else if(aiKey)S.learn[aiKey]=(S.learn[aiKey]||0)+1});
  S.aiNo=S.aiNo.slice(-200);metaTouch();
  if(n){touch(e);e._undo=before;toastUndo(`תוקנו ${n} מקומות`,()=>{e.pages=JSON.parse(e._undo);touch(e);if(cur===e)renderEntry(e)})}},null,'תיקון');
}
function toastUndo(msg,fn){const t=$('#toast');t.innerHTML='';const s=document.createElement('span');s.textContent=msg+' ';const b=document.createElement('button');b.textContent='ביטול';b.style.cssText='color:#f3e8d6;text-decoration:underline;margin-inline-start:8px;min-height:32px';b.onclick=()=>{fn();t.hidden=true};t.append(s,b);t.hidden=false;clearTimeout(t._t);t._t=setTimeout(()=>t.hidden=true,8000)}
/* ---------- dialogs ---------- */
let dlgSubmit=null,dlgDel=null;
function openDlg(html,onSave,onDel,saveLabel){const f=$('#dlgForm');f.onclick=null;f.innerHTML=html+`<div class="acts">${onSave?`<button class="pri" type="submit">${saveLabel||'שמירה'}</button>`:''}<button type="button" data-close>ביטול</button>${onDel?'<button type="button" class="del" data-dlgdel>מחיקה</button>':''}</div>`;dlgSubmit=onSave;dlgDel=onDel;$('#dlg').hidden=false;setTimeout(()=>f.querySelector('input:not([name=username])')?.focus(),30)}
const closeDlg=()=>{$('#dlg').hidden=true};
$('#dlgForm').addEventListener('submit',async ev=>{ev.preventDefault();if(!dlgSubmit)return;const r=await dlgSubmit(new FormData(ev.target));if(r!==false){closeDlg();route()}});
$('#dlg').addEventListener('click',ev=>{if(ev.target.id==='dlg'||ev.target.closest('[data-close]'))closeDlg();if(ev.target.closest('[data-dlgdel]')){dlgDel();closeDlg();route()}
 const pd=ev.target.closest('[data-pldel]');if(pd){const v=pd.dataset.pldel;S.places=S.places.filter(x=>x!==v);if(S.lastPlace===v)S.lastPlace=(cur&&cur.place)||S.places[0]||'';metaTouch();pd.closest('.plrow')?.remove();return}
 const pl=ev.target.closest('[data-pl]');if(pl){setPlace(pl.dataset.pl);closeDlg()}});
function periodDlg(p,bk){
 const cb=p?pBook(p):(bk||(fB&&fB!=='-'?fB:''));
 openDlg(`<h3>${p?'עריכת תקופה':'תקופה חדשה'}</h3><label for="pn">שם התקופה</label><input type="text" id="pn" name="n" required value="${esc(p?.name)}" placeholder="למשל: תקופת קוריאה">${bks().length?`<label for="pb">ספר</label><select id="pb" name="b"><option value="">ללא ספר</option>${bks().map(b=>`<option value="${esc(b.id)}" ${cb===b.id?'selected':''}>${esc(b.name)}</option>`).join('')}</select>`:''}<label for="pf">מתאריך</label><input type="date" id="pf" name="f" required value="${esc(p?.from)}"><label for="pt">עד תאריך (ריק = עד היום)</label><input type="date" id="pt" name="t" value="${esc(p?.to)}"><p class="note">כל הדפים שנכתבו בטווח הזה ישויכו לתקופה אוטומטית.</p>`,
 fd=>{const o={name:fd.get('n').trim(),from:fd.get('f'),to:fd.get('t')};if(fd.has('b'))o.book=fd.get('b');if(!o.name)return false;if(p)Object.assign(p,o);else S.periods.push({id:newId('p'),...o});metaTouch()},
 p?()=>{S.periods=S.periods.filter(x=>x!==p);if(fP===p.id)fP='';metaTouch()}:null);
}
function bookDlg(b){
 openDlg(`<h3>${b?'עריכת ספר':'ספר חדש'}</h3><label for="bn">שם הספר</label><input type="text" id="bn" name="n" required value="${esc(b?.name)}" placeholder="למשל: ימי קוריאה"><p class="note">ספר מאגד כמה תקופות. כדי להעביר תקופה לספר אחר, לחץ על העיפרון שליד התקופה ובחר ספר.</p>`,
 fd=>{const n=fd.get('n').trim();if(!n)return false;if(b)b.name=n;else{const nb={id:newId('b'),name:n};bks().push(nb);openB.add(nb.id)}metaTouch()},
 b?()=>{S.books=bks().filter(x=>x!==b);S.periods.forEach(p=>{if(p.book===b.id)delete p.book});if(fB===b.id)fB='';metaTouch()}:null);
}
const colors=['#d0708a','#c4643c','#d39a2e','#b5a33a','#4c9a6a','#3a9fa3','#4f86c6','#5b6b8c','#8a6fc4','#b06aa8','#8b6b4f','#7d7d7d'];
/* ideas offered when adding a category — nothing is added unless chosen */
const CAT_IDEAS=[['משפחה וחברים','#b06aa8'],['מסעות וטיולים — יומן מסע','#b5a33a'],['עבודה ויצירה','#8b6b4f'],['חלומות לילה','#5b6b8c'],['גוף ובריאות','#4c9a6a'],['תובנות מטיפול','#3a9fa3'],['ציטוטים ומשפטים שאהבתי','#d39a2e'],['רגעים קטנים של שמחה','#d0708a']];
function catDlg(c){
 const sug=CAT_IDEAS.filter(([n])=>!S.cats.some(x=>x.name===n));
 openDlg(`<h3>${c?'עריכת קטגוריה':'קטגוריה חדשה'}</h3>${!c&&sug.length?`<p class="note">הצעות — לחיצה ממלאת את השם והצבע, או כתוב שם משלך:</p><div class="catideas">${sug.map(([n,k])=>`<button type="button" class="chip" data-idea="${esc(n)}" data-ideac="${k}"><span class="dot" style="background:${k}"></span>${esc(n)}</button>`).join('')}</div>`:''}<label for="cn">שם</label><input type="text" id="cn" name="n" required value="${esc(c?.name)}" placeholder="שם הקטגוריה"><label>צבע</label><div class="sw">${colors.map((k,i)=>`<label><input type="radio" name="c" value="${k}" ${(c?c.color===k:i===0)?'checked':''}><span style="background:${k}"></span></label>`).join('')}<label class="swown" title="צבע אחר"><input type="radio" name="c" value="own" ${c&&!colors.includes(c.color)?'checked':''}><input type="color" name="co" value="${c&&!colors.includes(c.color)?c.color:'#e07a5f'}" aria-label="צבע אחר" onclick="this.previousElementSibling.checked=true" oninput="this.previousElementSibling.checked=true"></label></div><label class="chk"><input type="checkbox" name="a" ${c?.apart?'checked':''}> קטגוריה נפרדת — הדפים שלה מופיעים רק כשבוחרים בה, ולא ברשימה הכללית</label>`,
 fd=>{const o={name:fd.get('n').trim(),color:fd.get('c')==='own'?(fd.get('co')||'#e07a5f'):fd.get('c'),apart:fd.has('a')};if(!o.name)return false;if(c)Object.assign(c,o);else S.cats.push({id:newId('c'),...o});metaTouch()},
 c?()=>{S.cats=S.cats.filter(x=>x!==c);S.entries.forEach(e=>{if(e.cats.includes(c.id)){e.cats=e.cats.filter(x=>x!==c.id);touch(e)}});if(fC===c.id)fC='';metaTouch()}:null);
 $('#dlgForm').onclick=c?null:ev=>{const b=ev.target.closest('[data-idea]');if(!b)return;$('#cn').value=b.dataset.idea;
  const k=b.dataset.ideac,r=[...document.querySelectorAll('#dlgForm input[name=c]')].find(x=>x.value===k);if(r)r.checked=true;
  document.querySelectorAll('.catideas .chip').forEach(x=>x.classList.toggle('on',x===b))};
}
function placeDlg(){
 const list=[...new Set([cur.place,S.lastPlace,...S.places].filter(Boolean))];
 openDlg(`<h3>איפה אתה?</h3><div class="plist">${list.map(p=>`<div class="plrow"><button type="button" data-pl="${esc(p)}" class="${p===cur.place?'on':''}">${esc(p)}</button>${p===cur.place?'':`<button type="button" class="pldel" data-pldel="${esc(p)}" aria-label="מחיקת המקום מהרשימה" title="מחיקה מהרשימה">✕</button>`}</div>`).join('')}</div>
 <label for="np">מקום חדש</label><div class="addrow"><input type="text" id="np" name="p" placeholder="למשל: גיונג'ו, דרום קוריאה"><button type="submit">בחירה</button></div>
 <p class="note">המקום שתבחר יופיע אוטומטית בדפים הבאים, עד שתחליף אותו. ✕ מוחק מקום מהרשימה בלבד — דפים שכבר נכתבו שם לא משתנים.</p>`,
 fd=>{const v=(fd.get('p')||'').trim();if(!v)return false;setPlace(v)},null,null);
 $('#dlgForm .acts .pri')?.remove();
}
function setPlace(p){if(!cur)return;cur.place=p;S.places=[p,...S.places.filter(x=>x!==p)].slice(0,12);S.lastPlace=p;metaTouch();touch(cur);const b=document.querySelector('[data-place]');if(b)b.textContent=p}
function pwDlg(){
 openDlg(`<h3>שינוי סיסמה</h3>${UNAME}<label for="n1">סיסמה חדשה (לפחות 8 תווים)</label><input type="password" id="n1" name="a" autocomplete="new-password" required><label for="n2">שוב, לאימות</label><input type="password" id="n2" name="b" autocomplete="new-password" required><div class="err" id="perr"></div><p class="note">מפתח השחזור נשאר אותו מפתח. זכור לעדכן את הסיסמה במנהל הסיסמאות.</p>`,
 async fd=>{const a=fd.get('a'),b=fd.get('b');if(a.length<8){$('#perr').textContent='קצרה מדי';return false}if(a!==b){$('#perr').textContent='לא זהות';return false}
  try{const raw=new Uint8Array(await crypto.subtle.exportKey('raw',K));vault={...vault,pw:await wrapWith(a,raw)};await vaultRef().set(vault);toast('הסיסמה עודכנה')}catch(e){$('#perr').textContent='השמירה נכשלה, נסה שוב';return false}});
}

/* ---------- recording ---------- */
const cmds=[['שורה חדשה שורה חדשה','\n\n'],['שתי שורות חדשות','\n\n'],['שתי שורות','\n\n'],['פעמיים שורה חדשה','\n\n'],['שורה חדשה פעמיים','\n\n'],['שורה כפולה','\n\n'],['נקודה שורה חדשה','.\n'],['נקודה ירידת שורה','.\n'],['פסקה חדשה','\n\n'],['שורה חדשה','\n'],['שורה חדש','\n'],['שורות חדשה','\n'],['ירידת שורה','\n'],['ירידה שורה','\n'],['תרד שורה','\n'],['רד שורה','\n'],['שורה למטה','\n'],['קו מפריד','\u0001'],['שלוש נקודות','…'],['נקודותיים',':'],['נקודתיים',':'],['סימן שאלה','?'],['סימן קריאה','!'],['פסיק',','],['מקף',' –'],['נקודה','.']];
const P='[ \\t.,;:!?…]';
const cmdRx=cmds.map(([w,r])=>[new RegExp(P+'*(?<![\\u05D0-\\u05EA])'+w.replace(/ /g,P+'+')+'[.,;:!?]*(?=[\\s\\u0001]|$)','g'),r]);
function convert(t){t=' '+t.replace(/[\u0591-\u05C7]/g,'')+' ';for(const[re,r]of cmdRx)t=t.replace(re,r);
 return t.replace(/([.,:;!?])\1+/g,'$1').replace(/[ \t]+([.,:;!?…])/g,'$1').replace(/([.,:;!?])(?=[\u05D0-\u05EAA-Za-z0-9"])/g,'$1 ').replace(/[ \t]+\n/g,'\n').replace(/\n[ \t]+/g,'\n').replace(/[ \t]{2,}/g,' ').split('\u0001').map(x=>x.trim()).filter(Boolean)}
let recBuf='',recPart='',recOn=false,recI=null,recS=0,listening=false;
/* keep the screen awake while recording */
let wl=null,nsv=null;
async function keepAwake(on){
 if(on){try{if(navigator.wakeLock){wl=await navigator.wakeLock.request('screen');return}}catch(e){}
  try{if(!nsv){nsv=document.createElement('video');nsv.muted=true;nsv.loop=true;nsv.playsInline=true;nsv.setAttribute('playsinline','');nsv.setAttribute('muted','');nsv.style.cssText='position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;bottom:0;left:0';nsv.src='data:video/mp4;base64,AAAAIGZ0eXBpc29tAAACAGlzb21pc28yYXZjMW1wNDEAAAMvbW9vdgAAAGxtdmhkAAAAAAAAAAAAAAAAAAAD6AAAB9AAAQAAAQAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAll0cmFrAAAAXHRraGQAAAADAAAAAAAAAAAAAAABAAAAAAAAB9AAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAABAAAAAQAAAAAAAkZWR0cwAAABxlbHN0AAAAAAAAAAEAAAfQAAAAAAABAAAAAAHRbWRpYQAAACBtZGhkAAAAAAAAAAAAAAAAAABAAAAAgABVxAAAAAAALWhkbHIAAAAAAAAAAHZpZGUAAAAAAAAAAAAAAABWaWRlb0hhbmRsZXIAAAABfG1pbmYAAAAUdm1oZAAAAAEAAAAAAAAAAAAAACRkaW5mAAAAHGRyZWYAAAAAAAAAAQAAAAx1cmwgAAAAAQAAATxzdGJsAAAAvHN0c2QAAAAAAAAAAQAAAKxhdmMxAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAABAAEABIAAAASAAAAAAAAAABFUxhdmM2MC4zMS4xMDIgbGlieDI2NAAAAAAAAAAAAAAAGP//AAAAMmF2Y0MBZAAK/+EAF2dkAAqs2V7ARAAAAwAEAAADAAg8SJZYAQAEaO+8sP34+AAAAAAQcGFzcAAAAAEAAAABAAAAFGJ0cnQAAAAAAAALdAAAC3QAAAAYc3R0cwAAAAAAAAABAAAAAgAAQAAAAAAUc3RzcwAAAAAAAAABAAAAAQAAABxzdHNjAAAAAAAAAAEAAAABAAAAAgAAAAEAAAAcc3RzegAAAAAAAAAAAAAAAgAAAtEAAAAMAAAAFHN0Y28AAAAAAAAAAQAAA18AAABidWR0YQAAAFptZXRhAAAAAAAAACFoZGxyAAAAAAAAAABtZGlyYXBwbAAAAAAAAAAAAAAAAC1pbHN0AAAAJal0b28AAAAdZGF0YQAAAAEAAAAATGF2ZjYwLjE2LjEwMAAAAAhmcmVlAAAC5W1kYXQAAAK3BgX//7PcRem95tlIt5Ys2CDZI+7veDI2NCAtIGNvcmUgMTY0IHIzMTA4IDMxZTE5ZjkgLSBILjI2NC9NUEVHLTQgQVZDIGNvZGVjIC0gQ29weWxlZnQgMjAwMy0yMDIzIC0gaHR0cDovL3d3dy52aWRlb2xhbi5vcmcveDI2NC5odG1sIC0gb3B0aW9uczogY2FiYWM9MSByZWY9MSBkZWJsb2NrPTE6MDowIGFuYWx5c2U9MHgzOjB4MyBtZT1oZXggc3VibWU9MiBwc3k9MSBwc3lfcmQ9MS4wMDowLjAwIG1peGVkX3JlZj0wIG1lX3JhbmdlPTE2IGNocm9tYV9tZT0xIHRyZWxsaXM9MCA4eDhkY3Q9MSBjcW09MCBkZWFkem9uZT0yMSwxMSBmYXN0X3Bza2lwPTEgY2hyb21hX3FwX29mZnNldD0wIHRocmVhZHM9MSBsb29rYWhlYWRfdGhyZWFkcz0xIHNsaWNlZF90aHJlYWRzPTAgbnI9MCBkZWNpbWF0ZT0xIGludGVybGFjZWQ9MCBibHVyYXlfY29tcGF0PTAgc3RpdGNoYWJsZT0xIGNvbnN0cmFpbmVkX2ludHJhPTAgYmZyYW1lcz0zIGJfcHlyYW1pZD0yIGJfYWRhcHQ9MSBiX2JpYXM9MCBkaXJlY3Q9MSB3ZWlnaHRiPTEgb3Blbl9nb3A9MCB3ZWlnaHRwPTEga2V5aW50PTI1MCBrZXlpbnRfbWluPTEgc2NlbmVjdXQ9NDAgaW50cmFfcmVmcmVzaD0wIHJjX2xvb2thaGVhZD0xMCByYz1jcmYgbWJ0cmVlPTEgY3JmPTIzLjAgcWNvbXA9MC42MCBxcG1pbj0wIHFwbWF4PTY5IHFwc3RlcD00IGlwX3JhdGlvPTEuNDAgYXE9MToxLjAwAIAAAAASZYiEABn/7H/CVX/RApEebX/xAAAACEGaIRiDH/7w';document.body.appendChild(nsv)}await nsv.play()}catch(e){}}
 else{try{wl&&wl.release()}catch(e){}wl=null;try{nsv&&nsv.pause()}catch(e){}}
}
function showLive(){const l=$('#recLive');const c=recBuf?convert(recBuf).map(esc).join('\n<i>⎯⎯⎯</i>\n'):'';l.innerHTML=(c+(recPart?' <em>'+esc(recPart)+'</em>':''))||'<em>מתחיל להקשיב… אפשר לדבר.</em>';l.scrollTop=l.scrollHeight}
function recUI(state,note){
 const on=state==='listening';
 $('#recH').textContent=on?'מקליט…':'ההקלטה נעצרה';$('#recP').classList.toggle('off',!on);
 $('#recStop').textContent=on?'עצור והכנס לדף':'הכנס לדף';$('#recGo').hidden=on;
 if(note!==undefined)$('#recNote').textContent=note;
}
function closeRec(){recOn=false;listening=false;clearInterval(recI);$('#recOv').hidden=true;keepAwake(false);window.__placeCaretBar&&window.__placeCaretBar()}
function startListen(){
 /* must run straight from a click */
 listening=true;recUI('listening','');
 dict.start().catch(e=>{const c=String(e?.code||e?.reason||e);listening=false;
  if(c.includes('not_granted')){closeRec();dict=null;refreshUI();toast('לא ניתנה הרשאה למיקרופון');return}
  if(recOn)recUI('stopped','לא הצלחתי להפעיל את המיקרופון. נסה "המשך הקלטה".')});
}
function openRec(pp){
 if(!dict)return;
 recAt=caretSpot();
 if(pp!=null)lastP=pp;
 recBuf='';recPart='';recOn=true;recS=0;$('#recT').textContent='0:00';
 startListen();showLive();$('#recOv').hidden=false;keepAwake(true);window.__placeCaretBar&&window.__placeCaretBar();
 clearInterval(recI);recI=setInterval(()=>{if(!listening)return;recS++;$('#recT').textContent=`${Math.floor(recS/60)}:${pad(recS%60)}`},1000);
}
/* where the cursor is inside the page: section and position in its text */
let recAt=null;
function caretSpot(){const el=document.activeElement,sel=document.getSelection();
 if(!(cur&&el&&el.classList&&el.classList.contains('sec')&&sel&&sel.rangeCount&&el.contains(sel.focusNode)))return null;
 const r=document.createRange();r.selectNodeContents(el);r.setEnd(sel.focusNode,sel.focusOffset);
 return{id:cur.id,p:+el.dataset.p,s:+el.dataset.s,off:plainOff(el,sel.focusNode,sel.focusOffset)}}
function insertAtSpot(at,parts){const pg=cur.pages[at.p];if(!pg||pg[at.s]==null)return false;
 const v=pg[at.s],ix=rawAt(v,Math.min(at.off,plain(v).length));let before=v.slice(0,ix),after=v.slice(ix);
 const pb=plain(before),pa=plain(after);const atLine=!pb||pb.endsWith('\n');const gapB=pb&&!/\s$/.test(pb)?' ':'',gapA=pa&&!/^\s/.test(pa)?(atLine?'\n':' '):'';
 const ps=[...parts];ps[0]=before+gapB+ps[0];ps[ps.length-1]=ps[ps.length-1]+gapA+after;
 pg.splice(at.s,1,...ps);touch(cur);renderEntry(cur);
 /* cursor right after the new text */
 const si=at.s+ps.length-1,el=document.querySelector(`.sec[data-p="${at.p}"][data-s="${si}"]`);
 if(el){el.focus({preventScroll:true});const pos=plain(ps[ps.length-1]).length-plain(gapA+after).length;caretTo(el,Math.max(0,pos));
  const b=el.getBoundingClientRect();if(b.bottom<70||b.top>innerHeight-120)el.scrollIntoView({block:'nearest'})}
 return true}
function insertParts(parts){
 parts=parts.map(applyLexAlways);
 const tgt0=cur;
 const at=recAt;recAt=null;
 if(cur&&at&&at.id===cur.id&&parts.length&&insertAtSpot(at,parts)){const tgt=cur;tgt.dlog=[...(tgt.dlog||[]).slice(-29),{t:parts.join('\n'),at:Date.now()}];touch(tgt);return}
 if(cur){const pg=cur.pages[lastP]||cur.pages[cur.pages.length-1];const p=cur.pages.indexOf(pg);if(pg.length===1&&!pg[0].trim())pg.splice(0,1,...parts);else if(pg.length&&pg[pg.length-1].trim()&&parts.length){pg[pg.length-1]=pg[pg.length-1].replace(/\s*$/,'')+'\n'+parts[0];pg.push(...parts.slice(1))}else pg.push(...parts);touch(cur);renderEntry(cur);focusSec(p,pg.length-1)}
 else newEntry(parts);
 const tgt=tgt0||S.entries[S.entries.length-1];
 if(tgt){tgt.dlog=[...(tgt.dlog||[]).slice(-29),{t:parts.join('\n'),at:Date.now()}];touch(tgt)}
}
$('#recStop').onclick=()=>{
 /* insert right away with what we already have; stop the mic in the background */
 const t=(recBuf+' '+recPart).trim();const was=listening;closeRec();
 if(was)dict?.stop().catch(()=>{});
 if(!t){toast('לא נקלט דיבור');return}
 insertParts(convert(t));
};
$('#recGo').onclick=()=>{if(!dict)return;if(recPart){recBuf=(recBuf+' '+recPart).trim();recPart=''}startListen();keepAwake(true)};
$('#recCancel').onclick=()=>{const was=listening;closeRec();if(was)dict?.stop().catch(()=>{})};
document.addEventListener('visibilitychange',()=>{
 if(!recOn)return;
 if(document.hidden)return;
 keepAwake(true);
 if(!listening){recUI('stopped','ההקלטה נעצרה כשהמסך כבה. מה שנקלט שמור כאן — אפשר להמשיך להקליט או להכניס לדף.')}
});
function wireDict(){if(!dict)return;
 dict.onPartial(({text})=>{if(recOn){recPart=text;showLive()}});
 dict.onFinal(({text})=>{if(recOn){recBuf=(recBuf+' '+text).trim();recPart='';showLive()}});
 dict.onState(({state,reason})=>{
  if(state==='listening'){listening=true;if(recOn)recUI('listening')}
  else if(state==='idle'){listening=false;if(recOn){if(recPart){recBuf=(recBuf+' '+recPart).trim();recPart='';showLive()}recUI('stopped',reason==='stopped'||reason==='viewer_stopped'?'':reason==='not_granted'?'אין הרשאה למיקרופון. אשר את המיקרופון בהגדרות האתר בדפדפן ונסה שוב.':'ההקלטה נעצרה. מה שנקלט שמור כאן — אפשר להמשיך להקליט או להכניס לדף.')}}
 });
}
function refreshUI(){if(cur)renderEntry(cur);else renderLib()}

/* ---------- AI title ---------- */
async function aiTitle(btn){
 const e=cur,t=text(e).trim();if(!t){toast('צריך לכתוב משהו קודם');return}
 const lbl=btn.innerHTML;btn.disabled=true;btn.innerHTML='…';
 try{const r=await sample(`כתוב כותרת קצרה (2 עד 6 מילים) בעברית לקטע מתוך יומן אישי. הכותרת צריכה לתפוס את הרעיון המרכזי, בלשון טבעית ולא שיווקית. החזר רק את הכותרת עצמה, בלי מירכאות, בלי נקודה ובלי הסבר.\n\nהקטע:\n${t.slice(0,6000)}`,{modelTier:'quick',cache:false});
  const s=(r.text||'').trim().split('\n')[0].replace(/^[\s"'״׳«»]+|[\s"'״׳«».]+$/g,'');
  if(s){e.title=s;touch(e);if(cur===e){$('#ttl').value=s}toast('הוצעה כותרת — אפשר לשנות אותה')}
 }catch(err){toast(aiErr(err,'לא הצלחתי ליצור כותרת'))}
 finally{btn.disabled=false;btn.innerHTML=lbl}
}

/* ---------- formatting: a small A button shows next to selected text, and opens the bar ---------- */
document.body.insertAdjacentHTML('beforeend',`<div class="fbar" id="fbar" hidden><button data-fmt="bold" title="מודגש" aria-label="מודגש"><b>B</b></button><button data-fmt="italic" title="נטוי" aria-label="נטוי"><i>I</i></button><button data-fmt="underline" title="קו תחתון" aria-label="קו תחתון"><u>U</u></button><button data-align title="יישור לשמאל (לטקסט באנגלית)" aria-label="יישור לשמאל">${ic.alignL}</button><span class="fgap"></span><button data-fsz="-1" aria-label="כתב קטן יותר" class="fsz">א<small>−</small></button><input type="range" min="14" max="28" step="1" value="17" data-fsr aria-label="גודל הכתב"><button data-fsz="1" aria-label="כתב גדול יותר" class="fsz big">א<small>+</small></button><button data-fbarx aria-label="סגירה" class="fx">✕</button></div><button type="button" id="selA" data-fbar aria-label="עיצוב טקסט" title="עיצוב טקסט" hidden><span>A</span></button>`);
function fbarShow(on){const f=$('#fbar');f.hidden=!on;document.body.classList.toggle('fbaron',on);if(on){$('[data-fsr]').value=fsNow();fbarState();$('#selA').hidden=true}}
function selA(){const b=$('#selA'),el=inSec(),sel=document.getSelection();
 if(!el||sel.isCollapsed||!$('#fbar').hidden){b.hidden=true;return}
 const r=sel.getRangeAt(0).getBoundingClientRect(),vv=window.visualViewport,bot=(vv?vv.offsetTop+vv.height:innerHeight)-52;
 let y=r.bottom+34;if(y>bot)y=Math.max(70,r.top-52);const x=Math.min(innerWidth-52,Math.max(8,r.left+r.width/2-22));
 b.style.top=y+'px';b.style.left=x+'px';b.hidden=false}
try{document.execCommand('defaultParagraphSeparator',false,'div')}catch(e){}
function inSec(){const el=document.activeElement,sel=document.getSelection();return el&&el.classList&&el.classList.contains('sec')&&sel&&sel.rangeCount&&el.contains(sel.anchorNode)?el:null}
function fmtCmd(c){if(!inSec()){toast('סמן קודם טקסט בדף');return}document.execCommand(c,false,null);fbarState()}
function fbarState(){const on=!!inSec();document.querySelectorAll('.fbar [data-fmt]').forEach(b=>{let s=false;try{s=on&&document.queryCommandState(b.dataset.fmt)}catch(e){}b.classList.toggle('on',s)})}
function alignLines(){const el=inSec();if(!el){toast('שים את הסמן בשורה שרוצים ליישר');return}
 const r=document.getSelection().getRangeAt(0),A=plainOff(el,r.startContainer,r.startOffset),B=plainOff(el,r.endContainer,r.endOffset);
 const p=+el.dataset.p,s=+el.dataset.s,lines=cur.pages[p][s].split('\n');let pos=0;const hit=[];
 lines.forEach((ln,k)=>{const L=plain(ln).length;if(pos<=B&&pos+L>=A)hit.push(k);pos+=L+1});
 const toL=!hit.every(k=>lines[k][0]===LTR);hit.forEach(k=>{lines[k]=lines[k].replace(/^\uE010/,'');if(toL)lines[k]=LTR+lines[k]});
 cur.pages[p][s]=lines.join('\n');touch(cur);renderEntry(cur);
 const n=document.querySelector(`.sec[data-p="${p}"][data-s="${s}"]`);if(n){n.focus({preventScroll:true});selectPlain(n,A,B)}}
const fsNow=()=>{const v=+(localStorage.getItem('j-fs')||17);return v>=14&&v<=28?v:17};
function setFs(v,keep=true){v=Math.max(14,Math.min(28,Math.round(v)));
 const H=document.documentElement.scrollHeight,y=window.scrollY;
 document.documentElement.style.setProperty('--fs',v+'px');document.documentElement.style.setProperty('--lh',Math.round(v*1.65)+'px');
 try{localStorage.setItem('j-fs',v)}catch(e){}
 const r=$('[data-fsr]');if(r)r.value=v;
 if(keep&&H)window.scrollTo(0,y*document.documentElement.scrollHeight/H)}
setFs(fsNow(),false);
document.addEventListener('input',ev=>{if(ev.target.matches?.('[data-fsr]'))setFs(+ev.target.value)},true);
/* pasted text comes in as plain text */
document.addEventListener('paste',ev=>{const t=ev.target.closest?.('.sec')||ev.target.parentElement?.closest?.('.sec');if(!t)return;ev.preventDefault();const s=(ev.clipboardData||window.clipboardData).getData('text/plain');if(s)document.execCommand('insertText',false,s)});
document.addEventListener('drop',ev=>{if(ev.target.closest?.('.sec'))ev.preventDefault()});

/* ---------- date and time of a page ---------- */
function whenDlg(e){
 openDlg(`<h3>תאריך ושעה</h3><label for="wd">תאריך</label><input type="date" id="wd" name="d" required value="${esc(day(e))}"><label for="wt">שעה</label><input type="time" id="wt" name="t" value="${e.nt?'':esc(e.date.slice(11,16))}"><p class="note">אפשר להשאיר את השעה ריקה. הדף יזוז למקום שלו לפי התאריך.</p>`,
 fd=>{const d=fd.get('d'),t=fd.get('t');if(!d)return false;if(d!==day(e))delete e.seq;e.date=`${d}T${t||'12:00'}`;e.nt=!t;touch(e);if(!t)toast('נשמר בלי שעה')});
}

/* ---------- move a page earlier or later (long press on it in the list) ---------- */
function moveEntry(e,dir,onDone){
 const ch=chainOf(e).filter(x=>!isEmpty(x)),i=ch.indexOf(e),nb=ch[i+dir];
 if(!nb){toast(dir<0?'זה כבר הקטע הראשון בתקופה':'זה כבר הקטע האחרון בתקופה');return}
 const place=()=>{const D=day(nb);const same=ch.filter(x=>day(x)===D&&x!==e);const k=same.indexOf(nb);same.splice(dir<0?k:k+1,0,e);same.forEach((x,j)=>{if(x.seq!==j){x.seq=j;touch(x)}});touch(e);onDone&&onDone()};
 if(day(nb)===day(e))return place();
 openDlg(`<h3>להזיז גם את התאריך?</h3><p>הקטע הזה מ־${esc(sd(day(e)))}, והקטע ש${dir<0?'לפניו':'אחריו'} מ־${esc(sd(day(nb)))}. הסדר נקבע לפי התאריך, ולכן כדי להזיז אותו צריך לשנות את התאריך שלו ל־${esc(sd(day(nb)))}.</p>`,
  ()=>{e.date=day(nb)+e.date.slice(10);place();setTimeout(()=>{const x=S.entries.includes(e)&&document.querySelector(`.card[data-card="${CSS.escape(e.id)}"]`);x&&x.scrollIntoView({block:'center'})},50)},null,'לשנות ולהזיז');
}
function moveDlg(e){
 const show=()=>{const ch=chainOf(e).filter(x=>!isEmpty(x)),i=ch.indexOf(e),p=perOf(e);
  $('#dlgForm').innerHTML=`<h3>${esc(titleOf(e))}</h3><p class="note">${p?esc(p.name)+' · ':''}קטע ${i+1} מתוך ${ch.length} · ${esc(meta(e))}</p>
  <div class="mvbtns"><button type="button" data-mv="-1" ${i<=0?'disabled':''}>${p&&p.ex?'↑':'↓'} מוקדם יותר</button><button type="button" data-mv="1" ${i>=ch.length-1?'disabled':''}>${p&&p.ex?'↓':'↑'} מאוחר יותר</button></div>
  <button type="button" class="link" data-mvwhen>שינוי תאריך ושעה</button>
  <div class="acts"><button type="button" data-close>סגירה</button></div>`;
  const c=document.querySelector(`.card[data-card="${CSS.escape(e.id)}"]`);if(c){document.querySelectorAll('.card.moving').forEach(x=>x.classList.remove('moving'));c.classList.add('moving');const r=c.getBoundingClientRect();if(r.top<60||r.bottom>innerHeight*0.55)window.scrollBy(0,r.top-90)}};
 $('#dlg').hidden=false;dlgSubmit=null;show();
 $('#dlgForm').onclick=ev=>{const b=ev.target.closest('[data-mv]');if(b){moveEntry(e,+b.dataset.mv,()=>{renderLib();if(!$('#dlg').hidden&&$('#dlgForm [data-mv]'))show();else moveDlg(e)});return}
  if(ev.target.closest('[data-mvwhen]')){whenDlg(e)}};
}
/* put e right after `older` (or right before `newer`); on another day it asks first to take that day's date */
function placeNear(e,older,newer){
 const d=day(e);let D=d;
 if(older&&newer){if(!(day(older)<=d&&d<=day(newer)))D=day(older)}else if(older){if(d<day(older))D=day(older)}else if(newer){if(d>day(newer))D=day(newer)}else return;
 const apply=()=>{if(D!==d){e.date=D+e.date.slice(10);delete e.seq}
  const same=chainOf(e).filter(x=>!isEmpty(x)&&x!==e&&day(x)===D);
  let k=-1;if(older&&same.includes(older))k=same.indexOf(older)+1;else if(newer&&same.includes(newer))k=same.indexOf(newer);
  if(k>=0){same.splice(k,0,e);same.forEach((x,j)=>{if(x.seq!==j){x.seq=j;touch(x)}})}
  touch(e);renderLib();const c=document.querySelector(`.card[data-card="${CSS.escape(e.id)}"]`);if(c){c.classList.add('moved');setTimeout(()=>c.classList.remove('moved'),1400)}};
 if(D===d)return apply();
 openDlg(`<h3>להזיז גם את התאריך?</h3><p>הקטע הזה מ־${esc(sd(d))}, והמקום החדש שלו בין קטעים מ־${esc(sd(D))}. הסדר נקבע לפי התאריך, ולכן כדי להשאיר אותו שם התאריך שלו ישתנה ל־${esc(sd(D))}.</p>`,()=>{apply()},null,'לשנות ולהזיז');
}
/* long press on a page in the list, then drag it up or down; a long press without moving opens the move window */
{let lp=null,dr=null,raf=0;
 const cardsOf=c=>[...c.parentElement.querySelectorAll(':scope>.card[data-card]')];
 const begin=()=>{const c=lp.c,r=c.getBoundingClientRect();navigator.vibrate&&navigator.vibrate(15);
  dr={c,y0:lp.y,sy:window.scrollY,top0:r.top,h:r.height,ids:cardsOf(c).filter(x=>x!==c).map(x=>x.dataset.card),get others(){return this.ids.map(id=>document.querySelector(`.card[data-card="${CSS.escape(id)}"]`)).filter(Boolean)},line:document.createElement('div'),y:lp.y,moved:false};
  dr.line.className='dropline';document.body.appendChild(dr.line);c.classList.add('dragging');document.body.classList.add('dragmode');loop()};
 const slot=()=>{const y=dr.y;let i=dr.others.findIndex(x=>{const r=x.getBoundingClientRect();return y<r.top+r.height/2});if(i<0)i=dr.others.length;return i};
 const paint=()=>{const dy=dr.y-dr.y0+(window.scrollY-dr.sy);dr.c.style.transform=`translateY(${dy}px)`;
  const i=slot(),o=dr.others;let ly;if(!o.length){ly=dr.top0}else if(i<o.length)ly=o[i].getBoundingClientRect().top-6;else ly=o[o.length-1].getBoundingClientRect().bottom+4;
  const pr=dr.c.parentElement.getBoundingClientRect();dr.line.style.cssText=`top:${ly}px;left:${pr.left}px;width:${pr.width}px`};
 const loop=()=>{if(!dr)return;const vh=window.visualViewport?visualViewport.height:innerHeight;
  if(dr.y<110)window.scrollBy(0,-Math.ceil((110-dr.y)/8));else if(dr.y>vh-80)window.scrollBy(0,Math.ceil((dr.y-vh+80)/8));paint();raf=requestAnimationFrame(loop)};
 const finish=ok=>{cancelAnimationFrame(raf);const d0=dr;dr=null;d0.line.remove();d0.c.classList.remove('dragging');d0.c.style.transform='';document.body.classList.remove('dragmode');if(refresh.later){refresh.later=false;setTimeout(refresh,0)}
  const e=S.entries.find(x=>x.id===d0.c.dataset.card);if(!e||!ok)return;
  if(!d0.moved){moveDlg(e);return}
  const o=d0.others,i=(()=>{let k=o.findIndex(x=>{const r=x.getBoundingClientRect();return d0.y<r.top+r.height/2});return k<0?o.length:k})();
  const above=o[i-1]&&S.entries.find(x=>x.id===o[i-1].dataset.card),below=o[i]&&S.entries.find(x=>x.id===o[i].dataset.card);
  const p=perOf(e),asc=p&&p.ex;placeNear(e,asc?above:below,asc?below:above)};
 const down=(c,x,y)=>{if(lp)clearTimeout(lp.t);lp={c,x,y,t:setTimeout(()=>{if(lp){lp.fired=true;begin()}},500)}};
 const move=(x,y,ev)=>{if(dr){dr.y=y;if(Math.abs(y-dr.y0)>8)dr.moved=true;ev&&ev.cancelable&&ev.preventDefault();return}
  if(lp&&!lp.fired&&Math.hypot(x-lp.x,y-lp.y)>10){clearTimeout(lp.t);lp=null}};
 const up=()=>{if(lp&&!lp.fired){clearTimeout(lp.t);lp=null}if(dr)finish(true)};
 document.addEventListener('touchstart',ev=>{const c=ev.target.closest('.card[data-card]');if(!c||ev.touches.length>1)return;const t=ev.touches[0];down(c,t.clientX,t.clientY)},{passive:true});
 document.addEventListener('touchmove',ev=>{const t=ev.touches[0];if(t)move(t.clientX,t.clientY,ev)},{passive:false});
 document.addEventListener('touchend',up);document.addEventListener('touchcancel',()=>{if(lp){clearTimeout(lp.t);lp=null}if(dr)finish(false)});
 document.addEventListener('mousedown',ev=>{const c=ev.target.closest('.card[data-card]');if(!c||ev.button)return;down(c,ev.clientX,ev.clientY)});
 document.addEventListener('mousemove',ev=>move(ev.clientX,ev.clientY,ev));document.addEventListener('mouseup',up);
 document.addEventListener('scroll',()=>{if(lp&&!lp.fired&&!dr){clearTimeout(lp.t);lp=null}},{passive:true});
 document.addEventListener('click',ev=>{if(lp&&lp.fired&&ev.target.closest('.card')){ev.preventDefault();ev.stopPropagation();lp=null}},true);
 document.addEventListener('contextmenu',ev=>{if(ev.target.closest('.card'))ev.preventDefault()});
 document.addEventListener('dragstart',ev=>{if(ev.target.closest&&ev.target.closest('.card'))ev.preventDefault()});
}

/* ---------- check dates and order ---------- */
function checkDlg(){
 const today=nowStr().slice(0,10),rows=[];const link=e=>`<a href="#${esc(e.id)}" data-close>${esc(titleOf(e))}</a> <small>${esc(sd(day(e)))}</small>`;
 const live=S.entries.filter(e=>!isEmpty(e));
 for(const e of live){const p=e.pid&&S.periods.find(x=>x.id===e.pid);
  if(day(e)>today)rows.push(`<li>${link(e)} — תאריך עתידי</li>`);
  if(p&&((p.from&&day(e)<p.from)||(p.to&&day(e)>p.to)))rows.push(`<li>${link(e)} — מחוץ לתאריכי התקופה "${esc(p.name)}" (${esc(sd(p.from))}–${esc(p.to?sd(p.to):'היום')})</li>`)}
 const done=new Set();
 for(const e of live){const p=perOf(e);if(!p||!p.ex||done.has(p.id))continue;done.add(p.id);
  const ch=live.filter(x=>perOf(x)===p&&x.ord!=null&&x.pid===p.id).sort(chronoCmp);
  for(let k=1;k<ch.length;k++){const a0=ch[k-1],b0=ch[k];if(a0.ord>b0.ord&&day(a0)!==day(b0))rows.push(`<li>${link(b0)} — לפי סדר הסדרה הוא בא לפני ${link(a0)}, אבל התאריך שלו מאוחר יותר</li>`)}}
 openDlg(`<h3>בדיקת תאריכים וסדר</h3><p class="note">נבדקו ${live.length} קטעים. הסדר בכל תקופה נקבע לפי התאריך והשעה. ביום אחד אפשר לשנות את הסדר בלחיצה ארוכה על קטע ברשימה.</p>${rows.length?`<ul class="chk">${rows.slice(0,80).join('')}</ul>${rows.length>80?`<p class="note">ועוד ${rows.length-80}…</p>`:''}<p class="note">לחיצה על קטע פותחת אותו. לחיצה על התאריך בראש הדף משנה אותו.</p>`:'<p>✓ לא נמצאו בעיות: כל הקטעים בתאריכים סבירים ובתוך התקופות שלהם.</p>'}`,null,null);
 const cb=$('#dlgForm [data-close]');if(cb)cb.textContent='סגירה';
}

/* ---------- the page stays where it is while typing: the browser is not allowed to jump away from the line being written ---------- */
{let y0=null,t0=0;
 const caretBox=()=>{const sel=document.getSelection();if(!sel||!sel.rangeCount)return null;const r=sel.getRangeAt(0).cloneRange();r.collapse(false);
  let rc=r.getClientRects()[0];if(rc&&(rc.height||rc.top))return rc;
  let n=sel.focusNode;n=n&&(n.nodeType===1?n:n.parentElement);const ln=n&&(n.closest('.sec>div')||n.closest('.sec'));if(!ln)return null;const b=ln.getBoundingClientRect();return{top:b.top,bottom:Math.min(b.bottom,b.top+parseFloat(getComputedStyle(ln).lineHeight||28))}};
 const hold=()=>{if(y0==null||Date.now()-t0>450)return;const rc=caretBox();if(!rc)return;
  const vv=window.visualViewport,vTop=Math.max(vv?vv.offsetTop:0,($('#fbar').hidden?56:$('#fbar').getBoundingClientRect().bottom))+8,vBot=(vv?vv.offsetTop+vv.height:innerHeight)-24;
  const top=rc.top+window.scrollY,bot=rc.bottom+window.scrollY;let want=y0;
  if(top-want<vTop)want=top-vTop-12;else if(bot-want>vBot)want=bot-vBot+12;
  if(Math.abs(window.scrollY-want)>2)window.scrollTo(0,want)};
 document.addEventListener('beforeinput',ev=>{if(ev.target.classList?.contains('sec')){y0=window.scrollY;t0=Date.now()}},true);
 document.addEventListener('input',ev=>{if(!ev.target.classList?.contains('sec'))return;hold();requestAnimationFrame(()=>{hold();requestAnimationFrame(hold)});setTimeout(hold,120)});
 window.addEventListener('scroll',()=>{if(y0!=null&&Date.now()-t0<450)hold()},{passive:true});
 document.addEventListener('selectionchange',()=>{if(!$('#fbar').hidden)fbarState();selA()});
 window.addEventListener('scroll',()=>{if(!$('#selA').hidden)selA()},{passive:true});
}

/* ---------- events ---------- */
document.addEventListener('click',ev=>{
 const b=ev.target.closest('button');if(!b||b.closest('#gate')||b.closest('#dlg')||b.closest('#recOv'))return;const d=b.dataset;
 if(b.id==='menuBtn'){document.body.classList.toggle('open');return}
 if('all' in d){fB='';fP='';fC='';q='';location.hash='';route()}
 else if('fb' in d){const v=d.fb||'-';fB=fB===v&&!fP?'':v;fP='';fC='';if(fB)openB.add(v);cur?location.hash='':route()}
 else if(d.xb){openB.has(d.xb)?openB.delete(d.xb):openB.add(d.xb);renderSide()}
 else if('addb' in d)bookDlg();
 else if(d.eb)bookDlg(bks().find(b=>b.id===d.eb));
 else if(d.fpc){const[pp,cc]=d.fpc.split('|');const same=fP===pp&&fC===cc;fP=pp;fC=same?'':cc;fB=pBook(S.periods.find(x=>x.id===pp))||'-';openP.add(pp);cur?location.hash='':route()}
 else if(d.fp){fP=fP===d.fp?'':d.fp;fC='';if(fP){fB=pBook(S.periods.find(x=>x.id===fP))||'-'}cur?location.hash='':route()}
 else if(d.fca){const same=fC===d.fca&&!fB&&!fP;fB='';fP='';fC=same?'':d.fca;cur?location.hash='':route()}
 else if(d.fc){fC=fC===d.fc?'':d.fc;cur?location.hash='':route()}
 else if(d.xp){openP.has(d.xp)?openP.delete(d.xp):openP.add(d.xp);renderSide()}
 else if('addp' in d)periodDlg(null,d.addp);
 else if(d.ep)periodDlg(S.periods.find(p=>p.id===d.ep));
 else if('addc' in d)catDlg();
 else if(d.ec)catDlg(catById(d.ec));
 else if(d.ap){const c=catById(d.ap);if(c){c.apart=!c.apart;metaTouch();refresh();toast(c.apart?`הדפים של "${c.name}" מוסתרים עכשיו מהרשימה הכללית`:`הדפים של "${c.name}" מופיעים עכשיו גם ברשימה הכללית`)}}
 else if('chpw' in d)pwDlg();
 else if('lex' in d)lexDlg();
 else if('fix' in d&&cur&&sample)aiFix(b);
 else if(d.learnyes){addToLex(d.learnyes);refresh()}
 else if(d.learnno){S.learnNo=[...(S.learnNo||[]),d.learnno];metaTouch();refresh()}
 else if('syncon' in d||'syncnow' in d){JSync.connect().then(()=>{renderSide();toast('מסונכרן')}).catch(()=>toast('ההתחברות ל־Google לא הצליחה'))}
 else if('syncoff' in d)openDlg('<h3>לנתק את הסנכרון?</h3><p>היומן יישאר במכשיר הזה, אבל שינויים חדשים לא יגיעו למכשירים האחרים.</p>',()=>{JSync.disconnect();renderSide()},null,'ניתוק');
 else if('impfiles' in d)$('#impFile').click();
 else if('export' in d)exportBackup();
 else if('aikey' in d)aiKeyDlg();
 else if('logout' in d)openDlg(`<h3>לנתק את המכשיר הזה?</h3><p>${window.JSync&&JSync.wanted()?'היומן יישאר שמור ב־Google Drive. כדי לפתוח אותו כאן שוב תצטרך את הסיסמה.':'שים לב: הסנכרון לא מחובר — מה שכתבת נמצא רק במכשיר הזה, ובלי הסיסמה לא תוכל לפתוח אותו שוב.'}</p>`,()=>{dropKey();location.hash='';location.reload()},null,'ניתוק');
 else if('import' in d){if(mcpNs)runImport();else toast('הייבוא עובד כשהיומן פתוח דרך claude.ai בדפדפן')}
 else if('new' in d)newEntry();
 else if('rec' in d)openRec('here' in d?herePage():null);
 else if('place' in d&&cur)placeDlg();
 else if(d.tc&&cur){const i=cur.cats.indexOf(d.tc);i<0?cur.cats.push(d.tc):cur.cats.splice(i,1);b.classList.toggle('on');touch(cur)}
 else if('sep' in d&&cur)splitAtCaret();
 else if(d.fmt&&cur)fmtCmd(d.fmt);
 else if('fbar' in d)fbarShow(true);
 else if('fbarx' in d)fbarShow(false);
 else if('align' in d&&cur)alignLines();
 else if(d.fsz){setFs(fsNow()+(+d.fsz))}
 else if('when' in d&&cur)whenDlg(cur);
 else if('chk' in d)checkDlg();
 else if('newpage' in d&&cur){cur.pages.push(['']);touch(cur);renderEntry(cur);lastP=cur.pages.length-1;focusSec(lastP,0)}
 else if('ai' in d&&cur&&sample)aiTitle(b);
 else if('delentry' in d&&cur){const e=cur;openDlg(`<h3>למחוק את הדף?</h3><p>"${esc(titleOf(e))}" יימחק מהיומן בכל המכשירים.</p>`,()=>{delEntry(e);cur=null;location.hash=''},null,'מחיקה')}
});
document.addEventListener('pointerdown',ev=>{if(ev.target.closest('.htools button,.fmic,.fbar button,#selA'))ev.preventDefault()});
$('#scrim').onclick=()=>document.body.classList.remove('open');
document.addEventListener('input',ev=>{
 const t=ev.target;
 if(t.id==='q'){q=t.value;const pos=t.selectionStart;renderLib();const n=$('#q');n.focus();n.setSelectionRange(pos,pos);return}
 if(!cur)return;
 if(t.classList.contains('sec')){const v=fromDOM(t);cur.pages[t.dataset.p][t.dataset.s]=v;t.classList.toggle('blank',!plain(v));setPh();touch(cur)}
 else if(t.id==='ttl'){cur.title=t.value;touch(cur)}
});
document.addEventListener('focusin',ev=>{const t=ev.target;if(t.classList?.contains('sec'))lastP=+t.dataset.p;
 if(t.id==='ttl'&&cur&&!t.value){const s=suggest(text(cur));if(s){t.value=s;cur.title=s;touch(cur);setTimeout(()=>{try{t.setSelectionRange(s.length,s.length)}catch(e){}},0)}}});
function delAcross(t,dir,ev){
 if(!cur||!t.classList?.contains('sec'))return;
 const txt=plain(fromDOM(t));
 if(txt){
  const sel=document.getSelection();
  if(sel&&sel.isCollapsed&&sel.rangeCount){const off=plainOff(t,sel.focusNode,sel.focusOffset),len=txt.length;
   const p=+t.dataset.p,s=+t.dataset.s,pg=cur.pages[p];
   const join=(a)=>{/* join part a with part a+1: the separator between them goes away */
    const A=pg[a].replace(/\s+$/,''),B=pg[a+1].replace(/^\s+/,'');const glue=A&&B?'\n':'';pg.splice(a,2,A+glue+B);touch(cur);renderEntry(cur);
    const el=document.querySelector(`.sec[data-p="${p}"][data-s="${a}"]`);if(el){el.focus({preventScroll:true});caretTo(el,plain(A).length)}};
   if(dir==='back'&&off===0&&s>0){ev.preventDefault();join(s-1);return}
   if(dir==='fwd'&&off>=len&&s<pg.length-1){ev.preventDefault();join(s);return}
  }
 }
 if(dir==='back'&&!txt){
  const p=+t.dataset.p,s=+t.dataset.s,pg=cur.pages[p];
  if(pg.length>1){ev.preventDefault();pg.splice(s,1);touch(cur);renderEntry(cur);const el=document.querySelector(`.sec[data-p="${p}"][data-s="${Math.max(0,s-1)}"]`);if(el){el.focus({preventScroll:true});document.getSelection().selectAllChildren(el);document.getSelection().collapseToEnd()}}
  else if(cur.pages.length>1){ev.preventDefault();cur.pages.splice(p,1);touch(cur);renderEntry(cur);const pp=Math.max(0,p-1);focusSec(pp,cur.pages[pp].length-1)}
 }
}
/* phone keyboards often send no Backspace key, only this */
document.addEventListener('beforeinput',ev=>{const t=ev.target;if(!t.classList?.contains('sec'))return;
 if(ev.inputType==='deleteContentBackward')delAcross(t,'back',ev);else if(ev.inputType==='deleteContentForward')delAcross(t,'fwd',ev)});
document.addEventListener('keydown',ev=>{
 const t=ev.target;
 if(ev.key==='Escape'){closeDlg();document.body.classList.remove('open')}
 if(t.classList?.contains('sec')&&(ev.key==='Backspace'||ev.key==='Delete'))delAcross(t,ev.key==='Backspace'?'back':'fwd',ev);
});

/* ---------- while typing: header stays on top, and the line being written is kept in the upper part of the screen,
   so the keyboard never has to push the page (which is what hid the header) ---------- */
{
 let raf=0;
 function caretRect(){const sel=document.getSelection();if(!sel||!sel.rangeCount)return null;const r=sel.getRangeAt(0).cloneRange();r.collapse(true);
  let rc=r.getClientRects()[0];if(!rc||(!rc.height&&!rc.top)){const el=(sel.anchorNode&&(sel.anchorNode.nodeType===1?sel.anchorNode:sel.anchorNode.parentElement))?.closest?.('.sec');rc=el?el.getBoundingClientRect():null;if(rc)rc={top:rc.top,bottom:Math.min(rc.bottom,rc.top+28)}}return rc}
 function place(){raf=0;const a=document.activeElement;
  const on=!!(cur&&a&&a.classList&&a.classList.contains('sec'));
  document.body.classList.toggle('typing',on);
 }
 const sched=()=>{if(!raf)raf=requestAnimationFrame(place)};
 document.addEventListener('selectionchange',sched);document.addEventListener('input',sched);
 document.addEventListener('focusin',()=>{sched();setTimeout(sched,350)});document.addEventListener('focusout',()=>setTimeout(sched,50));
 if(window.visualViewport)visualViewport.addEventListener('resize',sched);
 window.__placeCaretBar=sched;
}
{const fi=document.createElement('input');fi.type='file';fi.id='impFile';fi.multiple=true;fi.accept='.txt,.md,.markdown,.json,text/plain,application/json';fi.hidden=true;document.body.appendChild(fi);
 fi.onchange=()=>{const fs=[...fi.files];fi.value='';if(fs.length&&K)importFiles(fs)}}
window.addEventListener('hashchange',route);
init().then(wireDict).catch(e=>gateMsg('<p>משהו השתבש בטעינה. רענן את הדף.</p>'));
}
