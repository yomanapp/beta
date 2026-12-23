# Yoman · יומן

A private, encrypted personal journal that works offline, syncs through each user's own Google Drive, and installs on the phone as an app.

יומן אישי מוצפן שעובד גם בלי אינטרנט, מסתנכרן דרך ה־Google Drive של כל משתמש, ומותקן בטלפון כאפליקציה.

- Live: https://yoman.app
- Each user's journal is encrypted on their device with their own password and stored only on their device and in a hidden app folder in their own Google Drive. There is no shared server.
- כל יומן מוצפן במכשיר בסיסמה של המשתמש, ונשמר רק במכשיר שלו ובתיקייה נסתרת ב־Drive שלו. אין שרת משותף.

## Files
- `index.html`, `styles.css`, `app.js` — the app
- `shims.js` — local storage (IndexedDB), Google Drive sync (appDataFolder), speech recognition, optional AI
- `config.js` — settings (`googleClientId`)
- `sw.js` — offline support; bump `VERSION` on every change
- `manifest.webmanifest`, `icons/` — install as an app, share target
- `CNAME` — custom domain (yoman.app)
