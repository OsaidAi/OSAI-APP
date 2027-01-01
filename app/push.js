/* OSAI push: إشعارات والتطبيق مقفل عبر Cloudflare الخاص بالمستخدم. يُرسل عنوان التذكير ووقته فقط، وبعد تفعيله بيده. */
(function () {
  'use strict';
  const U = window.OS, O = window.OSAI, X = window.OSAI2, P = window.OSAI3, S = U.S, T = () => U.today(), DAYS = 14, DUA = window.OSAI_DUAS || [];

  /* ---------- الإلهام: ما أضفته أنت، ومعه الأدعية الخمسون ---------- */
  U.inspire = d => {
    const own = U.live('insp').sort((a, b) => (a.ord || 0) - (b.ord || 0) || (a.created < b.created ? -1 : 1)), dua = i => ({ t: DUA[i][0], by: DUA[i][2], d: i }), mine = x => ({ t: x.title, by: x.by, x });
    const pin = own.find(x => x.pinned), pd = U.pref('duapin'); if (pin) return mine(pin); if (pd != null && DUA[pd]) return dua(pd);
    const l = own.map(mine).concat(U.pref('duas', true) ? DUA.map((q, i) => dua(i)) : []); return l.length ? l[Math.floor(Date.parse(d + 'T00:00:00Z') / 864e5) % l.length] : null;
  };

  /* ---------- جدول التذكيرات القادمة ---------- */
  const SCR = { event: 'cal', task: 'tasks', bill: 'money', follow: 'follow', wird: 'worship' };
  U.pushList = now => {
    if (U.pref('mute')) return []; const to = now + DAYS * 864e5, hide = U.pref('pushhide'), out = [], put = (at, t, b, g, v) => { if (at > now && at <= to) out.push([at, t, b, g, v]); };
    P.reminders(S.items, now, to, { event: U.pref('alarms', [1440, 60]) }).forEach(r => put(r.at, hide ? 'تذكير من OSAI' : r.x.title.slice(0, 110), hide ? 'افتح التطبيق لتشوفه' : P.remWhen(r.m, r.t) + (r.t ? ' · ' + U.time(r.t) : ''), r.key, SCR[r.x.kind] || 'day'));
    const pr = U.pref('pushpray', []), da = U.pref('duaat', ''), w = U.where(), t0 = T(), at = (d, hm, off) => off == null ? new Date(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8), +hm.slice(0, 2), +hm.slice(3)).getTime() : Date.parse(d + 'T' + hm + ':00Z') - off * 36e5;
    for (let i = 0; i <= DAYS; i++) { const d = O.addDays(t0, i); if (pr.length) { const t = U.times(d), off = X.tzOffset(w.tz, d); P.PRAY.forEach(p => { if (pr.includes(p[0]) && t[p[2]]) put(at(d, t[p[2]], off), 'حان وقت ' + p[1], U.time(t[p[2]]) + ' · ' + w.name, 'pray|' + d + p[0], 'worship'); }); } if (da) { const q = U.inspire(d); if (q) put(at(d, da), q.d != null ? 'دعاء اليوم' : 'إلهام اليوم', q.t.length > 380 ? q.t.slice(0, 380).replace(/\s\S*$/, '') + '…' : q.t, 'insp|' + d, 'insp'); } }
    return out.sort((a, b) => a[0] - b[0]).slice(0, 200);
  };

  /* ---------- الاتصال بالخادم ---------- */
  const url = () => { const u = U.newsUrl(); return u ? u + '/?push=1' : ''; };
  const MSG = { kv: 'ناقص ربط التخزين (KV) في Cloudflare', owner: 'هذا الخادم مسجّل بحساب ثاني. سجّل دخولك بنفس حسابك ثم أعد المحاولة', devices: 'وصلت الحد: 8 أجهزة', origin: 'الخادم يقبل الطلبات من رابط OSAI فقط', old: 'كود Cloudflare قديم ويحتاج تحديث', net: 'ما قدرت أوصل للخادم. تأكد من الإنترنت' };
  const why = e => MSG[e] || 'رد الخادم بخطأ (' + e + ')';
  async function api(body, keep) {
    let r; try { r = await fetch(url(), body ? { method: 'POST', body: JSON.stringify(body), keepalive: !!keep } : { cache: 'no-store' }); } catch (e) { throw new Error('net'); }
    let j = null; try { j = await r.json(); } catch (e) {} if (!j) throw new Error('old'); if (!r.ok) throw new Error(j.error || String(j.status || r.status)); return j;
  }
  const key = () => { let k = U.pref('pushk'); if (!k) { k = Array.from(crypto.getRandomValues(new Uint8Array(24)), b => b.toString(16).padStart(2, '0')).join(''); U.setPref('pushk', k, 1); } return k; };
  const ios = () => /iPad|iPhone|iPod/.test(navigator.userAgent), home = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  U.pushOn = () => !!U.ls('push', null);
  U.pushCan = () => ios() && !home() ? 'home' : !('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window) ? 'no' : Notification.permission === 'denied' ? 'denied' : !url() ? 'url' : '';
  const bytes = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), same = (a, b) => { if (!a) return false; const x = new Uint8Array(a); return x.length === b.length && x.every((v, i) => v === b[i]); };
  const limit = (p, ms, e) => Promise.race([p, new Promise((ok, no) => setTimeout(() => no(new Error(e)), ms))]);
  async function subscribe(pub) {
    const reg = await limit(navigator.serviceWorker.ready, 8000, 'sw'), k = bytes(pub);
    /* العامل القديم لا يعرف استقبال الإشعارات */
    if (reg.waiting) { await new Promise(ok => { navigator.serviceWorker.addEventListener('controllerchange', ok, { once: true }); setTimeout(ok, 4000); reg.waiting.postMessage('skip'); }); }
    let s = await reg.pushManager.getSubscription(); const ok = s && s.options && s.options.applicationServerKey; if (s && (ok ? !same(ok, k) : (U.ls('push', {}) || {}).pub !== pub)) { await s.unsubscribe(); s = null; }
    return s || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: k });
  }

  let seenItems = null, seenDay = '', busy = false, again = false, tm = 0;
  async function sync(sub, keep, hi) {
    const st = U.ls('push', {}) || {}, f = U.ls('focus', null), list = U.pushList(Date.now()), body = { op: 'sync', dev: U.devId(), k: key(), sub: sub.toJSON(), shared: !!S.signed, quiet: f && f.until > Date.now() ? f.until : 0, list }; if (hi) body.hi = 1;
    const sg = JSON.stringify([body.sub.endpoint, body.shared, body.quiet, list]), h = sg.length + ':' + Array.from(sg).reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7);
    if (!hi && st.h === h && Date.now() - st.at < 6 * 36e5) return; const r = await api(body, keep && JSON.stringify(body).length < 25000);
    if (hi && r.hi >= 300) throw new Error(String(r.hi));
    /* تغيّر مفتاح الخادم (أُعيد إعداده): اشتراك جديد بالمفتاح الجديد */
    if (r.key && st.pub && r.key !== st.pub && hi !== 2) { const s = await subscribe(r.key); U.put('push', { pub: r.key }); return sync(s, keep, hi ? 2 : 0); }
    U.put('push', { h, at: Date.now(), n: list.length, pub: r.key || st.pub, err: '' });
  }
  /* يُحدّث الجدول بعد أي تغيير. يعمل فقط إذا فعّلته */
  U.pushSync = async keep => {
    if (!U.pushOn() || !S.ready || S.cloud === 'error' || !url() || navigator.onLine === false) return; if (busy) { again = true; return; } const it = S.items, d = T(); if (it === seenItems && d === seenDay) return; busy = true;
    try { const reg = await navigator.serviceWorker.ready, st = U.ls('push', {}); let s = await reg.pushManager.getSubscription(); if (!s) { if (Notification.permission !== 'granted') { U.put('push', null); return; } s = await subscribe((await api()).key); } await sync(s, keep); seenItems = it; seenDay = d; }
    catch (e) { const st = U.ls('push', {}); if (st && st.err !== e.message) { U.put('push', Object.assign({}, st, { err: e.message })); if (e.message !== 'net') U.err('إرسال التذكيرات لخادم الإشعارات', e.message, why(e.message)); } }
    finally { busy = false; if (again) { again = false; later(); } }
  };
  const later = () => { clearTimeout(tm); tm = setTimeout(() => U.pushSync(), 4000); };

  U.pushStart = async () => {
    const c = U.pushCan(); if (c) return c;
    /* الإذن لازم يُطلب مباشرة من الضغطة */
    const p = await Notification.requestPermission(); if (p !== 'granted') return p === 'denied' ? 'denied' : 'ask';
    try { const info = await api(); if (!info.key) throw new Error('old'); const s = await subscribe(info.key); U.put('push', { pub: info.key }); await sync(s, 0, 1); seenItems = null; U.audit('فُعّلت الإشعارات والتطبيق مقفل'); return 'ok'; }
    catch (e) { U.put('push', null); U.err('تفعيل الإشعارات', e.message, why(e.message)); return 'x:' + why(e.message); }
  };
  U.pushTest = async () => { try { await api({ op: 'test', dev: U.devId(), k: key() }); U.toast('أرسلته. يوصلك خلال ثواني'); } catch (e) { U.toast(e.message === 'device' ? 'جهازك غير مسجّل. أوقف الإشعارات وفعّلها من جديد' : why(e.message)); } };
  U.pushOff = async () => { if (!U.pushOn()) return; const k = key(); U.put('push', null); try { await limit(Promise.all([api({ op: 'off', dev: U.devId(), k }, 1).catch(() => {}), navigator.serviceWorker.ready.then(r => r.pushManager.getSubscription()).then(s => s && s.unsubscribe())]), 2500, 'net'); } catch (e) {} };
  U.pushInfo = () => api();
  U.pushWhy = why;
  /* الخروج أو مسح الجهاز يوقف إشعاراته */
  ['signOut', 'wipe'].forEach(n => { const f = U[n]; if (f) U[n] = async (...a) => { await U.pushOff(); return f(...a); }; });
  U.pushBoot = () => { const r0 = U.render; U.render = f => { const r = r0(f); if (U.pushOn() && S.items !== seenItems) later(); return r; }; document.addEventListener('visibilitychange', () => { if (document.hidden) { clearTimeout(tm); U.pushSync(1); } }); if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', e => { if (e.data && e.data.go && U.V[e.data.go]) U.go(e.data.go); }); };
})();
