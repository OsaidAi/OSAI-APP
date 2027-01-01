/* رتّب: الحسابات. منطق خالص بلا واجهة ولا تخزين. لا يفترض أي رقم أو تاريخ لم يدخله المستخدم. */
(function (root) {
  'use strict';
  var L = {}, DAY = 864e5;
  L.DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  L.STATUS = { active: 'فعّال', paused: 'موقوف مؤقتًا', cancelled: 'ملغى' };
  L.LISTS = ['classes', 'incomes', 'fixed', 'planned', 'subs', 'tasks', 'food'];
  L.empty = function () { return { v: 1, set: { name: '', cur: '', foodLimit: null, weekStart: 6, ready: false }, classes: [], incomes: [], fixed: [], planned: [], subs: [], tasks: [], food: [] }; };

  /* ---------- أرقام وتواريخ ---------- */
  L.digits = function (s) { return String(s == null ? '' : s).replace(/[٠-٩]/g, function (c) { return c.charCodeAt(0) - 1632; }).replace(/[۰-۹]/g, function (c) { return c.charCodeAt(0) - 1776; }); };
  L.num = function (s) {
    if (typeof s === 'number') return isFinite(s) ? s : null;
    var t = L.digits(s).replace(/٫/g, '.').replace(/[٬\s]/g, '').trim();
    if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(t)) t = t.replace(/,/g, ''); else t = t.replace(/^(\d+),(\d{1,2})$/, '$1.$2');
    return /^\d+(\.\d+)?$/.test(t) ? Math.round(parseFloat(t) * 100) / 100 : null;
  };
  L.iso = function (d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  var utc = function (s) { return Date.parse(s + 'T00:00:00Z'); }, back = function (t) { return new Date(t).toISOString().slice(0, 10); };
  L.isDate = function (s) { return /^\d{4}-\d\d-\d\d$/.test(s || '') && !isNaN(utc(s)) && back(utc(s)) === s; };
  L.add = function (s, n) { return back(utc(s) + n * DAY); };
  L.diff = function (a, b) { return Math.round((utc(b) - utc(a)) / DAY); };
  L.dow = function (s) { return new Date(utc(s)).getUTCDay(); };
  L.onDay = function (y, m, day) { var t = new Date(Date.UTC(y, m, 1)), last = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate(); return back(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), Math.min(day, last))); };
  var sum = function (l, f) { return l.reduce(function (s, x) { return s + Math.round(f(x) * 100); }, 0) / 100; };
  L.nextDay = function (day, today) { var y = +today.slice(0, 4), m = +today.slice(5, 7) - 1, a = L.onDay(y, m, day); return a >= today ? a : L.onDay(y, m + 1, day); };
  /* موعد التجديد القادم: يتقدّم وحده من التاريخ الذي أدخله المستخدم، ويحافظ على يوم الشهر الأصلي */
  L.nextRenew = function (s, today) {
    if (s.renew >= today) return s.renew;
    var y = +s.renew.slice(0, 4), m = +s.renew.slice(5, 7) - 1, d = +s.renew.slice(8), step = s.cycle === 'yearly' ? 12 : 1, n = 1, r;
    do { r = L.onDay(y, m + step * n++, d); } while (r < today && n < 5000);
    return r;
  };

  /* ---------- التحقق: كل إدخال واستيراد يمر من هنا ---------- */
  var E = function (m) { throw new Error(m); };
  var txt = function (v, n, msg) { var t = String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, n); if (!t && msg) E(msg); return t; };
  var amt = function (v, msg) { var n = L.num(v); if (n === null || n <= 0) E(msg || 'اكتب المبلغ رقمًا أكبر من صفر'); if (n > 1e9) E('المبلغ كبير جدًا'); return n; };
  var dt = function (v, msg) { if (!L.isDate(v)) E(msg || 'اختر التاريخ'); return v; };
  var time = function (v, msg) { if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(v || '')) E(msg); return v; };
  var mday = function (v, opt) { var t = L.digits(v).trim(); if (!t && opt) return null; var n = /^\d+$/.test(t) ? +t : 0; if (n < 1 || n > 31) E('اكتب يوم الشهر من 1 إلى 31'); return n; };
  L.make = {
    classes: function (f) { var d = +f.day; txt(f.subject, 80, 'اكتب اسم المادة أو الموعد'); if (f.day === '' || f.day == null || !(d >= 0 && d <= 6)) E('اختر اليوم'); var r = { subject: txt(f.subject, 80, 'اكتب اسم المادة أو الموعد'), day: d, start: time(f.start, 'حدد وقت البداية'), end: time(f.end, 'حدد وقت النهاية'), building: txt(f.building, 60), room: txt(f.room, 40) }; if (r.end <= r.start) E('وقت النهاية لازم يكون بعد البداية'); return r; },
    incomes: function (f) { var once = f.repeat === 'once'; return { name: txt(f.name, 80, 'اكتب مصدر الدخل'), amount: amt(f.amount), repeat: once ? 'once' : 'monthly', day: once ? null : mday(f.day), date: once ? dt(f.date, 'اختر تاريخ الاستلام') : null }; },
    fixed: function (f) { return { name: txt(f.name, 80, 'اكتب اسم المصروف'), amount: amt(f.amount), day: mday(f.day, true) }; },
    planned: function (f) { return { name: txt(f.name, 80, 'اكتب اسم التكلفة'), amount: amt(f.amount), date: dt(f.date), done: f.done === true }; },
    subs: function (f) { return { name: txt(f.name, 80, 'اكتب اسم الاشتراك'), price: amt(f.price, 'اكتب السعر رقمًا أكبر من صفر'), cycle: f.cycle === 'yearly' ? 'yearly' : 'monthly', renew: dt(f.renew, 'اختر تاريخ التجديد'), status: L.STATUS[f.status] ? f.status : 'active' }; },
    tasks: function (f) { return { title: txt(f.title, 200, 'اكتب المهمة'), due: f.due ? dt(f.due) : null, done: f.done === true, doneAt: f.done === true && L.isDate(f.doneAt) ? f.doneAt : null }; },
    food: function (f) { return { amount: amt(f.amount), note: txt(f.note, 80), date: dt(f.date) }; }
  };
  L.settings = function (f) { var w = +f.weekStart, lim = f.foodLimit === '' || f.foodLimit == null ? null : amt(f.foodLimit, 'اكتب حد الأكل رقمًا أكبر من صفر'); return { name: txt(f.name, 40), cur: txt(f.cur, 12), foodLimit: lim, weekStart: [0, 1, 6].indexOf(w) !== -1 ? w : 6, ready: f.ready === true }; };
  /* يقرأ نسخة احتياطية: إما كاملة سليمة أو رسالة واضحة، بلا تجاهل صامت */
  L.parse = function (text) {
    var o; try { o = typeof text === 'string' ? JSON.parse(text) : text; } catch (e) { E('الملف ليس نسخة احتياطية صالحة'); }
    if (!o || o.v !== 1 || !o.set || !L.LISTS.every(function (k) { return Array.isArray(o[k]); })) E('الملف ليس نسخة احتياطية من رتّب');
    var d = L.empty(), seen = {}; d.set = L.settings(o.set);
    L.LISTS.forEach(function (k) { d[k] = o[k].map(function (x, i) { var r; try { r = L.make[k](x || {}); } catch (e) { E('سطر غير صالح في النسخة (' + k + ' ' + (i + 1) + '): ' + e.message); } r.id = txt(x.id, 60) || k + i; if (seen[r.id]) r.id += '-' + i; seen[r.id] = 1; return r; }); });
    return d;
  };

  /* ---------- الجدول ---------- */
  L.classes = function (d, day) { return d.classes.filter(function (c) { return day == null || c.day === day; }).sort(function (a, b) { return a.day - b.day || (a.start < b.start ? -1 : a.start > b.start ? 1 : 0); }); };
  var key = function (s) { return String(s).trim().toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/\s+/g, ' '); };
  /* المبنى المختلف: يقارن كل مادة بنفسها على مدار الأسبوع. يرجع { id: نص التحذير } */
  L.warnings = function (d) {
    var by = {}, out = {};
    d.classes.forEach(function (c) { if (c.building) (by[key(c.subject)] = by[key(c.subject)] || []).push(c); });
    Object.keys(by).forEach(function (k) {
      var n = {}, name = {}; by[k].forEach(function (c) { var b = key(c.building); n[b] = (n[b] || 0) + 1; name[b] = name[b] || c.building; });
      var bs = Object.keys(n); if (bs.length < 2) return;
      var max = Math.max.apply(null, bs.map(function (b) { return n[b]; })), top = bs.filter(function (b) { return n[b] === max; });
      by[k].forEach(function (c) {
        if (top.length === 1) { if (key(c.building) !== top[0]) out[c.id] = 'انتبه: هذا اليوم في مبنى ' + c.building + '، والمعتاد ' + name[top[0]]; }
        else out[c.id] = 'انتبه: المبنى يتغير. ' + by[k].filter(function (o) { return o.id !== c.id && key(o.building) !== key(c.building); }).map(function (o) { return L.DAYS[o.day] + ' في ' + o.building; }).join('، ');
      });
    });
    return out;
  };
  L.clashes = function (d) { var o = {}; d.classes.forEach(function (a) { d.classes.forEach(function (b) { if (a.id !== b.id && a.day === b.day && a.start < b.end && b.start < a.end) o[a.id] = b.subject; }); }); return o; };

  /* ---------- الأكل ---------- */
  L.weekFrom = function (today, ws) { return L.add(today, -((L.dow(today) - ws + 7) % 7)); };
  L.foodSum = function (d, a, b) { return sum(d.food.filter(function (f) { return f.date >= a && f.date <= b; }), function (f) { return f.amount; }); };
  L.food = function (d, today) {
    var w = L.weekFrom(today, d.set.weekStart), m = today.slice(0, 7), days = [0, 1, 2, 3, 4, 5, 6].map(function (i) { var x = L.add(w, i); return { date: x, total: L.foodSum(d, x, x) }; });
    var t = L.foodSum(d, today, today), lim = d.set.foodLimit;
    return { today: t, limit: lim, left: lim == null ? null : Math.round((lim - t) * 100) / 100, week: sum(days, function (x) { return x.total; }), days: days, month: L.foodSum(d, m + '-01', m + '-31') };
  };
  L.foodWeeks = function (d, ym, ws) { var a = ym + '-01', end = L.onDay(+ym.slice(0, 4), +ym.slice(5) - 1, 31), out = []; while (a <= end) { var b = L.add(L.weekFrom(a, ws), 6); if (b > end) b = end; out.push({ from: a, to: b, total: L.foodSum(d, a, b) }); a = L.add(b, 1); } return out; };

  /* ---------- المال ---------- */
  L.subsIn = function (d, ym) { return d.subs.filter(function (s) { return s.status === 'active' && (s.cycle === 'monthly' || s.renew.slice(5, 7) === ym.slice(5)); }); };
  L.month = function (d, ym) {
    var inM = function (x) { return x.slice(0, 7) === ym; };
    var r = { income: sum(d.incomes.filter(function (i) { return i.repeat === 'monthly' || inM(i.date); }), function (i) { return i.amount; }), fixed: sum(d.fixed, function (f) { return f.amount; }), subs: sum(L.subsIn(d, ym), function (s) { return s.price; }), planned: sum(d.planned.filter(function (p) { return inM(p.date); }), function (p) { return p.amount; }), food: L.foodSum(d, ym + '-01', ym + '-31') };
    r.out = Math.round((r.fixed + r.subs + r.planned + r.food) * 100) / 100; r.left = Math.round((r.income - r.out) * 100) / 100; return r;
  };
  L.nextIncome = function (d, today) {
    var l = d.incomes.map(function (i) { return { date: i.repeat === 'once' ? i.date : L.nextDay(i.day, today), i: i }; }).filter(function (x) { return x.date >= today; }).sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
    if (!l.length) return null; var s = l.filter(function (x) { return x.date === l[0].date; });
    return { date: l[0].date, days: L.diff(today, l[0].date), amount: sum(s, function (x) { return x.i.amount; }), name: s.map(function (x) { return x.i.name; }).join(' + ') };
  };
  L.subMonthly = function (d) { return sum(d.subs.filter(function (s) { return s.status === 'active'; }), function (s) { return s.cycle === 'yearly' ? s.price / 12 : s.price; }); };

  /* ---------- المهام والقادم ---------- */
  L.tasks = function (d) { return d.tasks.filter(function (t) { return !t.done; }).sort(function (a, b) { return (a.due || '9') < (b.due || '9') ? -1 : (a.due || '9') > (b.due || '9') ? 1 : 0; }); };
  L.upcoming = function (d, today, n) {
    var end = L.add(today, n), o = [], put = function (date, list, x, title, amount) { if (date <= end) o.push({ date: date, list: list, x: x, title: title, amount: amount || null, late: date < today }); };
    L.tasks(d).forEach(function (t) { if (t.due) put(t.due, 'tasks', t, t.title); });
    d.subs.forEach(function (s) { if (s.status === 'active') put(L.nextRenew(s, today), 'subs', s, 'تجديد ' + s.name, s.price); });
    d.planned.forEach(function (p) { if (!p.done) put(p.date, 'planned', p, p.name, p.amount); });
    d.fixed.forEach(function (f) { if (f.day) put(L.nextDay(f.day, today), 'fixed', f, f.name, f.amount); });
    return o.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = L; else root.RL = L;
})(this);
