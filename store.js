// 저장소. Firebase 설정이 있으면 Firebase 실시간 데이터베이스를, 없으면 이 브라우저 안에서만 쓰는 시험 저장소를 쓴다.
// 화면 코드는 둘 중 무엇이든 같은 함수로 다룬다.
const TS = { '.sv': 'timestamp' };

export async function open(cfg) {
  return cfg && cfg.apiKey && !/[?&]local\b/.test(location.search) ? fire(cfg) : local();
}

// 쿼리 옵션: {child:'d', eq:'3'} | {from:'d001', to:'d009'} (키 범위) | {last:50}
async function fire(cfg) {
  const F = await import('./fb.js');
  const app = F.initializeApp(cfg), auth = F.getAuth(app), db = F.getDatabase(app);
  const R = p => F.ref(db, p);
  const Q = (p, o = {}) => {
    const a = [];
    if (o.child) a.push(F.orderByChild(o.child)); else if (o.from || o.to) a.push(F.orderByKey());
    if (o.eq != null) a.push(F.equalTo(o.eq));
    if (o.from) a.push(F.startAt(o.from)); if (o.to) a.push(F.endAt(o.to));
    if (o.last) a.push(F.limitToLast(o.last));
    return a.length ? F.query(R(p), ...a) : R(p);
  };
  const conv = o => { if (!o || typeof o !== 'object') return o; const r = {}; for (const [k, v] of Object.entries(o)) r[k] = v && v['.sv'] ? F.serverTimestamp() : v; return r };
  if (sessionStorage.getItem('chowon-redirect')) { sessionStorage.removeItem('chowon-redirect'); try { await F.getRedirectResult(auth) } catch (e) { console.warn(e) } }
  return {
    kind: 'firebase', TS,
    get uid() { return auth.currentUser?.uid || null },
    get google() { return !!auth.currentUser?.providerData?.some(p => p.providerId === 'google.com') },
    get email() { return auth.currentUser?.email || '' },
    get name() { return auth.currentUser?.displayName || '' },
    onAuth: cb => F.onAuthStateChanged(auth, u => cb(u?.uid || null)),
    anon: async () => (await F.signInAnonymously(auth)).user.uid,
    // 이 기기에서 이름만으로 시작했던 사람은 같은 계정에 Google을 이어 붙여 기록을 그대로 가져간다
    googleIn: async () => {
      const p = new F.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); const u = auth.currentUser, link = u && u.isAnonymous;
      try { return (link ? await F.linkWithPopup(u, p) : await F.signInWithPopup(auth, p)).user.uid } catch (e) {
        if (/credential-already-in-use|email-already-in-use/.test(e.code || '')) { const c = F.GoogleAuthProvider.credentialFromError(e); if (c) return (await F.signInWithCredential(auth, c)).user.uid }
        if (/popup-blocked|operation-not-supported/.test(e.code || '')) { sessionStorage.setItem('chowon-redirect', '1'); link ? await F.linkWithRedirect(u, p) : await F.signInWithRedirect(auth, p); return null }
        throw e
      }
    },
    out: () => F.signOut(auth),
    on: (p, o, cb, err) => F.onValue(Q(p, o), s => cb(s.val()), e => { console.warn(p, e.message); err?.(e) }),
    get: async p => (await F.get(R(p))).val(),
    update: v => F.update(R('/'), conv(v)),
    set: (p, v) => F.set(R(p), v && v['.sv'] ? F.serverTimestamp() : v),
    remove: p => F.remove(R(p)),
    key: () => F.push(R('k')).key,
    live: (p, v) => { const r = R(p); F.onDisconnect(r).remove(); return F.set(r, conv(v)) },
    gone: p => { const r = R(p); F.onDisconnect(r).cancel(); return F.remove(r) },
    online: cb => F.onValue(R('.info/connected'), s => cb(!!s.val())),
    now: () => Date.now()
  };
}

