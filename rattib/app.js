/* رتّب: الواجهة والحفظ. كل الشاشات تُرسم من D وحدها، فأي تعديل يظهر في كل مكان. */
(function () {
  'use strict';
  var L = window.RL, KEY = 'rattib:data', $ = function (i) { return document.getElementById(i); };
  var D = L.empty(), broken = null, tab = 'today', seg = 'sum', ym = null, day = null, step = 0, undo = null, tm = 0, showDone = false;
  var today = function () { return L.iso(new Date()); };

  /* ---------- الحفظ ---------- */
  function load() { var s = null; try { s = localStorage.getItem(KEY); } catch (e) { broken = 'المتصفح يمنع الحفظ على هذا الجهاز. لن تبقى بياناتك بعد الإغلاق.'; } if (s) try { D = L.parse(s); } catch (e) { broken = 'تعذّرت قراءة بياناتك المحفوظة. احتفظنا بنسخة منها ولم نحذف شيئًا.'; try { localStorage.setItem(KEY + ':bad', s); } catch (x) {} } }
  function save(next, msg, undoable) {
    var prev = D;
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch (e) { toast('لم يُحفظ التغيير. مساحة المتصفح ممتلئة أو الحفظ ممنوع.'); return false; }
    D = next; draw(); if (msg) toast(msg, undoable ? prev : null); return true;
  }
  var copy = function () { return JSON.parse(JSON.stringify(D)); };
  var uid = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); };
  function put(list, f, id, msg) { var x = L.make[list](f), n = copy(); x.id = id || uid(); if (id) n[list] = n[list].map(function (o) { return o.id === id ? x : o; }); else n[list].push(x); return save(n, msg || (id ? 'حُفظ التعديل' : 'أُضيف'), true); }
  function drop(list, id) { var n = copy(); n[list] = n[list].filter(function (o) { return o.id !== id; }); return save(n, 'حُذف', true); }
  function toast(t, prev) { clearTimeout(tm); undo = prev || null; $('toast').replaceChildren(h('span', {}, t), undo ? h('button', { type: 'button', onclick: function () { var p = undo; undo = null; save(p, 'تراجعت عن التغيير'); } }, 'تراجع') : ''); $('toast').hidden = false; tm = setTimeout(function () { $('toast').hidden = true; undo = null; }, prev ? 7000 : 4000); }

  /* ---------- أدوات العرض: نص المستخدم يدخل دائمًا كنص ---------- */
  function h(t, a) {
    var n = document.createElement(t); Object.keys(a || {}).forEach(function (k) { var v = a[k]; if (v == null || v === false) return; if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), v); else if (k === 'value') n.value = v; else n.setAttribute(k, v === true ? '' : v); });
    (function add(l) { l.forEach(function (c) { if (c == null || c === false || c === '') return; if (Array.isArray(c)) add(c); else n.append(c.nodeType ? c : String(c)); }); })([].slice.call(arguments, 2)); return n;
  }
  var IC = { today: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/>', week: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4M8.5 14h3M8.5 17h6"/>', money: '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M15 15h2"/>', subs: '<path d="M20 11a8 8 0 0 0-14-4.5L4 9M4 4v5h5M4 13a8 8 0 0 0 14 4.5l2-2.5M20 20v-5h-5"/>', tasks: '<rect x="4" y="4" width="16" height="16" rx="5"/><path d="M8.5 12.3l2.5 2.5 4.7-5.3"/>', gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', warn: '<path d="M12 4l9 16H3zM12 10v4M12 17v.1"/>', prev: '<path d="M9 5l7 7-7 7"/>', next: '<path d="M15 5l-7 7 7 7"/>' };
  function ic(k) { var t = document.createElement('template'); t.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + IC[k] + '</svg>'; return t.content.firstChild; }
  var nf = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }), N = function (n) { return nf.format(n); };
  function M(n) { return h('span', { class: 'num' + (n < 0 ? ' neg' : '') }, h('bdi', { dir: 'ltr' }, N(n)), D.set.cur ? h('span', { class: 'cur', style: 'font-size:.8em' }, D.set.cur) : ''); }
  var Mt = function (n) { return N(n) + (D.set.cur ? ' ' + D.set.cur : ''); };
  function dd(s, o) { return new Intl.DateTimeFormat('ar-EG-u-nu-latn-ca-gregory', Object.assign({ timeZone: 'UTC' }, o || { day: 'numeric', month: 'long' })).format(new Date(s + 'T00:00:00Z')); }
  var cnt = function (n, a, b, c) { return n === 1 ? a : n === 2 ? b : n >= 3 && n <= 10 ? n + ' ' + c : n + ' ' + a; };
  function rel(s) { var n = L.diff(today(), s); return n === 0 ? 'اليوم' : n === 1 ? 'غدًا' : n === -1 ? 'أمس' : n < 0 ? 'متأخرة ' + cnt(-n, 'يومًا', 'يومين', 'أيام') : n < 7 ? L.DAYS[L.dow(s)] : dd(s); }
  function t12(t) { var H = +t.slice(0, 2); return (H % 12 || 12) + t.slice(2) + (H < 12 ? ' ص' : ' م'); }
  function card(title, act, kids, cls) { return h('section', { class: 'card ' + (cls || '') }, title ? h('div', { class: 'hd' }, h('h2', {}, title), act ? h('button', { type: 'button', class: 'lnk', onclick: act[1] }, act[0]) : '') : '', kids); }
  function none(t, label, fn) { return [h('p', { class: 'none' }, t), label ? h('button', { type: 'button', class: 'btn alt', onclick: fn }, label) : '']; }

  /* ---------- النماذج: تعريف واحد للإضافة والتعديل والأسئلة الأولى ---------- */
  var FORMS = {
    classes: { one: 'محاضرة', f: [['subject', 'المادة أو الموعد', 'text'], ['day', 'اليوم', 'days'], [['start', 'من', 'time'], ['end', 'إلى', 'time']], [['building', 'المبنى', 'text'], ['room', 'القاعة', 'text']]] },
    incomes: { one: 'دخل', f: [['name', 'المصدر', 'text'], ['amount', 'المبلغ', 'num'], ['repeat', 'متى يجيك؟', { monthly: 'كل شهر', once: 'مرة واحدة' }], ['day', 'يوم الشهر (1 إلى 31)', 'num', ['repeat', 'monthly']], ['date', 'تاريخ الاستلام', 'date', ['repeat', 'once']]] },
    fixed: { one: 'مصروف ثابت', f: [['name', 'الاسم', 'text'], ['amount', 'المبلغ كل شهر', 'num'], ['day', 'يوم الدفع من الشهر (اختياري)', 'num']] },
    planned: { one: 'تكلفة قادمة', f: [['name', 'الاسم', 'text'], [['amount', 'المبلغ', 'num'], ['date', 'التاريخ', 'date']]] },
    subs: { one: 'اشتراك', f: [['name', 'الاسم', 'text'], [['price', 'السعر', 'num'], ['cycle', 'يتجدد', { monthly: 'كل شهر', yearly: 'كل سنة' }]], ['renew', 'تاريخ التجديد', 'date'], ['status', 'الحالة', L.STATUS]] },
    tasks: { one: 'مهمة', f: [['title', 'المهمة', 'text'], ['due', 'موعد التسليم (اختياري)', 'date']] },
    food: { one: 'مصروف أكل', f: [['amount', 'المبلغ', 'num'], ['note', 'وش أكلت؟ (اختياري)', 'text'], ['date', 'التاريخ', 'date']] }
  };
  function form(list, x, done, preset) {
    var F = FORMS[list], ref = {}, wrap = {}, cur = Object.assign({}, preset, x), err = h('p', { class: 'err', role: 'alert' });
    var one = function (f) {
      var k = f[0], ty = f[2], v = cur[k] == null ? '' : String(cur[k]), i;
      if (ty === 'days') i = h('select', { name: k }, h('option', { value: '' }, 'اختر اليوم'), order().map(function (d) { return h('option', { value: d }, L.DAYS[d]); }));
      else if (typeof ty === 'object') i = h('select', { name: k, onchange: sync }, Object.keys(ty).map(function (o) { return h('option', { value: o }, ty[o]); }));
      else i = h('input', { name: k, type: ty === 'num' ? 'text' : ty, inputmode: ty === 'num' ? 'decimal' : null, dir: ty === 'text' ? 'auto' : null, autocomplete: 'off', maxlength: ty === 'text' ? 200 : null });
      if (v !== '' || i.tagName === 'INPUT' || ty === 'days') i.value = v; ref[k] = i; return wrap[k] = h('label', {}, f[1], i);
    };
    function sync() { F.f.forEach(function (f) { if (f[3]) wrap[f[0]].hidden = ref[f[3][0]].value !== f[3][1]; }); }
    var fields = F.f.map(function (f) { return Array.isArray(f[0]) ? h('div', { class: 'two' }, f.map(one)) : one(f); }); sync();
    return h('form', { novalidate: true, onsubmit: function (e) { e.preventDefault(); var o = Object.assign({}, x); Object.keys(ref).forEach(function (k) { o[k] = ref[k].value; }); try { if (put(list, o, x && x.id)) done(o); } catch (q) { err.textContent = q.message; } } }, fields, err,
      h('div', { class: 'acts' }, h('button', { class: 'btn' }, x ? 'احفظ' : 'أضف ' + F.one), x ? h('button', { type: 'button', class: 'btn red', onclick: function () { if (drop(list, x.id)) done(); } }, 'احذف') : ''));
  }
  function open(title, kids) { var d = $('dlg'); d.replaceChildren(h('div', { class: 'hd' }, h('h2', { id: 'dlgT' }, title), h('button', { type: 'button', class: 'lnk', onclick: function () { d.close(); } }, 'إغلاق')), kids); if (!d.open) d.showModal(); d.scrollTop = 0; }
  function edit(list, x, preset) { open((x ? 'تعديل ' : 'إضافة ') + FORMS[list].one, form(list, x, function () { $('dlg').close(); }, preset)); var i = !x && $('dlg').querySelector('input'); if (i) i.focus(); }
  $('dlg').addEventListener('click', function (e) { if (e.target === $('dlg')) { var r = $('dlg').getBoundingClientRect(); if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) $('dlg').close(); } });
  function order() { return [0, 1, 2, 3, 4, 5, 6].map(function (i) { return (i + D.set.weekStart) % 7; }); }

  /* ---------- سطور القوائم ---------- */
  function line(lead, title, sub, end, fn, cls, late) { return h('li', { class: cls }, h('button', { type: 'button', class: 'row', onclick: fn }, lead, h('span', { class: 'tx' }, h('b', { dir: 'auto', style: 'text-align:right' }, title), sub ? h('span', { class: late ? 'late' : null }, sub) : ''), end)); }
  function classRow(c, W, X) { var w = W[c.id], k = X[c.id], warn = [w, k ? 'يتعارض وقته مع ' + k : ''].filter(Boolean); return h('li', { class: 'cls' + (warn.length ? ' alert' : '') }, h('button', { type: 'button', class: 'row', onclick: function () { edit('classes', c); } }, h('span', { class: 'when' }, t12(c.start), h('br'), t12(c.end)), h('span', { class: 'tx' }, h('b', { dir: 'auto', style: 'text-align:right' }, c.subject), h('span', {}, [c.building ? 'مبنى ' + c.building : '', c.room ? 'قاعة ' + c.room : ''].filter(Boolean).join('، ') || 'بلا مكان محدد'))), warn.map(function (t) { return h('p', { class: 'warn' }, ic('warn'), h('span', {}, t)); })); }
  function taskRow(t) {
    return h('li', { class: t.done ? 'done' : null }, h('button', { type: 'button', class: 'chk', 'aria-pressed': String(t.done), 'aria-label': (t.done ? 'ألغِ إنجاز ' : 'أنجزت ') + t.title, onclick: function () { put('tasks', Object.assign({}, t, { done: !t.done, doneAt: t.done ? null : today() }), t.id, t.done ? 'رجعت للمفتوحة' : 'أُنجزت'); } }, h('i', {}, ic('check'))),
      h('button', { type: 'button', class: 'row', onclick: function () { edit('tasks', t); } }, h('span', { class: 'tx' }, h('b', { dir: 'auto', style: 'text-align:right' }, t.title), t.done ? (t.doneAt ? h('span', {}, 'أُنجزت ' + dd(t.doneAt)) : '') : t.due ? h('span', { class: t.due < today() ? 'late' : null }, rel(t.due)) : h('span', {}, 'بلا تاريخ'))));
  }
  function list(k, rows) { return h('ul', { class: 'rows' }, rows); }

  /* ---------- اليوم ---------- */
  function foodCard(full) {
    var T = today(), f = L.food(D, T), a = h('input', { id: 'fa', inputmode: 'decimal', autocomplete: 'off', placeholder: 'المبلغ', 'aria-label': 'مبلغ الأكل' }), n = h('input', { id: 'fn', class: 'note', dir: 'auto', autocomplete: 'off', maxlength: 80, placeholder: 'وش أكلت؟', 'aria-label': 'وش أكلت؟ (اختياري)' });
    return card('أكل اليوم', full ? null : ['التفاصيل', function () { seg = 'food'; go('money'); }], [
      h('p', { class: 'big' }, M(f.today), ' ', f.limit != null ? h('small', {}, 'من ' + Mt(f.limit)) : ''),
      f.limit != null ? [h('div', { class: 'meter' + (f.left < 0 ? ' over' : ''), role: 'img', 'aria-label': 'صرفت ' + N(f.today) + ' من ' + N(f.limit) }, h('i', { style: 'width:' + Math.min(100, f.today * 100 / f.limit) + '%' })), h('p', { class: f.left < 0 ? 'neg' : 'sub' }, f.left < 0 ? 'تجاوزت حدك بـ ' + Mt(-f.left) : f.left === 0 ? 'وصلت حدك اليوم' : 'باقي لك ' + Mt(f.left))] : h('button', { type: 'button', class: 'lnk', onclick: settings }, 'حدد حدك اليومي'),
      h('form', { class: 'quick', novalidate: true, onsubmit: function (e) { e.preventDefault(); try { put('food', { amount: a.value, note: n.value, date: today() }, null, 'سُجّل في أكل اليوم'); } catch (q) { toast(q.message); a.focus(); } } }, a, n, h('button', { class: 'btn' }, 'سجّل'))], full);
  }
  function vToday() {
    var T = today(), W = L.warnings(D), X = L.clashes(D), cl = L.classes(D, L.dow(T)), up = L.upcoming(D, T, 7), inc = L.nextIncome(D, T), m = L.month(D, T.slice(0, 7)), late = up.filter(function (u) { return u.late; }).length, due = up.filter(function (u) { return u.date === T; }).length, bits = [];
    bits.push(cl.length ? cnt(cl.length, 'محاضرة واحدة', 'محاضرتان', 'محاضرات') : 'لا محاضرات'); if (due) bits.push(cnt(due, 'شيء واحد مستحق', 'شيئان مستحقان', 'أشياء مستحقة')); if (late) bits.push(cnt(late, 'شيء واحد متأخر', 'شيئان متأخران', 'أشياء متأخرة'));
    return h('div', { class: 'grid' },
      card('ملخص اليوم', null, [h('p', {}, bits.join('، ') + '.'), D.incomes.length ? h('p', { class: 'sub' }, 'المتبقي هذا الشهر ', M(m.left)) : ''], 'wide'),
      foodCard(),
      card('دخلك القادم', inc ? ['المال', function () { seg = 'sum'; go('money'); }] : null, inc ? [h('p', { class: 'big' }, M(inc.amount)), h('p', {}, inc.name), h('p', { class: 'sub' }, inc.days === 0 ? 'اليوم' : (inc.days === 1 ? 'غدًا' : 'بعد ' + cnt(inc.days, 'يومًا', 'يومين', 'أيام')) + '، ' + dd(inc.date))] : none('ما فيه دخل قادم مسجّل.', 'أضف دخل', function () { edit('incomes'); })),
      card('محاضرات اليوم', ['الجدول', function () { day = L.dow(T); go('week'); }], cl.length ? list('c', cl.map(function (c) { return classRow(c, W, X); })) : h('p', { class: 'none' }, D.classes.length ? 'ما عندك محاضرات اليوم.' : 'جدولك فاضي.')),
      card('قادم خلال 7 أيام', null, up.length ? list('u', up.map(function (u) { return line(h('span', { class: 'when' + (u.late ? ' late' : '') }, dd(u.date, { day: 'numeric' }), h('br'), dd(u.date, { month: 'short' })), u.title, rel(u.date), u.amount ? M(u.amount) : '', function () { edit(u.list, u.x); }, null, u.late); })) : h('p', { class: 'none' }, 'ما فيه شيء قريب.')));
  }

  /* ---------- الجدول ---------- */
  function vWeek() {
    var W = L.warnings(D), X = L.clashes(D), T = L.dow(today()); if (day == null) day = T; var all = day === 'all', ds = all ? order() : [day];
    return [h('div', { class: 'days', role: 'group', 'aria-label': 'اليوم' }, [['all', 'الأسبوع']].concat(order().map(function (d) { return [d, L.DAYS[d]]; })).map(function (p) { var bad = p[0] !== 'all' && D.classes.some(function (c) { return c.day === p[0] && W[c.id]; }); return h('button', { type: 'button', class: bad ? 'dot' : null, 'aria-pressed': String(day === p[0]), 'aria-label': p[1] + (bad ? '، فيه تغيير مبنى' : ''), onclick: function () { day = p[0]; draw(); } }, p[1]); })),
      h('div', { class: 'grid' }, ds.map(function (d) { var c = L.classes(D, d); if (all && !c.length) return ''; return card(L.DAYS[d] + (d === T ? ' (اليوم)' : ''), ['أضف', function () { edit('classes', null, { day: d }); }], c.length ? list('c', c.map(function (x) { return classRow(x, W, X); })) : none('ما فيه محاضرات هذا اليوم.'), all ? '' : 'wide'); }), all && !D.classes.length ? card(null, null, none('جدولك فاضي. أضف أول محاضرة.', 'أضف محاضرة', function () { edit('classes'); }), 'wide') : '')];
  }

  /* ---------- المال والأكل ---------- */
  function monthNav() { var go1 = function (n) { return function () { ym = L.onDay(+ym.slice(0, 4), +ym.slice(5) - 1 + n, 1).slice(0, 7); draw(); }; }; return h('div', { class: 'mon' }, h('button', { type: 'button', class: 'ico', 'aria-label': 'الشهر السابق', onclick: go1(-1) }, ic('prev')), h('h2', {}, dd(ym + '-01', { month: 'long', year: 'numeric' })), h('button', { type: 'button', class: 'ico', 'aria-label': 'الشهر التالي', onclick: go1(1) }, ic('next'))); }
  function vMoney() {
    if (!ym) ym = today().slice(0, 7);
    var s = h('div', { class: 'seg' }, [['sum', 'الملخص'], ['food', 'الأكل']].map(function (o) { return h('button', { type: 'button', 'aria-pressed': String(seg === o[0]), onclick: function () { seg = o[0]; draw(); } }, o[1]); }));
    if (seg === 'food') return [s, vFood()];
    var m = L.month(D, ym), pl = D.planned.slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; }), add = function (k) { return ['أضف', function () { edit(k); }]; };
    return [s, h('div', { class: 'grid' },
      card(null, null, [monthNav(), D.incomes.length ? [h('p', { class: 'sub' }, 'المتبقي'), h('p', { class: 'big' }, M(m.left))] : h('p', { class: 'none' }, 'أضف دخلك ليظهر المتبقي.'), h('dl', { class: 'sum' }, [['الدخل', m.income], ['المصاريف الثابتة', -m.fixed], ['الاشتراكات الفعّالة', -m.subs], ['التكاليف القادمة', -m.planned], ['الأكل المسجّل', -m.food]].map(function (r) { return h('div', {}, h('dt', {}, r[0]), h('dd', {}, h('bdi', { dir: 'ltr' }, (r[1] < 0 ? '−' : '') + N(Math.abs(r[1]))))); }))], 'wide'),
      card('الدخل', add('incomes'), D.incomes.length ? list('i', D.incomes.map(function (i) { return line('', i.name, i.repeat === 'once' ? 'مرة واحدة، ' + dd(i.date, { day: 'numeric', month: 'long', year: 'numeric' }) : 'كل شهر يوم ' + i.day, M(i.amount), function () { edit('incomes', i); }); })) : h('p', { class: 'none' }, 'لا دخل مسجّل.')),
      card('المصاريف الثابتة', add('fixed'), D.fixed.length ? list('f', D.fixed.map(function (f) { return line('', f.name, f.day ? 'كل شهر يوم ' + f.day : 'كل شهر', M(f.amount), function () { edit('fixed', f); }); })) : h('p', { class: 'none' }, 'لا مصاريف ثابتة.')),
      card('تكاليف قادمة', add('planned'), pl.length ? list('p', pl.map(function (p) { var l = !p.done && p.date < today(); return h('li', { class: p.done ? 'done' : null }, h('button', { type: 'button', class: 'chk', 'aria-pressed': String(p.done), 'aria-label': (p.done ? 'ألغِ دفع ' : 'دفعت ') + p.name, onclick: function () { put('planned', Object.assign({}, p, { done: !p.done }), p.id, p.done ? 'رجعت غير مدفوعة' : 'دُفعت'); } }, h('i', {}, ic('check'))), line('', p.name, (p.done ? 'دُفعت، ' : '') + dd(p.date, { day: 'numeric', month: 'long', year: 'numeric' }), M(p.amount), function () { edit('planned', p); }, null, l).firstChild); })) : h('p', { class: 'none' }, 'لا تكاليف قادمة.')),
      card('الاشتراكات', ['إدارة', function () { go('subs'); }], h('p', {}, D.subs.length ? ['تكلفك ', M(m.subs), ' هذا الشهر'] : 'لا اشتراكات مسجّلة.')))];
  }
  function vFood() {
    var T = today(), f = L.food(D, T), top = Math.max.apply(null, f.days.map(function (x) { return x.total; }).concat([f.limit || 0, 1])), l = D.food.filter(function (x) { return x.date.slice(0, 7) === ym; }).sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; }), mt = L.foodSum(D, ym + '-01', ym + '-31');
    return h('div', { class: 'grid' }, foodCard('t'),
      card('هذا الأسبوع', null, [h('div', { class: 'tri' }, [['اليوم', f.today], ['الأسبوع', f.week], ['الشهر', f.month]].map(function (r) { return h('div', {}, h('b', {}, h('bdi', { dir: 'ltr' }, N(r[1]))), h('span', {}, r[0])); })), h('div', { class: 'bars', role: 'img', 'aria-label': f.days.map(function (x) { return L.DAYS[L.dow(x.date)] + ' ' + N(x.total); }).join('، ') }, f.days.map(function (x) { return h('div', { class: (x.date === T ? 'now ' : '') + (f.limit != null && x.total > f.limit ? 'over' : '') }, x.total ? h('em', {}, N(Math.round(x.total))) : '', h('i', { class: x.total ? null : 'z', style: x.total ? 'height:' + Math.max(4, x.total * 78 / top) + 'px' : null }), h('span', {}, L.DAYS[L.dow(x.date)].replace(/^ال/, ''))); }))]),
      card(null, null, [monthNav(), h('p', { class: 'big' }, M(mt)), h('dl', { class: 'sum' }, L.foodWeeks(D, ym, D.set.weekStart).map(function (w) { return h('div', {}, h('dt', {}, +w.from.slice(8) + ' إلى ' + dd(w.to)), h('dd', {}, N(w.total))); }))]),
      card('السجل', ['أضف', function () { edit('food', null, { date: T }); }], l.length ? list('l', l.map(function (x) { return line('', x.note || 'أكل', rel(x.date).replace(/^متأخرة.*/, dd(x.date)), M(x.amount), function () { edit('food', x); }); })) : h('p', { class: 'none' }, 'ما سجّلت أكل في هذا الشهر.')));
  }

  /* ---------- الاشتراكات والمهام ---------- */
  function vSubs() {
    var T = today(), rk = { active: 0, paused: 1, cancelled: 2 }, l = D.subs.map(function (s) { return { s: s, n: L.nextRenew(s, T) }; }).sort(function (a, b) { return rk[a.s.status] - rk[b.s.status] || (a.n < b.n ? -1 : 1); }), ac = l.filter(function (x) { return x.s.status === 'active'; }).length;
    return h('div', { class: 'grid' }, card('تكلفة الفعّالة', ['أضف', function () { edit('subs'); }], [h('p', { class: 'big' }, M(L.subMonthly(D)), ' ', h('small', {}, 'بمعدل الشهر')), h('p', { class: 'sub' }, ac ? cnt(ac, 'اشتراك فعّال', 'اشتراكان فعّالان', 'اشتراكات فعّالة') + '، السنوي مقسوم على 12' : 'لا اشتراكات فعّالة')], 'wide'),
      card('اشتراكاتك', null, l.length ? list('s', l.map(function (x) { var s = x.s, n = L.diff(T, x.n), on = s.status === 'active'; return line('', s.name, on ? 'يتجدد ' + (n < 7 ? rel(x.n) + '، ' : '') + dd(x.n, { day: 'numeric', month: 'long', year: 'numeric' }) : s.cycle === 'yearly' ? 'سنوي' : 'شهري', [h('span', { class: 'pill ' + s.status }, L.STATUS[s.status]), M(s.price)], function () { edit('subs', s); }, on ? null : 'off', on && n <= 3); })) : none('ما سجّلت اشتراكات.', 'أضف اشتراك', function () { edit('subs'); }), 'wide'));
  }
  function vTasks() {
    var o = L.tasks(D), dn = D.tasks.filter(function (t) { return t.done; }).sort(function (a, b) { return (a.doneAt || '') < (b.doneAt || '') ? 1 : -1; }), t = h('input', { id: 'tt', dir: 'auto', autocomplete: 'off', maxlength: 200, placeholder: 'مهمة جديدة', 'aria-label': 'مهمة جديدة', class: 'note' }), u = h('input', { type: 'date', 'aria-label': 'موعد التسليم (اختياري)' });
    return h('div', { class: 'grid' }, card(null, null, h('form', { class: 'quick task', novalidate: true, onsubmit: function (e) { e.preventDefault(); try { if (put('tasks', { title: t.value, due: u.value }, null, 'أُضيفت المهمة')) $('tt').focus(); } catch (q) { toast(q.message); t.focus(); } } }, t, u, h('button', { class: 'btn' }, 'أضف')), 'wide'),
      card('مفتوحة' + (o.length ? ' (' + o.length + ')' : ''), null, o.length ? list('t', o.map(taskRow)) : h('p', { class: 'none' }, D.tasks.length ? 'خلصت كل مهامك.' : 'ما عندك مهام بعد.'), 'wide'),
      dn.length ? card('منجزة (' + dn.length + ')', [showDone ? 'أخفِها' : 'اعرضها', function () { showDone = !showDone; draw(); }], showDone ? list('d', dn.map(taskRow)) : null, 'wide') : '');
  }

  /* ---------- الإعدادات ---------- */
  function setForm(btnText, after, keys) {
    var s = D.set, err = h('p', { class: 'err', role: 'alert' }), r = {}, K = { name: ['اسمك'], cur: ['العملة'], foodLimit: ['حدك اليومي للأكل'] };
    var fs = keys.map(function (k) { if (k === 'weekStart') { r[k] = h('select', {}, [6, 0, 1].map(function (d) { return h('option', { value: d }, L.DAYS[d]); })); r[k].value = s.weekStart; return h('label', {}, 'بداية الأسبوع', r[k]); } r[k] = h('input', { name: k, autocomplete: 'off', inputmode: k === 'foodLimit' ? 'decimal' : null, dir: 'auto', placeholder: k === 'cur' ? 'مثل: ج.م أو ر.س' : null, value: s[k] == null ? '' : s[k] }); return h('label', {}, K[k][0], r[k]); });
    return h('form', { novalidate: true, onsubmit: function (e) { e.preventDefault(); var o = Object.assign({}, D.set), n = copy(); keys.forEach(function (k) { o[k] = r[k].value; }); try { n.set = L.settings(o); if (save(n, after ? null : 'حُفظت الإعدادات') && after) after(); } catch (q) { err.textContent = q.message; } } }, fs, err, h('button', { class: 'btn' }, btnText));
  }
  function settings() {
    var th = h('select', { onchange: function () { try { localStorage.setItem('rattib:theme', th.value); } catch (e) {} window.rTheme(); } }, [['auto', 'حسب الجهاز'], ['light', 'فاتح'], ['dark', 'داكن']].map(function (o) { return h('option', { value: o[0] }, o[1]); })); try { th.value = localStorage.getItem('rattib:theme') || 'auto'; } catch (e) {}
    var file = h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: function () { var f = file.files[0]; if (!f) return; f.text().then(function (t) { var n = L.parse(t); if (save(n, 'استُعيدت النسخة', true)) $('dlg').close(); }).catch(function (e) { toast(e.message); }); file.value = ''; } });
    var wipe = h('button', { type: 'button', class: 'btn red', onclick: function () { if (!wipe.dataset.y) { wipe.dataset.y = 1; wipe.textContent = 'متأكد؟ اضغط مرة ثانية لحذف الكل'; return; } $('dlg').close(); step = 0; save(L.empty(), 'حُذفت بياناتك', true); } }, 'احذف كل بياناتي');
    open('الإعدادات', h('div', { class: 'stack' }, setForm('احفظ', null, ['name', 'cur', 'foodLimit', 'weekStart']), h('label', {}, 'المظهر', th), h('div', { class: 'acts' }, h('button', { type: 'button', class: 'btn alt', onclick: backup }, 'نسخة احتياطية'), h('button', { type: 'button', class: 'btn alt', onclick: function () { file.click(); } }, 'استعد نسخة'), file), h('p', { class: 'sub' }, 'بياناتك محفوظة على هذا الجهاز فقط، ولا تُرسل لأي مكان. خذ نسخة احتياطية من وقت لوقت، واستعملها لنقل بياناتك لجهاز ثانٍ.'), wipe));
  }
  function backup() {
    var n = 'rattib-' + today() + '.json', b = new File([JSON.stringify(D, null, 1)], n, { type: 'application/json' });
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [b] })) { navigator.share({ files: [b] }).catch(function (e) { if (e.name !== 'AbortError') toast('تعذّرت المشاركة'); }); return; }
    var u = URL.createObjectURL(b), a = h('a', { href: u, download: n }); document.body.append(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 5000);
  }

  /* ---------- الأسئلة الأولى: لا شيء يُفترض، وكل سؤال يمكن تخطيه ---------- */
  var ASK = [['هلا! وش اسمك، وبأي عملة تحسب؟', 'بسألك كم سؤال وأبني التطبيق من إجاباتك. تقدر تتخطى أي سؤال وترجع له بعدين.'], ['وش جدولك الأسبوعي؟', 'أضف كل محاضرة أو موعد ثابت بيومه ووقته ومكانه.', 'classes'], ['كم دخلك ومتى يجيك؟', 'راتب أو مكافأة أو أي مبلغ.', 'incomes'], ['وش مصاريفك الثابتة كل شهر؟', 'مثل الإيجار أو المواصلات. الاشتراكات لها سؤالها.', 'fixed'], ['عندك تكاليف جاية؟', 'أي مبلغ تعرف أنك بتدفعه في تاريخ محدد.', 'planned'], ['وش اشتراكاتك؟', 'السعر وتاريخ التجديد لكل واحد.', 'subs'], ['وش المهام المفتوحة عندك؟', 'مع موعد التسليم إذا له موعد.', 'tasks'], ['كم حدك اليومي للأكل؟', 'تقدر تتركه فاضي وتحدده بعدين.']];
  function vAsk() {
    var a = ASK[step], k = a[2], last = step === ASK.length - 1, next = function () { if (last) { var n = copy(); n.set.ready = true; tab = 'today'; save(n, 'جاهز. هذا يومك.'); } else { step++; draw(); } window.scrollTo(0, 0); };
    var sub = { classes: function (x) { return L.DAYS[x.day] + ' ' + t12(x.start); }, incomes: function (x) { return Mt(x.amount); }, fixed: function (x) { return Mt(x.amount); }, planned: function (x) { return Mt(x.amount) + '، ' + dd(x.date); }, subs: function (x) { return Mt(x.price) + '، ' + L.STATUS[x.status]; }, tasks: function (x) { return x.due ? dd(x.due) : 'بلا تاريخ'; } };
    return h('div', { class: 'ask' }, h('div', { class: 'prog', role: 'img', 'aria-label': 'السؤال ' + (step + 1) + ' من ' + ASK.length }, h('i', { style: 'width:' + (step + 1) * 100 / ASK.length + '%' })), h('div', {}, h('h2', {}, a[0]), h('p', { class: 'sub' }, a[1])),
      k && D[k].length ? card(null, null, list('q', D[k].map(function (x) { return line('', x.subject || x.name || x.title, sub[k](x), h('span', { class: 'sub' }, 'عدّل'), function () { edit(k, x); }); }))) : '',
      card(null, null, k ? form(k, null, function () {}, k === 'classes' && D.classes.length ? { day: D.classes[D.classes.length - 1].day } : null) : setForm(last ? 'ابدأ' : 'التالي', next, last ? ['foodLimit'] : ['name', 'cur'])),
      h('div', { class: 'acts' }, k ? h('button', { type: 'button', class: 'btn' + (D[k].length ? '' : ' alt'), onclick: next }, D[k].length ? 'التالي' : 'تخطَّ') : '', step ? h('button', { type: 'button', class: 'btn alt', onclick: function () { step--; draw(); } }, 'رجوع') : ''));
  }

  /* ---------- الرسم والتنقل ---------- */
  var TABS = [['today', 'اليوم', vToday], ['week', 'الجدول', vWeek], ['money', 'المال', vMoney], ['subs', 'الاشتراكات', vSubs], ['tasks', 'المهام', vTasks]];
  TABS.forEach(function (t) { $('nav').append(h('button', { type: 'button', id: 'n-' + t[0], onclick: function () { go(t[0]); } }, ic(t[0]), h('span', {}, t[1]))); });
  $('gear').append(ic('gear')); $('gear').addEventListener('click', settings);
  function go(t) { tab = t; draw(); window.scrollTo(0, 0); }
  function draw() {
    var ask = !D.set.ready, i = TABS.findIndex(function (t) { return t[0] === tab; }), H = new Date().getHours(), v = ask ? vAsk() : TABS[i][2](), keep = document.activeElement && document.activeElement.id;
    document.body.classList.toggle('setup', ask); $('date').textContent = dd(today(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    $('title').textContent = ask ? 'رتّب' : tab === 'today' ? (H >= 4 && H < 12 ? 'صباح الخير' : 'مساء الخير') + (D.set.name ? ' يا ' + D.set.name : '') : TABS[i][1];
    $('ind').style.transform = 'translateX(' + -100 * i + '%)'; TABS.forEach(function (t) { var b = $('n-' + t[0]); if (t[0] === tab) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    $('view').replaceChildren.apply($('view'), (broken ? [h('p', { class: 'warn', role: 'alert', style: 'margin:0 0 14px' }, ic('warn'), h('span', {}, broken))] : []).concat(v)); if (keep && keep[0] === 'f' && $(keep)) $(keep).focus();
    var s = document.querySelector('.days [aria-pressed="true"]'); if (s) s.scrollIntoView({ block: 'nearest', inline: 'center' });
  }
  load(); draw();
  var was = today(); document.addEventListener('visibilitychange', function () { if (!document.hidden && today() !== was) { was = today(); ym = null; day = null; draw(); } });
  window.addEventListener('storage', function (e) { if (e.key === KEY) { D = L.empty(); load(); draw(); } });
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () {});
})();
