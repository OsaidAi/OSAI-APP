/* Firestore يرفض undefined والمصفوفة داخل مصفوفة: نتأكد أن كل ما يُحفظ خالٍ منهما */
const L = require('./lib.js'), assert = require('node:assert/strict');
(async () => {
  const s = await L.open({}), { p, errs } = s;
  const bad = await p.evaluate(async () => {
    const out = [], chk = (v, path, inArr) => { if (v === undefined) out.push(path + ' undefined'); else if (Array.isArray(v)) { if (inArr) out.push(path + ' مصفوفة داخل مصفوفة'); v.forEach((x, i) => chk(x, path + '[' + i + ']', true)); } else if (v && typeof v === 'object') { if (Object.getPrototypeOf(v) !== Object.prototype) out.push(path + ' كائن خاص'); Object.keys(v).forEach(k => chk(v[k], path + '.' + k, false)); } else if (typeof v === 'number' && !isFinite(v)) out.push(path + ' رقم غير صالح'); };
    const c0 = OSAI.apply; OSAI.apply = (items, ch) => { ch.forEach(c => { if (c.before) chk(c.before, 'before:' + c.before.kind); if (c.after) chk(c.after, c.after.kind); }); return c0(items, ch); };
    const U = OS, T = U.today(), live = k => U.live(k), one = k => live(k)[0];
    ['بكرة أشتري أغراض البيت وأنظف الغرفة', 'صرفت 50 قهوة و30 بنزين', 'موعد دكتور الخميس الساعة 5 العصر', 'كل سبت أنظف الغرفة', 'أكلت كشري', 'أكلت رز 500 سعرة', 'صليت الفجر والظهر', 'صليت العصر', 'سلفت أحمد 500', 'استلفت من محمد 300', 'هدفي أقرأ 12 كتاب', 'هدفي أمشي كل يوم', 'حفظت جزء عم', 'راجعت سورة الملك', 'وزني 78', 'شربت كوب ماء', 'أخذت فيتامين د', 'قدمت على وظيفة مهندس في شركة أ ب', 'ناقصنا خبز وبيض', 'عيد ميلاد أحمد 15 مارس', 'بانتظار رد من شركة ج', 'تذكر أني أفضل الشاي', 'فكرة جديدة', 'الغسالة خربانة', 'مشروع مكتبة', 'كلام عام'].forEach(t => U.capture(t));
    Object.values(U.S.items).filter(x => !x.deleted && U.F[x.kind]).forEach(x => { try { U.edit(x, { title: x.title + '.' }, U.F[x.kind].map(f => f.k)); } catch (e) { out.push(x.kind + ' ' + e.message); } });
    live('task').forEach(x => { U.finish(x); }); live('task').slice(0, 3).forEach(x => U.finish(x)); ['secs', 'homeoff', 'topics', 'newsno', 'doms', 'targets', 'devices', 'alarms', 'rules', 'auto', 'aictx'].forEach(k => U.setPref(k, U.pref(k, {}), 1)); U.undo(U.S.log[U.S.log.length - 1].id); ['task', 'event', 'need', 'goal', 'project', 'inbox', 'learn', 'mem', 'follow'].forEach(k => { const x = one('inbox') || one('task'); if (x) U.turn(x, { kind: k, date: T, verified: T }, 'تحويل'); });
    for (const v of ['day', 'tasks', 'worship', 'home', 'routine', 'goals', 'learn', 'money']) { for (const tb of ({ worship: ['salah', 'quran', 'dhikr'], money: ['tx', 'bills'] })[v] || ['']) { if (tb) U.M[v] = { tab: tb }; U.go(v); for (const b of [...document.querySelectorAll('#view .chk')].slice(0, 6)) { b.click(); await new Promise(r => setTimeout(r, 210)); } } }
    chk(U.S.log, 'log'); return [...new Set(out)];
  }); assert.deepEqual(bad, []); assert.deepEqual(errs, []); console.log('clean ok'); await s.b.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