// 시험 저장소: 이 브라우저의 localStorage 하나를 데이터베이스처럼 쓰고, 같은 브라우저의 다른 탭과는 BroadcastChannel로 맞춘다.
// 보안 규칙은 흉내 내지 않는다. 화면과 흐름을 시험하는 용도다.
function local() {
  const KEY = 'chowon-localdb-1', ch = 'BroadcastChannel' in self ? new BroadcastChannel('chowon-localdb') : null;
  const qs = new URLSearchParams(location.search), UK = 'chowon-local-uid' + (qs.get('u') ? '-' + qs.get('u') : '');
  let T = {}; const load = () => { try { T = JSON.parse(localStorage.getItem(KEY)) || {} } catch { } }; load();
  let uid = qs.get('u') ? sessionStorage.getItem(UK) || localStorage.getItem(UK) : localStorage.getItem(UK);
  const subs = new Set(), auths = new Set(), mine = new Set(), seg = p => p.split('/').filter(Boolean);
  const at = (p, mk) => { let o = T; for (const k of seg(p)) { if (o[k] == null || typeof o[k] !== 'object') { if (!mk) return undefined; o[k] = {} } o = o[k] } return o };
  const val = p => { const s = seg(p); if (!s.length) return T; const par = at(s.slice(0, -1).join('/')); return par ? par[s.at(-1)] : undefined };
  const put = (p, v) => {
    const s = seg(p), par = at(s.slice(0, -1).join('/'), v != null); if (!par) return;
    if (v == null) { delete par[s.at(-1)]; prune(s.slice(0, -1)) } else par[s.at(-1)] = JSON.parse(JSON.stringify(v, (k, x) => x && x['.sv'] ? Date.now() : x));
  };
  const prune = s => { while (s.length) { const o = at(s.join('/')); if (o && typeof o === 'object' && !Object.keys(o).length) { const par = at(s.slice(0, -1).join('/')); delete par[s.at(-1)]; s = s.slice(0, -1) } else break } };
  const pick = (v, o = {}) => {
    if (!v || typeof v !== 'object' || !(o.child || o.from || o.to || o.last)) return v ?? null;
    let e = Object.entries(v);
    if (o.child) { e = e.filter(([, x]) => o.eq == null || (x && x[o.child]) === o.eq); e.sort((a, b) => String(a[1]?.[o.child]).localeCompare(String(b[1]?.[o.child])) || a[0].localeCompare(b[0])) }
    else e.sort((a, b) => a[0].localeCompare(b[0]));
    if (o.from) e = e.filter(([k]) => k >= o.from); if (o.to) e = e.filter(([k]) => k <= o.to);
    if (o.last) e = e.slice(-o.last);
    return e.length ? Object.fromEntries(e) : null;
  };
  const clone = v => v == null ? null : JSON.parse(JSON.stringify(v));
  const fire = () => { for (const s of subs) { const v = JSON.stringify(pick(val(s.p), s.o)); if (v !== s.last) { s.last = v; s.cb(JSON.parse(v)) } } };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(T)) } catch (e) { console.warn('저장 공간이 부족해요', e) } ch?.postMessage(1); queueMicrotask(fire) };
  ch && (ch.onmessage = () => { load(); fire() });
  addEventListener('pagehide', () => { load(); for (const p of mine) put(p, null); if (mine.size) save() });
  const setUid = u => { uid = u; if (u) { (qs.get('u') ? sessionStorage : localStorage).setItem(UK, u) } else { localStorage.removeItem(UK); sessionStorage.removeItem(UK) } for (const f of auths) f(uid) };
  const key = () => Date.now().toString(36).padStart(9, '0') + Math.random().toString(36).slice(2, 9);
  return {
    kind: 'local', TS,
    get uid() { return uid }, get google() { return !!(uid && localStorage.getItem('chowon-local-google-' + uid)) }, email: '', name: '',
    onAuth: cb => { auths.add(cb); queueMicrotask(() => cb(uid)); return () => auths.delete(cb) },
    anon: async () => { if (!uid) setUid('u' + key()); return uid },
    googleIn: async () => { if (!uid) setUid('u' + key()); localStorage.setItem('chowon-local-google-' + uid, '1'); for (const f of auths) f(uid); return uid },
    out: async () => setUid(null),
    on: (p, o, cb) => { const s = { p, o, cb, last: undefined }; subs.add(s); queueMicrotask(() => { if (!subs.has(s)) return; s.last = JSON.stringify(pick(val(p), o)); cb(clone(JSON.parse(s.last))) }); return () => subs.delete(s) },
    get: async p => clone(val(p)),
    update: async v => { load(); for (const [p, x] of Object.entries(v)) put(p, x); save() },
    set: async (p, v) => { load(); put(p, v); save() },
    remove: async p => { load(); put(p, null); save() },
    key,
    live: async (p, v) => { load(); mine.add(p); put(p, v); save() },
    gone: async p => { load(); mine.delete(p); put(p, null); save() },
    online: cb => { queueMicrotask(() => cb(true)); return () => { } },
    now: () => Date.now()
  };
}
