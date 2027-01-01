/* OSAI store: بيانات المستخدم وحفظها ومزامنتها. مصدر واحد للحقيقة: S.items. كل تعديل يمر من هنا ويمكن التراجع عنه.
   لا أسرار هنا: إعداد Firebase العام فقط، والحماية في قواعد قاعدة البيانات (كل مستخدم يرى بياناته وحده). */
(function () {
  'use strict';
  const U = window.OS, O = window.OSAI, P = window.OSAI3, h = U.h;
  const S = U.S = { items: {}, log: [], ready: false, signed: false, who: '', name: '', pend: false, cloud: 'off', src: null };
  const raw = U.raw = (k, v) => { try { if (v === undefined) return localStorage.getItem('osai:' + k); if (v === null) localStorage.removeItem('osai:' + k); else localStorage.setItem('osai:' + k, v); return true; } catch (e) { return v === undefined ? null : false; } };
  const ls = U.ls = (k, d) => { try { const v = JSON.parse(raw(k)); return v == null ? d : v; } catch (e) { return d; } }; const put = U.put = (k, v) => raw(k, JSON.stringify(v));
  U.id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  U.live = f => { const l = O.live(S.items); return f ? l.filter(typeof f === 'function' ? f : x => x.kind === f) : l; };
  U.get = id => { const x = S.items[P.base(id || '')]; return x && !x.deleted ? x : null; };

  /* ---------- سجل الأعمال والأخطاء على هذا الجهاز ---------- */
  U.audit = (l, s) => { const a = ls('audit', []); a.push({ at: U.now(), l: String(l).slice(0, 160), s: s || 'أنت' }); put('audit', a.slice(-600)); };
  U.err = (w, m, f) => { const a = ls('errs', []), z = a[a.length - 1], t = String(m || '').slice(0, 240); if (z && z.w === w && z.m === t) { z.n = (z.n || 1) + 1; z.at = U.now(); } else a.push({ at: U.now(), w, m: t, f: f || '' }); put('errs', a.slice(-80)); };
  addEventListener('error', e => { if (e.message && !/ResizeObserver/.test(e.message)) U.err('خلل في الصفحة', e.message + ' ' + String(e.filename || '').split('/').pop() + ':' + e.lineno, 'اقفل التطبيق وافتحه. إذا تكرر انسخ التقرير وأرسله للمطوّر.'); });
  addEventListener('unhandledrejection', e => { const r = e.reason; U.err('عملية لم تكتمل', r && (r.code || r.message) || r, 'تحقق من الاتصال وأعد المحاولة.'); });

  /* ---------- التفضيلات: عنصر واحد يتزامن بين أجهزتك، مع قراءة إعدادات النسخ السابقة ---------- */
  const csv = s => s.split(',').filter(Boolean), OLD = { cur: ['cur'], hijri: ['hijri', Number], targets: ['htarget', JSON.parse], city: ['city', JSON.parse], newshide: ['newshide', csv], newsurl: ['newsurl'], jobtitles: ['jobtitles'], jobcc: ['jobcc', csv], alarms: ['alarms', JSON.parse], fajr: ['fajr', JSON.parse], auto: ['auto', JSON.parse], airoute: ['airoute', JSON.parse], aictx: ['aictx', JSON.parse], apps: ['apps', JSON.parse], del: ['del', JSON.parse] };
  U.pref = (k, d) => { const q = S.items.prefs; if (q && !q.deleted && q.data && q.data[k] !== undefined) return q.data[k]; const o = OLD[k]; if (o) { const v = raw(o[0]); if (v != null && v !== '') try { const r = o[1] ? o[1](v) : v; if (r != null) return r; } catch (e) {} } return d; };
  U.setPref = (k, v, quiet) => {
    if (!S.ready && !S.mirror) { U.toast('لم يكتمل التحميل بعد'); return false; }
    const cur = S.items.prefs, data = Object.assign({}, cur && !cur.deleted && cur.data || {}); if (v === undefined) delete data[k]; else data[k] = v;
    const after = Object.assign({}, cur || O.makeItem({ kind: 'pref', title: 'إعدادات', data: {} }, 'prefs', U.now()), { data, deleted: false, updated: U.now() });
    write([{ id: 'prefs', before: cur || null, after }]); if (!quiet) U.render(); return true;
  };

  /* ---------- الحفظ ---------- */
  let store = null;
  const fail = (label, e) => { U.err('حفظ: ' + label, e && (e.code || e.message), 'تحقق من الاتصال ومساحة الجهاز، ثم أعد المحاولة.'); U.toast('لم يُحفظ: ' + label + '. تحقق من الاتصال أو المساحة.'); };
  /* قبل اكتمال الاتصال: تعديلك يظهر فورًا ويُحفظ على الجهاز، ثم يُدمج مع نسخة السحابة عند وصولها */
  const queued = () => ls('queue', []).filter(e => e.uid === raw('uid')), merge = (its, e) => e.ch.map(c => { const cur = its[c.id]; if (!c.before) return cur ? null : { id: c.id, before: null, after: c.after }; if (!cur) return null; const a = Object.assign({}, cur); Object.keys(c.after).forEach(k => { if (JSON.stringify(c.after[k]) !== JSON.stringify(c.before[k])) a[k] = c.after[k]; }); Object.keys(c.before).forEach(k => { if (!(k in c.after)) delete a[k]; }); return { id: c.id, before: cur, after: a }; }).filter(Boolean);
  let base = null; const overlay = its => queued().reduce((r, e) => O.apply(r, merge(r, e)), its);
  const flush = () => { const q = queued(); if (!q.length) return; if (base) S.items = base; put('queue', ls('queue', []).filter(e => e.uid !== raw('uid'))); q.forEach(e => { const ch = merge(S.items, e); if (!ch.length) return; if (e.label) U.commit(e.label, ch, null, e.id || 1); else write(ch); }); U.render(); };
  function write(ch, label, id) { S.items = O.apply(S.items, ch); if (!S.ready) { put('queue', ls('queue', []).concat([{ uid: raw('uid'), label: label || '', id, ch }])); return; } store.write(ch).then(() => { if (S.signed) { put('sync', U.now()); } }).catch(e => fail(label || 'الإعدادات', e)); }
  U.commit = (label, ch, undoOf, quiet) => {
    if (!S.ready && !S.mirror) { U.toast('لم يكتمل التحميل بعد'); return false; }
    const id = typeof quiet === 'string' ? quiet : U.id(); if (undoOf) S.log = S.log.map(e => e.id === undoOf ? Object.assign({}, e, { undone: true }) : e);
    S.log = O.trimLog(S.log.concat([{ id, at: U.now(), label: label.slice(0, 160), changes: ch.length <= 20 ? ch : null }]), 30, 180000);
    if (!quiet) U.audit(label, S.src); write(ch, label, id); if (quiet) return true; U.render(); U.toast(label, ch.length <= 20 && !undoOf ? 'تراجع' : null, () => U.undo(id)); return true;
  };
  U.undo = id => {
    const e = S.log.find(x => x.id === id); if (!e || !e.changes || e.undone) return;
    const back = O.invert(S.items, e.changes); if (!back) { U.toast('لا يمكن التراجع: تغيّر العنصر بعد هذا الإجراء'); return; }
    U.commit('تراجعت عن: ' + e.label, back.map(c => ({ id: c.id, before: c.before, after: Object.assign({}, c.after, { updated: U.now() }) })), id);
  };
  U.change = (x, patch, label) => { const c = S.items[P.base(x.id)]; if (!c) { U.toast('العنصر لم يعد موجودًا'); return false; } const a = Object.assign({}, c, patch, { updated: U.now() }); Object.keys(a).forEach(k => { if (a[k] === undefined) delete a[k]; }); return U.commit(label, [{ id: c.id, before: c, after: a }]); };
  /* يجهّز عناصر جديدة: المجال والأولوية يُستنتجان من كلمات صريحة فقط */
  U.make = l => l.map(f => { f = Object.assign({}, f); delete f.amb; delete f.guess; delete f.miss; if (/^(task|goal|project)$/.test(f.kind)) { if (!f.domain) f.domain = O.guessDomain(f.title || ''); if (f.kind === 'task' && !f.priority) f.priority = O.guessPriority(f.title || ''); } const x = O.makeItem(f, U.id(), U.now()); if (f.status) x.status = f.status; return { id: x.id, before: null, after: x }; });
  U.add = (l, label) => { const ch = U.make(Array.isArray(l) ? l : [l]); return U.commit(label || U.addedText(ch.map(c => c.after)), ch) ? ch.map(c => c.after) : null; };
  U.addedText = l => l.length === 1 ? 'أُضيف إلى ' + U.place(l[0]) + ': ' + l[0].title + (l[0].date && l[0].kind !== 'hifz' ? ' · ' + U.day(l[0].date) : '') + (l[0].time ? ' ' + U.time(l[0].time) : '') + (l[0].amount ? ' · ' + U.money(l[0].amount) : '') : 'أُضيف ' + P.count(l.length, 'عنصر واحد', 'عنصران', 'عناصر') + ': ' + l.map(x => x.title).join('، ').slice(0, 90);
  U.del = x => U.change(x, { deleted: true }, 'حُذف: ' + x.title);
  /* تعديل من نموذج: يمر بنفس فحص الإضافة، ويحفظ ما لا يعرضه النموذج كما هو */
  U.edit = (x, vals, keys, label) => {
    const c = S.items[P.base(x.id)], made = O.makeItem(Object.assign({}, c, vals), c.id, c.created), a = Object.assign({}, c, made, { status: vals.status || c.status, deleted: false, updated: U.now() });
    keys.forEach(k => { if (!(k in made)) delete a[k]; }); if (c.kind === 'hifz' && !made.juz) { delete a.juz; delete a.n; }
    /* سعر جديد لخيار شراء: القديم يبقى في سجله */
    if (c.kind === 'cand' && c.price != null && a.price !== c.price) a.was = (c.was || []).concat([{ d: c.priceDate || P.loc(c.updated), p: c.price }]).slice(-12);
    return U.commit(label || 'عُدّل: ' + a.title, [{ id: c.id, before: c, after: a }]);
  };
  /* تحويل عنصر إلى نوع آخر بنفس المعرّف */
  U.turn = (x, f, label) => { try { const c = S.items[x.id], it = O.makeItem(Object.assign({}, c, { suggest: undefined, domain: c.domain || O.guessDomain(c.title) }, f), c.id, c.created); it.updated = U.now(); return U.commit(label, [{ id: c.id, before: c, after: it }]); } catch (e) { U.toast(e.message); return false; } };

  /* آخر نسخة معروضة من السحابة: للفتح السريع فقط */
  let mt = 0; U.mirror = () => { if (S.signed && S.ready && S.cloud === 'on' && Date.now() - mt > 4000) { mt = Date.now(); raw('mirror', JSON.stringify(S.items)); } };

  function localStore() {
    let d = {}; try { d = JSON.parse(raw('data') || '{}') || {}; } catch (e) { raw('data:damaged', raw('data')); d = {}; }
    S.items = d.items || {}; S.log = d.log || [];
    return { write: () => raw('data', JSON.stringify({ items: S.items, log: S.log })) ? Promise.resolve() : Promise.reject(new Error('storage')) };
  }
  U.useLocal = () => { store = localStore(); S.ready = true; S.cloud = 'local'; S.canSave = raw('probe', '1'); U.render(1); if (!S.canSave) U.toast('هذا المتصفح لا يسمح بالحفظ: ستضيع البيانات عند إغلاق الصفحة.'); };
  addEventListener('storage', e => { if (e.key === 'osai:data' && S.cloud === 'local') { store = localStore(); U.render(1); } });

  /* ---------- الحساب والمزامنة (Firebase) ---------- */
  let FB = null; U.auth = null;
  function adapter(uid) {
    const fs = FB.firestore(); try { fs.enablePersistence({ synchronizeTabs: true }).catch(() => {}); } catch (e) {}
    const base = 'users/' + uid + '/d', opt = { includeMetadataChanges: true };
    return { item: id => fs.doc(base + '/main/items/' + id), items: (n, e) => fs.collection(base + '/main/items').onSnapshot(opt, n, e), log: fs.doc(base + '/log'), onLog: (n, e) => fs.doc(base + '/log').onSnapshot(opt, n, e) };
  }
  function cloudStore(uid) {
    const db = adapter(uid), got = { i: false, l: false }, seen = { i: false, l: false }; let warm = false, pl = 0; const chain = {};
    const q = (k, fn) => chain[k] = (chain[k] || Promise.resolve()).catch(() => {}).then(fn);
    return new Promise((ok, no) => {
      const api = { write: ch => { const en = S.log.slice(), jobs = ch.map(c => q('i:' + c.id, () => c.after ? db.item(c.id).set(c.after) : db.item(c.id).delete())); pl++; jobs.push(q('log', () => db.log.set({ entries: en })).then(() => { pl--; }, e => { pl--; throw e; })); return Promise.all(jobs); } };
      const tm = setTimeout(() => { S.cloud = 'slow'; U.render(); }, 10000);
      const done = () => { const off = seen.i && seen.l && warm; /* نسخة هذا الجهاز جاهزة: لا ننتظر الشبكة */ if (((got.i && got.l) || off) && !S.ready) { clearTimeout(tm); ok(api); } if (got.i) S.cloud = 'on'; U.render(); };
      const bad = () => { clearTimeout(tm); S.cloud = 'error'; U.render(); no(new Error('db')); };
      db.items(s => { const n = {}; s.docs.forEach(d => { n[d.id] = d.data(); }); base = n; S.items = S.ready ? n : overlay(n); if (S.ready) kicked(); seen.i = true; if (s.docs.length) warm = true; if (!s.metadata.fromCache) got.i = true; S.pend = !!s.metadata.hasPendingWrites; done(); }, bad);
      db.onLog(s => { if (!pl) S.log = s.exists ? (s.data().entries || []).slice() : []; seen.l = true; if (s.exists) warm = true; if (!s.metadata.fromCache) got.l = true; done(); }, bad);
    });
  }
  function migrate(uid) {
    if (raw('migrated:' + uid)) return; let d = {}, add = []; try { d = JSON.parse(raw('data') || '{}') || {}; add = O.parseBackup(JSON.stringify({ app: 'OSAI', version: 1, items: Object.values(d.items || {}) }), S.items); } catch (e) {}
    raw('migrated:' + uid, '1'); if (add.length) U.commit('نُقل ' + add.length + ' عنصر من هذا الجهاز إلى حسابك', add.map(x => ({ id: x.id, before: null, after: x })));
  }
  const AE = { 'auth/invalid-credential': 'البريد أو كلمة المرور غير صحيحة.', 'auth/wrong-password': 'البريد أو كلمة المرور غير صحيحة.', 'auth/user-not-found': 'البريد أو كلمة المرور غير صحيحة.', 'auth/email-already-in-use': 'هذا البريد مسجّل. اضغط دخول.', 'auth/weak-password': 'كلمة المرور قصيرة: 6 أحرف على الأقل.', 'auth/invalid-email': 'البريد غير صحيح.', 'auth/missing-password': 'اكتب كلمة المرور.', 'auth/operation-not-allowed': 'هذه الطريقة غير مفعّلة بعد في Firebase.', 'auth/unauthorized-domain': 'هذا الموقع غير مضاف في Firebase.', 'auth/network-request-failed': 'لا يوجد اتصال.', 'auth/too-many-requests': 'محاولات كثيرة. انتظر قليلًا.' };
  const af = e => { const c = e && e.code; if (c === 'auth/popup-closed-by-user' || c === 'auth/cancelled-popup-request') return; U.toast(AE[c] || 'تعذّر تسجيل الدخول' + (c ? ' (' + c + ')' : '')); };
  U.google = scopes => { const p = new FB.auth.GoogleAuthProvider(); (scopes || []).forEach(s => p.addScope(s)); return p; };
  U.signIn = () => { if (!U.auth) { U.toast('تسجيل الدخول يحتاج إنترنت'); return; } const p = U.google(); U.auth.signInWithPopup(p).catch(e => { if (e && (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment')) U.auth.signInWithRedirect(p).catch(af); else af(e); }); };
  U.mailIn = (em, pw, up) => { if (!U.auth) { U.toast('تسجيل الدخول يحتاج إنترنت'); return; } (up ? U.auth.createUserWithEmailAndPassword(em.trim(), pw) : U.auth.signInWithEmailAndPassword(em.trim(), pw)).catch(af); };
  U.signOut = () => { raw('mirror', null); return U.auth && U.auth.signOut().catch(af); };

  /* أجهزتك: اسم الجهاز وآخر فتح، وطلب خروج يُنفَّذ عند فتح التطبيق هناك */
  const dev = () => { let d = raw('dev'); if (!d) { d = U.id(); raw('dev', d); } return d; }; U.devId = dev;
  const devName = () => { const a = navigator.userAgent; return /iPhone/.test(a) ? 'iPhone' : /iPad/.test(a) ? 'iPad' : /Android/.test(a) ? 'Android' : /Windows/.test(a) ? 'Windows' : /Mac/.test(a) ? 'Mac' : 'جهاز'; };
  function device() {
    const l = Object.assign({}, U.pref('devices', {})), me = dev(), d = l[me];
    if (d && d.kick) { delete l[me]; U.setPref('devices', l, 1); U.audit('خرج هذا الجهاز بطلب من جهاز آخر'); setTimeout(() => U.wipe(true), 900); return; }
    if (!d || Date.now() - Date.parse(d.at) > 6 * 36e5) { l[me] = { n: devName(), at: U.now() }; Object.keys(l).forEach(k => { if (Date.now() - Date.parse(l[k].at) > 120 * 864e5) delete l[k]; }); U.setPref('devices', l, 1); }
  }
  const kicked = () => { const d = (U.pref('devices', {}) || {})[dev()]; if (d && d.kick && !S.out) { S.out = 1; device(); } };
  U.wipe = async out => {
    if (out && U.auth) try { await U.auth.signOut(); } catch (e) {}
    try { Object.keys(localStorage).filter(k => k.startsWith('osai:')).forEach(k => localStorage.removeItem(k)); sessionStorage.clear(); } catch (e) {}
    try { if (U.fclose) await U.fclose(); const l = indexedDB.databases ? await indexedDB.databases() : [{ name: 'osai-files' }]; await Promise.all(l.map(d => new Promise(ok => { const r = indexedDB.deleteDatabase(d.name); r.onsuccess = r.onerror = r.onblocked = ok; }))); } catch (e) {}
    location.reload();
  };
  function startCloud() {
    let first = true; U.auth = FB.auth();
    U.auth.getRedirectResult().then(r => { let w = null; try { w = sessionStorage.getItem('osai:gmwant'); sessionStorage.removeItem('osai:gmwant'); } catch (e) {} if (w && U.gmToken && U.gmToken(r)) U.go('mail'); }).catch(() => {});
    U.auth.onAuthStateChanged(u => {
      if (!first) { location.reload(); return; } first = false; S.signed = !!u; S.who = u ? u.email || u.displayName || '' : ''; if (u && u.displayName) S.name = String(u.displayName).split(' ')[0];
      if (!u) { raw('acct', '0'); raw('mirror', null); if (!S.ready) U.useLocal(); else U.render(); return; }
      raw('acct', '1'); raw('uid', u.uid); S.ready = false; S.cloud = 'wait'; cloudStore(u.uid).then(s => { store = s; S.ready = true; flush(); U.render(1); migrate(u.uid); device(); }).catch(() => {});
    });
  }
  U.boot = () => {
    const CFG = window.OSAI_FIREBASE, bad = () => { if (raw('acct') === '1') { S.cloud = 'error'; U.render(); } else if (!S.ready) U.useLocal(); };
    /* غير مسجّل: بياناتك تظهر فورًا والمكتبة تُحمَّل في الخلفية. مسجّل: تظهر آخر نسخة معروضة حتى تصل السحابة، والحفظ ينتظرها */
    if (raw('acct') !== '1') U.useLocal(); else { S.cloud = 'wait'; const m = ls('mirror', null); if (m) { S.items = m; S.mirror = true; } U.render(1); }
    if (!CFG) { bad(); return; }
    const libs = ['app', 'auth', 'firestore']; let left = 3, failed = false;
    libs.forEach(n => { const s = document.createElement('script'); s.src = 'https://www.gstatic.com/firebasejs/10.14.1/firebase-' + n + '-compat.js'; s.async = false; s.onload = () => { if (failed || --left) return; FB = window.firebase; if (!FB) { bad(); return; } try { FB.initializeApp(CFG); startCloud(); } catch (e) { U.err('المزامنة', e.message, 'أعد فتح التطبيق.'); bad(); } }; s.onerror = () => { if (!failed) { failed = true; bad(); } }; document.head.append(s); });
  };

  /* ---------- نسخة احتياطية ---------- */
  U.backup = () => JSON.stringify({ app: 'OSAI', version: 1, exported: U.now(), items: Object.values(S.items) }, null, 1);
  U.restore = t => { const add = O.parseBackup(t, S.items); if (!add.length) { U.toast('لا يوجد جديد في هذه النسخة'); return 0; } U.commit('استيراد ' + add.length + ' عنصر', add.map(x => ({ id: x.id, before: null, after: x }))); return add.length; };
  /* نسخة مشفّرة بكلمة سر: AES-GCM ومفتاح مشتق منها، ولا تُحفظ الكلمة في أي مكان */
  const b64 = U.b64 = b => { let s = ''; new Uint8Array(b).forEach(c => { s += String.fromCharCode(c); }); return btoa(s); }, unb = U.unb = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const key = async (pw, salt, use) => crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 250000 }, await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, [use]);
  U.seal = async (text, pw) => { const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), d = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await key(pw, salt, 'encrypt'), new TextEncoder().encode(text)); return JSON.stringify({ app: 'OSAI-SEALED', v: 1, salt: b64(salt), iv: b64(iv), data: b64(d) }); };
  U.unseal = async (text, pw) => { const j = JSON.parse(text); try { return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb(j.iv) }, await key(pw, unb(j.salt), 'decrypt'), unb(j.data))); } catch (e) { throw new Error('كلمة السر غير صحيحة'); } };
})();
