/* OSAI core: منطق خالص بدون واجهة أو تخزين، ويُختبر وحده. */
(function (root) {
  'use strict';
  var STATUSES = ['new', 'doing', 'done', 'deferred'];
  var KINDS = ['inbox', 'task', 'event'];
  var STRUCT = ['goal', 'project'];
  var MONEY = ['expense', 'income', 'bill', 'budget'];
  var PARENTED = ['task', 'project', 'expense', 'income', 'cand', 'home', 'learn', 'event', 'bill', 'need', 'follow', 'rec'];
  var DEBT = /^(?:debt|owed)$/; /* دين عليّ، أو مبلغ لي عند شخص: تاريخه اختياري */
  var JOBS = ['job', 'cv'];
  var STAGES = ['saved', 'applied', 'interview', 'offer', 'rejected'];
  var COUNTRIES = ['SA', 'AE', 'QA', 'OT'];
  var ALL = KINDS.concat(STRUCT, MONEY, JOBS, ['health', 'need', 'cand', 'home', 'hifz', 'plan', 'wird', 'learn', 'mem', 'follow', 'routine', 'insp', 'meal', 'food', 'wo', 'prog', 'salah', 'pref', 'sec', 'rec']);
  var EXTFN = null;
  function validId(s) { return typeof s === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(s); }

  function normalize(s) {
    return String(s == null ? '' : s)
      .replace(/[ً-ٰٟۖ-ۭـ‌-‏]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ى|ئ/g, 'ي').replace(/ؤ/g, 'و').replace(/ة/g, 'ه')
      .replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
      .replace(/[۰-۹]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); })
      .toLowerCase().replace(/\s+/g, ' ').trim();
  }
  function matches(item, q) {
    var hay = normalize(item.title + ' ' + (item.company || '') + ' ' + (item.date || '') + ' ' + (item.time || '') + ' ' + (item.category || '') + ' ' + (item.amount || ''));
    return normalize(q).split(' ').every(function (t) { return hay.indexOf(t) !== -1; });
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function addDays(s, n) {
    var p = s.split('-'); var d = new Date(+p[0], +p[1] - 1, +p[2], 12);
    d.setDate(d.getDate() + n); return ymd(d);
  }
  function validDate(s) {
    return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && addDays(s, 0) === s;
  }
  function validTime(s) { return typeof s === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(s); }
  /* مبالغ بأرقام عربية أو إنجليزية؛ الفاصلة بعد ثلاث خانات تعني آلافًا (1,500)، وإلا فهي فاصلة عشرية. */
  function parseAmount(v) {
    if (typeof v === 'number') return isFinite(v) && v > 0 && v <= 1e9 ? Math.round(v * 100) / 100 : null;
    var s = normalize(v).replace(/[\u066C\s]/g, '').replace(/\u066B/g, '.');
    if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, ''); else s = s.replace(',', '.');
    if (!/^\d+(\.\d{1,2})?$/.test(s)) return null;
    var n = parseFloat(s);
    return n > 0 && n <= 1e9 ? Math.round(n * 100) / 100 : null;
  }
  function addMonths(s, n, day) {
    var p = s.split('-'), y = +p[0], m = +p[1] - 1 + n;
    y += Math.floor(m / 12); m = ((m % 12) + 12) % 12;
    return y + '-' + pad(m + 1) + '-' + pad(Math.min(day || +p[2], new Date(y, m + 1, 0).getDate()));
  }
  /* يوم الأساس للتكرار: «31» يبقى 31 بعد المرور على فبراير. يسقط إذا غيّر المستخدم التاريخ */
  function anchorDay(x) {
    var p = x.date.split('-'), d = +p[2], a = x.dom;
    return a > 28 && a <= 31 && Math.min(a, new Date(+p[0], +p[1], 0).getDate()) === d ? a : d;
  }
  function cents(n) { return Math.round(n * 100); }
  function summary(items, month) {
    var inc = 0, exp = 0, cat = Object.create(null);
    live(items).forEach(function (x) {
      if (!x.date || x.date.slice(0, 7) !== month) return;
      if (x.kind === 'income') inc += cents(x.amount);
      else if (x.kind === 'expense') { var k = x.category || 'بلا فئة'; exp += cents(x.amount); cat[k] = (cat[k] || 0) + cents(x.amount); }
    });
    var byCat = Object.keys(cat).map(function (k) { return { category: k, total: cat[k] / 100 }; }).sort(function (a, b) { return b.total - a.total; });
    return { income: inc / 100, expense: exp / 100, net: (inc - exp) / 100, byCat: byCat };
  }
  function budgetStatus(items, budget, month) {
    var key = normalize(budget.title), spent = 0;
    live(items).forEach(function (x) {
      if (x.kind === 'expense' && x.date && x.date.slice(0, 7) === month && normalize(x.category) === key) spent += cents(x.amount);
    });
    spent /= 100;
    return { spent: spent, left: Math.round((budget.amount - spent) * 100) / 100, over: spent > budget.amount };
  }
  function upcomingBills(items, today, days) {
    var limit = addDays(today, days);
    return live(items).filter(function (x) { return x.kind === 'bill' && x.status !== 'done' && x.btype !== 'owed' && x.date && x.date <= limit; }).sort(byWhen);
  }
  /* الدفع يسجّل مصروفًا ويرحّل الاستحقاق؛ الالتزام غير المتكرر يُغلق. لا تنفيذ لأي معاملة حقيقية. */
  function payBill(items, bill, newId, nowIso, today) {
    var tx = makeItem({ kind: 'expense', title: bill.title, amount: bill.amount, category: bill.category || 'التزامات', date: today }, newId, nowIso);
    var next = Object.assign({}, bill, { updated: nowIso }), dom = bill.date ? anchorDay(bill) : 0;
    if (dom > 28 && (bill.btype === 'installment' || bill.repeat === 'monthly' || bill.repeat === 'yearly')) next.dom = dom; else delete next.dom;
    if (bill.btype === 'installment' && bill.total) {
      next.paid = (bill.paid || 0) + 1;
      if (next.paid >= bill.total) next.status = 'done'; else next.date = addMonths(bill.date, 1, dom);
    } else if (bill.repeat === 'monthly') next.date = addMonths(bill.date, 1, dom);
    else if (bill.repeat === 'yearly') next.date = addMonths(bill.date, 12, dom);
    else next.status = 'done';
    return [{ id: newId, before: null, after: tx }, { id: bill.id, before: bill, after: next }];
  }
  function csvCell(v) {
    var s = String(v == null ? '' : v).replace(/\r?\n/g, ' ');
    if (/^[=+\-@\t]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }
  function toCsv(items) {
    var rows = live(items).filter(function (x) { return x.kind === 'expense' || x.kind === 'income'; })
      .sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
    var lines = ['date,type,amount,category,note,project'];
    rows.forEach(function (x) { lines.push([x.date, x.kind, x.amount, x.category || '', x.title, titleOf(items, x.parent) || ''].map(csvCell).join(',')); });
    return '\ufeff' + lines.join('\n');
  }
  function validLink(s) { return typeof s === 'string' && s.length <= 2000 && /^https:\/\/[^\s<>"]+$/.test(s); }
  function longText(s, max) { return String(s == null ? '' : s).replace(/\r\n?/g, '\n').replace(/[ \t]+\n/g, '\n').replace(/\n{4,}/g, '\n\n\n').trim().slice(0, max); }
  function cleanTitle(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, 500); }


  /* ---------- مجالات الحياة، الأولوية، أنواع الأهداف، القياسات الصحية ---------- */
  var DOMAINS = [['work', 'العمل'], ['health', 'الصحة'], ['religion', 'الدين'], ['learning', 'التعلم'], ['projects', 'المشاريع'], ['growth', 'التطوير الشخصي'], ['money', 'المال'], ['home', 'المنزل'], ['other', 'أخرى']];
  var HORIZONS = [['short', 'قصير المدى'], ['mid', 'متوسط المدى'], ['long', 'طويل المدى'], ['ongoing', 'مستمر / عادة']];
  var MEASURES = [['tasks', 'من المهام المرتبطة'], ['count', 'عدد أو كمية'], ['stages', 'مراحل'], ['habit', 'تكرار (عادة)'], ['notes', 'ملاحظات نوعية']];
  var HMETRICS = [['weight', 'الوزن', 'كجم'], ['sleep', 'النوم', 'ساعة'], ['steps', 'الخطوات', 'خطوة'], ['workout', 'التمرين', 'دقيقة'], ['calories', 'السعرات', 'سعرة'], ['water', 'الماء', 'لتر'], ['energy', 'الطاقة (من 1 إلى 5)', ''], ['waist', 'محيط الخصر', 'سم'], ['heart', 'النبض', 'نبضة'], ['supplement', 'مكمل أو دواء مسجَّل', ''], ['symptom', 'ملاحظة صحية', '']];
  var HEALTH = ['health'];
  function inList(list, k) { return list.some(function (x) { return x[0] === k; }); }
  /* كلمات صريحة فقط؛ إن لم تتضح الكلمة يبقى المجال فارغًا ولا يُخمَّن */
  var DOM_WORDS = {
    work: ['شغل', 'العمل', 'دوام', 'مدير', 'عميل', 'الشركه', 'تقرير', 'مكتب', 'المقاول', 'الموقع', 'عرض سعر'],
    health: ['جيم', 'تمرين', 'اتمرن', 'النادي', 'اسنان', 'تحليل دم', 'اشعه', 'رياضه', 'دكتور', 'طبيب', 'مستشفي', 'علاج', 'دواء', 'وزن', 'نوم', 'دايت', 'سعرات', 'مكمل'],
    religion: ['صلاه', 'صلي', 'قران', 'صدقه', 'دعاء', 'ورد', 'عمره', 'مسجد'],
    learning: ['مذاكره', 'ذاكر', 'دوره', 'كورس', 'اتعلم', 'تعلم', 'دراسه', 'كتاب', 'امتحان'],
    money: ['فاتوره', 'ادفع', 'بنك', 'قسط', 'اقساط', 'تحويل', 'ميزانيه', 'فلوس', 'مبلغ', 'ايجار', 'سلف', 'سلفه', 'دين', 'سدد', 'اسدد', 'حواله', 'كاش', 'اسلم'],
    home: ['البيت', 'المنزل', 'منزل', 'مطبخ', 'تنظيف', 'انظف', 'الغرفه', 'اغسل', 'اكنس', 'ثلاجه', 'غساله', 'مكيف', 'غسيل', 'سباك', 'كهربائي', 'صيانه', 'بقاله'],
    growth: ['تطوير', 'تامل', 'مهاره']
  };
  function guessDomain(text) {
    var t = normalize(text), hit = [];
    Object.keys(DOM_WORDS).forEach(function (d) {
      if (DOM_WORDS[d].some(function (w) { return new RegExp('(^|[\\s،,.:])[وبلفك]?(ال)?' + w + (w.length <= 3 ? '(?:ي|ه|ك|نا)?(?=[\\s،,.:]|$)' : '')).test(t); })) hit.push(d);
    });
    return hit.length === 1 ? hit[0] : null;
  }
  function guessPriority(text) {
    var t = normalize(text);
    if (/(مو|مش|ليس|لا)\s+(مستعجل|ضروري|عاجل)|لو فاضي|لو فضيت|بدون استعجال/.test(t)) return 'low';
    if (/(^|\s)(ضروري|عاجل|مستعجل|اولويه|مهم جدا)/.test(t)) return 'high';
    return null;
  }
  function cleanNum(v, max) { var n = typeof v === 'number' ? v : Number(String(v == null ? '' : v).replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); }).replace(',', '.').trim()); return isFinite(n) && n >= 0 && n <= (max || 1e9) && String(v).trim() !== '' ? Math.round(n * 100) / 100 : null; }
  /* تقدّم الهدف حسب طريقة قياسه. لا يُحسب شيء لم يُدخله المستخدم. */
  function streak(checks, today) {
    var set = {}, n = 0, d = today; (checks || []).forEach(function (c) { set[c] = 1; });
    if (!set[d]) d = addDays(today, -1);
    while (set[d]) { n++; d = addDays(d, -1); }
    return n;
  }
  function goalProgress(items, g, today) {
    var m = g.measure || 'tasks';
    if (m === 'count' && g.target > 0) {
      var cur = g.current || 0, pct = Math.min(100, Math.round(cur * 100 / g.target));
      return { done: cur, total: g.target, text: cur + ' من ' + g.target + (g.unit ? ' ' + g.unit : '') + ' (' + pct + '%)' };
    }
    if (m === 'stages' && g.stages && g.stages.length) {
      var d = g.stages.filter(function (x) { return x.done; }).length;
      return { done: d, total: g.stages.length, text: d + ' من ' + g.stages.length + ' مراحل' };
    }
    if (m === 'habit') {
      var wk = 0, i; for (i = 0; i < 7; i++) if ((g.checks || []).indexOf(addDays(today, -i)) !== -1) wk++;
      var st = streak(g.checks, today);
      return { done: wk, total: 7, text: 'سجّلت ' + wk + ' من آخر 7 أيام' + (st === 2 ? ' · يومان متتاليان' : st > 2 ? ' · ' + st + (st > 10 ? ' يومًا متتاليًا' : ' أيام متتالية') : '') };
    }
    if (m === 'notes') {
      var ns = g.notes || [];
      return { done: 0, total: 0, text: ns.length ? ns.length + ' ملاحظات · آخرها ' + ns[ns.length - 1].at.slice(0, 10) : 'لا ملاحظات بعد' };
    }
    var p = progress(items, g.id);
    return { done: p.done, total: p.total, text: p.total ? p.done + ' من ' + p.total + ' مهام (' + p.pct + '%)' : 'لا مهام مرتبطة بعد' };
  }


  /* تقرير الفترة: أسبوع (آخر 7 أيام) أو شهر أو سنة. الأعمدة = مجاميع حقيقية فقط. */
  function moneyReport(items, period, anchor, today) {
    var from, to, buckets = [], i;
    if (period === 'week') { to = today; from = addDays(today, -6); for (i = 0; i < 7; i++) buckets.push({ key: addDays(from, i), label: addDays(from, i).slice(8), inc: 0, exp: 0 }); }
    else if (period === 'year') { var y = anchor.slice(0, 4); from = y + '-01-01'; to = y + '-12-31'; for (i = 1; i <= 12; i++) buckets.push({ key: y + '-' + (i < 10 ? '0' : '') + i, label: String(i), inc: 0, exp: 0 }); }
    else {
      var ym = anchor.slice(0, 7), dim = new Date(+ym.slice(0, 4), +ym.slice(5), 0).getDate(); from = ym + '-01'; to = ym + '-' + dim;
      for (i = 0; i < 5; i++) buckets.push({ key: i, label: (i * 7 + 1) + '–' + Math.min(dim, i * 7 + 7), inc: 0, exp: 0 });
      buckets = buckets.filter(function (b) { return b.key * 7 + 1 <= dim; });
    }
    var inc = 0, exp = 0, cat = Object.create(null), proj = Object.create(null);
    live(items).forEach(function (x) {
      if ((x.kind !== 'income' && x.kind !== 'expense') || !x.date || x.date < from || x.date > to) return;
      var c = cents(x.amount), b;
      if (period === 'week') b = buckets[buckets.map(function (q) { return q.key; }).indexOf(x.date)];
      else if (period === 'year') b = buckets[+x.date.slice(5, 7) - 1];
      else b = buckets[Math.min(buckets.length - 1, Math.floor((+x.date.slice(8) - 1) / 7))];
      if (x.kind === 'income') { inc += c; if (b) b.inc += c; }
      else {
        exp += c; if (b) b.exp += c;
        var k = x.category || 'بلا فئة'; cat[k] = (cat[k] || 0) + c;
        if (x.parent && items[x.parent] && !items[x.parent].deleted && items[x.parent].kind === 'project') proj[x.parent] = (proj[x.parent] || 0) + c;
      }
    });
    var list = function (o, f) { return Object.keys(o).map(function (k) { return f(k, o[k] / 100); }).sort(function (a, b) { return b.total - a.total; }); };
    return { from: from, to: to, income: inc / 100, expense: exp / 100, net: (inc - exp) / 100,
      buckets: buckets.map(function (b) { return { label: b.label, income: b.inc / 100, expense: b.exp / 100 }; }),
      byCat: list(cat, function (k, v) { return { category: k, total: v }; }), byProject: list(proj, function (k, v) { return { id: k, title: items[k].title, total: v }; }) };
  }
  /* معاملات تتكرر شهريًا بنفس الوصف والمبلغ: اقتراح فقط، لا يُنشأ شيء تلقائيًا */
  function detectRecurring(items, today) {
    var groups = Object.create(null), known = Object.create(null);
    live(items).forEach(function (x) {
      if (x.kind === 'bill') known[normalize(x.title)] = 1;
      if (x.kind !== 'expense' || !x.date) return;
      var k = normalize(x.title) + '|' + cents(x.amount);
      (groups[k] = groups[k] || []).push(x);
    });
    var out = [];
    Object.keys(groups).forEach(function (k) {
      var g = groups[k].sort(function (a, b) { return a.date < b.date ? -1 : 1; });
      if (g.length < 3 || known[normalize(g[0].title)]) return;
      var gaps = [], i;
      for (i = 1; i < g.length; i++) gaps.push((Date.parse(g[i].date) - Date.parse(g[i - 1].date)) / 86400000);
      var ok = gaps.every(function (d) { return d >= 25 && d <= 35; });
      if (!ok) return;
      var last = g[g.length - 1];
      out.push({ title: last.title, amount: last.amount, category: last.category || null, count: g.length, last: last.date, next: addMonths(last.date, 1) });
    });
    return out;
  }


  /* ---------- المشاريع (القسم 13): حقول إضافية تُنقّى هنا، وكل مشروع معزول بمعرّفه ---------- */
  function projectPatch(f) {
    var o = {}, t = function (v, n) { return cleanTitle(v).slice(0, n); };
    if ('desc' in f) o.desc = longText(f.desc, 2000) || null;
    if ('blockers' in f) o.blockers = longText(f.blockers, 1000) || null;
    if ('next' in f) o.next = t(f.next, 200) || null;
    if ('budget' in f) { var b = f.budget === null || f.budget === '' ? null : parseAmount(f.budget); if (f.budget !== null && f.budget !== '' && b === null) throw new Error('ميزانية المشروع: اكتب مبلغًا صحيحًا'); o.budget = b; }
    if (Array.isArray(f.links)) o.links = f.links.filter(function (l) { return l && validLink(l.url); }).slice(0, 30).map(function (l) { return { t: t(l.t, 80) || l.url.slice(0, 40), url: l.url }; });
    if (Array.isArray(f.decisions)) o.decisions = f.decisions.filter(function (d) { return d && t(d.text, 300) && typeof d.at === 'string' && d.at.length <= 40; }).slice(-60).map(function (d) { var r = { at: d.at, text: t(d.text, 300) }; if (t(d.why, 1)) r.why = t(d.why, 300); if (t(d.alt, 1)) r.alt = t(d.alt, 300); return r; });
    if (Array.isArray(f.people)) o.people = f.people.filter(function (d) { return d && t(d.name, 80); }).slice(0, 30).map(function (d) { return { name: t(d.name, 80), role: t(d.role, 60) || null, contact: t(d.contact, 120) || null }; });
    if (Array.isArray(f.stages)) o.stages = f.stages.filter(function (x) { return x && t(x.t, 120); }).slice(0, 30).map(function (x) { return { t: t(x.t, 120), done: !!x.done }; });
    return o;
  }
  /* ملخص مشروع واحد فقط: لا يقرأ إلا العناصر التي parent = معرّفه */
  function projectSummary(items, id, today) {
    var p = items[id]; if (!p || p.deleted || p.kind !== 'project') return null;
    var kids = live(items).filter(function (x) { return x.parent === id; });
    var tasks = kids.filter(function (x) { return x.kind === 'task' && !x.off; });
    var open = tasks.filter(function (x) { return x.status !== 'done'; });
    var done = tasks.length - open.length;
    var stg = p.stages || [], sd = stg.filter(function (x) { return x.done; }).length;
    var total = tasks.length + stg.length, dn = done + sd;
    var spent = 0, earned = 0;
    kids.forEach(function (x) { if (x.kind === 'expense') spent += cents(x.amount); else if (x.kind === 'income') earned += cents(x.amount); });
    var overdue = open.filter(function (x) { return x.date && x.date < today; }).length;
    var nxt = open.slice().sort(function (a, b) { return (a.date || '9') < (b.date || '9') ? -1 : 1; })[0];
    return { tasksTotal: tasks.length, tasksDone: done, open: open.length, overdue: overdue, pct: total ? Math.round(dn * 100 / total) : 0,
      spent: spent / 100, earned: earned / 100, budget: p.budget || null, left: p.budget ? (cents(p.budget) - spent) / 100 : null,
      over: !!(p.budget && spent > cents(p.budget)), next: p.next || (nxt ? nxt.title : null), status: p.status };
  }

  /* ---------- المشتريات (القسم 14): لا أسعار مخترعة؛ كل سعر مدخل بتاريخ تحقق ---------- */
  var PRICE_STALE_DAYS = 14;
  function candPatch(f) {
    var o = {}, t = function (v, n) { return cleanTitle(v).slice(0, n); };
    if ('price' in f) { var pr = f.price === null || f.price === '' ? null : parseAmount(f.price); if (f.price !== null && f.price !== '' && pr === null) throw new Error('اكتب سعرًا صحيحًا'); o.price = pr; }
    if ('priceDate' in f) o.priceDate = validDate(f.priceDate) ? f.priceDate : null;
    if ('store' in f) o.store = t(f.store, 80) || null;
    if ('link' in f) { if (f.link && !validLink(f.link)) throw new Error('الرابط يجب أن يبدأ بـ https://'); o.link = f.link || null; }
    if ('warranty' in f) o.warranty = t(f.warranty, 80) || null;
    if ('rating' in f) { var r = f.rating === '' || f.rating == null ? null : cleanNum(f.rating, 5); if (f.rating !== '' && f.rating != null && (r === null || r < 0 || r > 5)) throw new Error('التقييم من 0 إلى 5'); o.rating = r; }
    if ('specs' in f) o.specs = longText(f.specs, 600) || null;
    if ('pros' in f) o.pros = longText(f.pros, 300) || null;
    if ('cons' in f) o.cons = longText(f.cons, 300) || null;
    return o;
  }
  function needPatch(f) {
    var o = {}, t = function (v, n) { return cleanTitle(v).slice(0, n); };
    if ('budget' in f) { var b = f.budget === null || f.budget === '' ? null : parseAmount(f.budget); if (f.budget !== null && f.budget !== '' && b === null) throw new Error('الميزانية: اكتب مبلغًا صحيحًا'); o.budget = b; }
    if ('criteria' in f) o.criteria = longText(f.criteria, 600) || null;
    if ('chosen' in f) o.chosen = validId(f.chosen) ? f.chosen : null;
    if ('bought' in f) o.bought = validDate(f.bought) ? f.bought : null;
    if ('boughtExpense' in f) o.boughtExpense = validId(f.boughtExpense) ? f.boughtExpense : null;
    return o;
  }
  function priceAge(c, today) {
    if (c.price == null) return { state: 'none' };
    if (!c.priceDate) return { state: 'unverified' };
    var d = Math.round((Date.parse(today) - Date.parse(c.priceDate)) / 86400000);
    return { state: d > PRICE_STALE_DAYS ? 'stale' : 'fresh', days: d };
  }
  /* ترتيب المرشحين: يبرز الأرخص والأعلى تقييمًا من المدخلات فقط */
  function candList(items, needId, today) {
    var list = live(items).filter(function (x) { return x.kind === 'cand' && x.parent === needId; });
    var prices = list.filter(function (c) { return c.price != null; }).map(function (c) { return c.price; });
    var minP = prices.length ? Math.min.apply(null, prices) : null;
    var rated = list.filter(function (c) { return c.rating != null; }).map(function (c) { return c.rating; });
    var maxR = rated.length ? Math.max.apply(null, rated) : null;
    return list.sort(function (a, b) { return (a.price == null) - (b.price == null) || a.price - b.price; }).map(function (c) {
      return { item: c, age: priceAge(c, today), cheapest: minP !== null && c.price === minP && prices.length > 1, topRated: maxR !== null && c.rating === maxR && rated.length > 1 };
    });
  }


  /* ---------- المنزل والشؤون الشخصية (القسم 15) ---------- */
  var HTYPES = ['device', 'issue', 'warranty', 'maintenance', 'need', 'admin', 'family', 'contact'];
  function homePatch(f) {
    var o = {}, t = function (v, n) { return cleanTitle(v).slice(0, n); };
    if ('htype' in f) { if (HTYPES.indexOf(f.htype) === -1) throw new Error('اختر نوع العنصر'); o.htype = f.htype; }
    if ('interval' in f) { var iv = f.interval === '' || f.interval == null ? null : cleanNum(f.interval, 120); if (f.interval !== '' && f.interval != null && (iv === null || iv < 1)) throw new Error('الدورية بالأشهر: رقم من 1 إلى 120'); o.interval = iv ? Math.round(iv) : null; }
    if ('phone' in f) o.phone = t(f.phone, 40) || null;
    if ('note' in f) o.note = longText(f.note, 1000) || null;
    if ('where' in f) o.where = t(f.where, 80) || null;
    if ('last' in f) o.last = validDate(f.last) ? f.last : null;
    return o;
  }
  /* ما يستحق الانتباه خلال days يومًا أو فات موعده: لا يشمل المنتهي */
  function homeDue(items, today, days) {
    var lim = addDays(today, days || 30);
    return live(items).filter(function (x) { return x.kind === 'home' && x.status !== 'done' && ['warranty', 'maintenance', 'admin', 'family', 'issue'].indexOf(x.htype) !== -1 && (x.date ? x.date <= lim : x.htype === 'issue'); })
      .sort(function (a, b) { return (a.date || '0') < (b.date || '0') ? -1 : 1; }).map(function (x) { return { item: x, late: !!x.date && x.date < today, days: x.date ? Math.round((Date.parse(x.date) - Date.parse(today)) / 86400000) : null }; });
  }
  /* إنجاز صيانة دورية: يسجل آخر مرة ويحرّك الموعد؛ بدون دورية يصبح منتهيًا */
  function homeDone(x, today) {
    if (x.htype === 'maintenance' && x.interval) return { last: today, date: addMonths(today, x.interval) };
    return { status: 'done', last: today };
  }

  /* لا يُفرض تاريخ أو وقت؛ الموعد وحده يحتاج تاريخًا. */
  function makeItem(f, id, now) {
    var title = cleanTitle(f.title);
    if (!title) throw new Error('اكتب نصًا أولًا');
    var kind = ALL.indexOf(f.kind) !== -1 ? f.kind : 'inbox';
    var date = validDate(f.date) ? f.date : null;
    if (kind === 'event' && !date) throw new Error('الموعد يحتاج تاريخًا');
    var hval = null;
    if (kind === 'health') {
      if (!date) throw new Error('التاريخ مطلوب');
      if (!inList(HMETRICS, f.metric)) throw new Error('اختر نوع القياس');
      hval = f.value === '' || f.value == null ? null : cleanNum(f.value, 1000000);
      if (f.value !== '' && f.value != null && hval === null) throw new Error('اكتب رقمًا صحيحًا');
      if (hval === null && f.metric !== 'supplement' && !String(f.note || '').trim()) throw new Error('اكتب القيمة');
      if (f.metric === 'energy' && hval !== null && (hval < 1 || hval > 5)) throw new Error('الطاقة من 1 إلى 5');
    }
    var money = MONEY.indexOf(kind) !== -1, amount = null;
    if (money) {
      amount = parseAmount(f.amount);
      if (amount === null) throw new Error('اكتب مبلغًا صحيحًا');
      if (kind !== 'budget' && !date && !(kind === 'bill' && DEBT.test(f.btype))) throw new Error(kind === 'bill' ? 'حدد تاريخ الاستحقاق' : 'التاريخ مطلوب');
    }
    var item = { id: id, kind: kind, title: title, date: kind === 'budget' ? null : date,
      time: date && validTime(f.time) && STRUCT.indexOf(kind) === -1 && !money ? f.time : null,
      parent: PARENTED.indexOf(kind) !== -1 && validId(f.parent) && f.parent !== id ? f.parent : null,
      status: 'new', deleted: false, created: now, updated: now };
    if (kind === 'inbox' && KINDS.indexOf(f.suggest) > 0) item.suggest = f.suggest;
    if (validLink(f.link)) item.link = f.link;
    if (kind === 'job') {
      item.company = cleanTitle(f.company).slice(0, 120) || null;
      item.country = COUNTRIES.indexOf(f.country) !== -1 ? f.country : 'SA';
      item.stage = STAGES.indexOf(f.stage) !== -1 ? f.stage : 'saved';
      item.desc = longText(f.desc, 12000);
      item.history = (Array.isArray(f.history) ? f.history : []).filter(function (h) {
        return h && STAGES.indexOf(h.stage) !== -1 && typeof h.at === 'string' && h.at.length <= 40;
      }).slice(-60).map(function (h) { return { stage: h.stage, at: h.at }; });
      item.threads = (Array.isArray(f.threads) ? f.threads : []).filter(function (t) {
        return t && typeof t.id === 'string' && /^[A-Za-z0-9]{1,40}$/.test(t.id);
      }).slice(-20).map(function (t) { return { id: t.id, subject: cleanTitle(t.subject).slice(0, 200) }; });
    }
    if (kind === 'cv') item.text = longText(f.text, 30000);
    if (kind === 'task' || kind === 'goal' || kind === 'project') { if (inList(DOMAINS, f.domain) || /^x:\S.{0,29}$/.test(f.domain || '')) item.domain = f.domain; } /* x: مجال أضافه المستخدم باسمه */
    if (kind === 'task' && (f.priority === 'high' || f.priority === 'low')) item.priority = f.priority;
    if (kind === 'project') Object.assign(item, projectPatch(f));
    if (kind === 'cand') {
      if (!item.parent) throw new Error('المرشح يحتاج حاجة شراء');
      Object.assign(item, candPatch(f));
    }
    if (kind === 'need') Object.assign(item, needPatch(f));
    if (kind === 'home') { if (!f.htype) throw new Error('اختر نوع العنصر'); Object.assign(item, homePatch(f)); }
    if (kind === 'goal') {
      if (inList(HORIZONS, f.horizon)) item.horizon = f.horizon;
      if (inList(MEASURES, f.measure) && f.measure !== 'tasks') item.measure = f.measure;
      var tg = cleanNum(f.target, 1e9); if (tg) item.target = tg;
      var cu = cleanNum(f.current, 1e9); if (cu !== null && cu > 0) item.current = cu;
      var un = cleanTitle(f.unit).slice(0, 20); if (un) item.unit = un;
      if (Array.isArray(f.stages)) item.stages = f.stages.filter(function (x) { return x && cleanTitle(x.t); }).slice(0, 30).map(function (x) { return { t: cleanTitle(x.t).slice(0, 120), done: x.done === true }; });
      if (Array.isArray(f.checks)) item.checks = f.checks.filter(validDate).slice(-120);
      if (Array.isArray(f.notes)) item.notes = f.notes.filter(function (n) { return n && typeof n.at === 'string' && n.at.length <= 40 && typeof n.text === 'string'; }).slice(-50).map(function (n) { return { at: n.at, text: n.text.slice(0, 300) }; });
    }
    if (kind === 'health') {
      item.metric = f.metric; item.value = hval; item.source = 'manual';
      var note = longText(f.note, 300); if (note) item.note = note;
    }
    if (money) {
      item.amount = amount;
      item.category = cleanTitle(f.category).slice(0, 40) || null;
      if (kind === 'bill') {
        item.repeat = f.repeat === 'monthly' || f.repeat === 'yearly' ? f.repeat : 'none';
        if (/^(?:subscription|installment|debt|owed)$/.test(f.btype)) item.btype = f.btype; if (DEBT.test(f.btype)) item.repeat = 'none';
        if (f.btype === 'installment') {
          var tt = cleanNum(f.total, 600); if (tt && tt >= 1) item.total = Math.round(tt);
          var pd = cleanNum(f.paid, 600); item.paid = pd ? Math.round(pd) : 0;
          if (item.total && item.repeat === 'none') item.repeat = 'monthly';
        }
      }
    }
    return EXTFN ? EXTFN(item, f) : item;
  }

  function convert(item, kind, date, now) {
    var d = validDate(date) ? date : item.date;
    if (kind === 'event' && !d) throw new Error('الموعد يحتاج تاريخًا: اختر التاريخ ثم حوّله');
    var next = Object.assign({}, item, { kind: kind, date: d || null, time: d && STRUCT.indexOf(kind) === -1 ? item.time : null,
      parent: kind === 'task' || kind === 'project' ? item.parent || null : null, updated: now });
    delete next.suggest;
    return next;
  }

  /* الإجراء = قائمة تغييرات {id, before, after}. التراجع يعكسها. */
  function apply(items, changes) {
    var out = Object.assign({}, items);
    changes.forEach(function (c) { if (c.after) out[c.id] = c.after; else delete out[c.id]; });
    return out;
  }
  function invert(items, changes) {
    for (var i = 0; i < changes.length; i++) {
      var c = changes[i], cur = items[c.id];
      if (c.after && (!cur || cur.updated !== c.after.updated)) return null; /* تغيّر بعد الإجراء */
    }
    return changes.map(function (c) {
      var after = c.before;
      /* التراجع عن الإضافة ينقل للمحذوفات ولا يمحو */
      if (!after) after = Object.assign({}, c.after, { deleted: true });
      return { id: c.id, before: c.after, after: after };
    });
  }
  function trimLog(log, max, bytes) {
    var out = log.slice(-max);
    while (out.length > 1 && JSON.stringify(out).length > bytes) out.shift();
    return out;
  }

  function live(items) {
    return Object.keys(items).map(function (k) { return items[k]; }).filter(function (x) { return !x.deleted; });
  }
  function byWhen(a, b) {
    var x = (a.date || '9999-99-99') + (a.time || '99:99') + a.created;
    var y = (b.date || '9999-99-99') + (b.time || '99:99') + b.created;
    return x < y ? -1 : x > y ? 1 : 0;
  }
  function dashboard(items, today) {
    var all = live(items);
    var tasks = all.filter(function (x) { return x.kind === 'task' && x.status !== 'done'; }).sort(byWhen);
    var events = all.filter(function (x) { return x.kind === 'event' && x.status !== 'done'; }).sort(byWhen);
    return {
      overdue: tasks.filter(function (x) { return x.date && x.date < today && x.status !== 'deferred'; }),
      today: events.concat(tasks).filter(function (x) { return x.date === today; }).sort(byWhen),
      upcoming: events.concat(tasks).filter(function (x) { return x.date && x.date > today && x.date <= addDays(today, 7); }).sort(byWhen),
      open: tasks.filter(function (x) { return !x.date && x.status !== 'deferred'; }),
      inbox: all.filter(function (x) { return x.kind === 'inbox'; }).length,
      bills: upcomingBills(items, today, 7)
    };
  }

  /* رد المساعد غير موثوق: يُفحص قبل أي تنفيذ.
     الإضافة الصريحة تُنفَّذ، غير الصريحة تذهب للوارد، وأي تعديل على الموجود ينتظر التأكيد. */
  function plan(reply, items) {
    var out = { reply: '', add: [], confirm: [], skipped: 0 };
    if (!reply || typeof reply !== 'object') return out;
    out.reply = typeof reply.reply === 'string' ? reply.reply.slice(0, 2000) : '';
    var list = Array.isArray(reply.actions) ? reply.actions.slice(0, 20) : [];
    list.forEach(function (a) {
      if (!a || typeof a !== 'object') { out.skipped++; return; }
      if (a.type === 'add') {
        var title = cleanTitle(a.title);
        if (!title || KINDS.indexOf(a.kind) === -1) { out.skipped++; return; }
        var date = validDate(a.date) ? a.date : null;
        var f = { kind: a.kind, title: title, date: date, time: validTime(a.time) ? a.time : null };
        if (a.explicit !== true || (a.kind === 'event' && !date)) {
          if (a.kind !== 'inbox') f.suggest = a.kind;
          f.kind = 'inbox';
        }
        out.add.push(f);
        return;
      }
      var cur = Object.prototype.hasOwnProperty.call(items, a.id) ? items[a.id] : null;
      if (!cur || cur.deleted || MONEY.indexOf(cur.kind) !== -1) { out.skipped++; return; }
      if (a.type === 'complete' && cur.kind !== 'inbox') out.confirm.push({ type: 'complete', id: a.id });
      else if (a.type === 'delete') out.confirm.push({ type: 'delete', id: a.id });
      else if (a.type === 'reschedule' && validDate(a.date))
        out.confirm.push({ type: 'reschedule', id: a.id, date: a.date, time: validTime(a.time) ? a.time : cur.time });
      else out.skipped++;
    });
    return out;
  }
  function confirmed(cur, a, now) {
    var patch = { updated: now };
    if (a.type === 'complete') patch.status = 'done';
    if (a.type === 'delete') patch.deleted = true;
    if (a.type === 'reschedule') { patch.date = a.date; patch.time = a.time || null; }
    return Object.assign({}, cur, patch);
  }

  /* الاستيراد يضيف الناقص فقط؛ لا يكتب فوق الموجود ولا يحذف. */
  function parseBackup(text, items) {
    var data;
    try { data = JSON.parse(text); } catch (e) { throw new Error('النص ليس نسخة احتياطية صالحة'); }
    if (!data || data.app !== 'OSAI' || !Array.isArray(data.items)) throw new Error('هذه ليست نسخة OSAI احتياطية');
    var add = [], seen = Object.create(null);
    data.items.forEach(function (x) {
      if (!x || typeof x.id !== 'string' || !/^[A-Za-z0-9_-]{1,64}$/.test(x.id)) return;
      if (seen[x.id] || Object.prototype.hasOwnProperty.call(items, x.id)) return;
      if (!cleanTitle(x.title) || ALL.indexOf(x.kind) === -1) return;
      if (x.kind === 'event' && !validDate(x.date)) return;
      var it;
      try { it = makeItem(x, x.id, typeof x.created === 'string' ? x.created : new Date().toISOString()); } catch (e) { return; }
      seen[x.id] = 1;
      it.status = STATUSES.indexOf(x.status) !== -1 ? x.status : 'new';
      it.deleted = x.deleted === true;
      it.updated = typeof x.updated === 'string' ? x.updated : it.created;
      add.push(it);
    });
    return add;
  }

  /* التقدم = المهام المنجزة من المهام المرتبطة. الهدف يحسب مهامه المباشرة ومهام مشاريعه. */
  function progress(items, id) {
    var all = live(items), ids = [id];
    all.forEach(function (x) { if (x.kind === 'project' && x.parent === id) ids.push(x.id); });
    var kids = all.filter(function (x) { return x.kind === 'task' && !x.off && ids.indexOf(x.parent) !== -1; });
    var done = kids.filter(function (x) { return x.status === 'done'; }).length;
    return { done: done, total: kids.length, pct: kids.length ? Math.round(done * 100 / kids.length) : 0 };
  }
  function parents(items, kind) {
    var want = kind === 'project' ? ['goal'] : kind === 'task' ? ['goal', 'project'] : [];
    return live(items).filter(function (x) { return want.indexOf(x.kind) !== -1 && x.status !== 'done'; }).sort(byWhen);
  }
  function titleOf(items, id) {
    var x = id && Object.prototype.hasOwnProperty.call(items, id) ? items[id] : null;
    return x && !x.deleted ? x.title : null;
  }


  /* ---------- قارئ الأوامر العربية (بدون API): يعمل فقط عند وجود كلمة نوع صريحة ---------- */
  function A(w) { return w.replace(/ا/g, '[اأإآ]').replace(/ه/g, '[هة]').replace(/ي/g, '[يى]'); }
  var CMD_KINDS = [
    ['task', ['ذكرني', 'مهمة', 'مهام']], ['event', ['موعد', 'اجتماع']], ['expense', ['مصروف', 'صرفت', 'دفعت', 'اشتريت']],
    ['income', ['دخل', 'استلمت', 'حصلت', 'راتب']], ['bill', ['التزام', 'فاتورة']], ['goal', ['هدف']], ['project', ['مشروع']], ['inbox', ['فكرة', 'ملاحظة', 'وارد']]
  ];
  var WEEKDAYS = [['الاحد', 0], ['الاثنين', 1], ['الثلاثاء', 2], ['الاربعاء', 3], ['الخميس', 4], ['الجمعة', 5], ['السبت', 6]];
  var CAT_WORDS = { 'طعام': ['قهوه', 'اكل', 'غداء', 'عشاء', 'فطور', 'مطعم', 'بقاله', 'سوبرماركت'], 'مواصلات': ['بنزين', 'تاكسي', 'اوبر', 'كريم', 'مواصلات', 'باص'],
    'فواتير': ['فاتوره', 'كهرباء', 'انترنت', 'اشتراك', 'جوال'], 'تسوق': ['تسوق', 'ملابس'], 'صحة': ['دواء', 'صيدليه', 'دكتور', 'مستشفي'], 'ترفيه': ['سينما', 'لعبه', 'ترفيه'], 'تعليم': ['كتاب', 'دوره', 'تعليم'] };
  var CAT2 = { 'طعام': 'شاي عصير خبز عيش لحم دجاج فراخ خضار فواكه فاكهه كشري شاورما بيتزا برجر حلويات سناك فول طعميه كافيه كوفي جبنه بيض رز حليب لبن مويه سمك', 'مواصلات': 'مترو قطار موقف ميكروباص تذكره ديزل اندرايف سياره مواقف', 'منزل': 'سباك كهربائي نجار نقاش ايجار غاز منظفات اثاث بواب', 'فواتير': 'نت رصيد شحن باقه', 'صحة': 'علاج كشف تحاليل اشعه بروتين جيم نادي اسنان عياده', 'تسوق': 'حذاء جزمه تيشيرت بنطلون قميص عطر امازون نون', 'ترفيه': 'نتفلكس بلايستيشن العاب', 'تعليم': 'كورس جامعه دروس درس' };
  Object.keys(CAT2).forEach(function (c) { CAT2[c] = CAT2[c].split(' '); });
  function catOf(title) {
    var nt = normalize(title), c = Object.keys(CAT_WORDS).filter(function (k) { return CAT_WORDS[k].some(function (w) { return nt.indexOf(w) !== -1; }); })[0]; if (c) return c;
    var w = nt.split(/[^a-z0-9\u0621-\u064a]+/).map(function (x) { return [x, x.replace(/^(?:وال|بال|لل|ال|و|ب|ل)(?=.{2,})/, '')]; });
    return Object.keys(CAT2).filter(function (k) { return w.some(function (q) { return CAT2[k].indexOf(q[0]) !== -1 || CAT2[k].indexOf(q[1]) !== -1; }); })[0] || '';
  }
  var MONTHS = [[1, ['يناير', 'كانون الثاني']], [2, ['فبراير', 'شباط']], [3, ['مارس', 'اذار']], [4, ['ابريل', 'نيسان']], [5, ['مايو', 'ايار']], [6, ['يونيو', 'حزيران']], [7, ['يوليو', 'تموز']],
    [8, ['اغسطس', 'اب']], [9, ['سبتمبر', 'ايلول']], [10, ['اكتوبر', 'تشرين الاول']], [11, ['نوفمبر', 'تشرين الثاني']], [12, ['ديسمبر', 'كانون الاول']]];
  var MONTH_RE = MONTHS.map(function (m) { return m[1].map(function (n) { return A(n).replace(/ /g, '\\s+'); }).join('|'); }).join('|');
  function monthOf(name) {
    var n = normalize(name).replace(/\s+/g, ' ');
    for (var i = 0; i < MONTHS.length; i++) if (MONTHS[i][1].some(function (x) { return normalize(x) === n; })) return MONTHS[i][0];
    return 0;
  }
  /* أي رقم في الجملة هو المبلغ؟ العدد («3 كتب») غير السعر («ب 150»). إذا لم يتضح لا نخمّن. */
  var NCUR = /^(?:جنيه|جنيها|جنيهات|ج|ريال|ريالا|ريالات|دولار|دولارات|درهم|egp|sar|usd|ر\.?س)$/i;
  var NUNIT = /^(?:كيلو|كجم|جرام|جم|غرام|لتر|متر|امتار|طن|حبه|حبات|حبايه|علبه|علب|قطعه|قطع|كيس|اكياس|كرتونه|كراتين|دسته|زجاجه|زجاجات|ازازه|ازايز|رغيف|ارغفه|كوب|اكواب|كوبايه|طبق|اطباق|وجبه|وجبات|ساندوتش|ساندوتشات|كتاب|كتب|قلم|اقلام|كشكول|كشاكيل|قميص|قمصان|تيشيرت|تيشيرتات|بنطلون|بنطلونات|جزمه|جزم|حذاء|احذيه|تذكره|تذاكر|لمبه|لمبات|بطاريه|بطاريات|ساعه|ساعات|دقيقه|دقايق|يوم|ايام|ليله|ليالي|اسبوع|اسابيع|شهر|شهور|اشهر|سنه|سنين|سنوات|مره|مرات|شخص|اشخاص|افراد|نفر|انفار|عمال)$/;
  var NMARK = /^(?:ب|بـ|بمبلغ|مبلغ|بسعر|سعره|سعرها|سعرهم|بقيمه|قيمته|قيمتها|قيمتهم|بثمن|بتمن|تمنه|تمنها|ثمنه|ثمنها)$/;
  var NEACH = /(?:^| )(?:ل?كل (?:واحد|واحده|وحده|حبه|قطعه|شخص|فرد|عامل)|للشخص|للفرد|للعامل|الواحد|الواحده|الوحده|للواحد|للواحده|للوحده|للحبه|الحبه|للقطعه|القطعه|للكيلو|الكيلو|للتر|اللتر|للمتر|المتر)(?= |$)/;
  function pickAmount(text) {
    var W = String(text).trim().split(/\s+/), K = W.map(normalize), C = [], i;
    for (i = 0; i < W.length; i++) {
      var m = /^(ب\u0640?)?(\d[\d,]*(?:\.\d{1,2})?)(ج|جنيه|ريال)?$/.exec(W[i]); if (!m) continue;
      var v = parseAmount(m[2]); if (!v) continue;
      if (!m[1] && !m[3] && /^(?:الساعه|رقم|شارع)$/.test(K[i - 1] || '')) continue;
      var from = i, to = i, next = K[i + 1] || '';
      var big = /^(?:الف|الاف)$/.test(next); if (big) { v *= 1000; to = i + 1; if (/^و(?:نص|نصف)$/.test(K[to + 1] || '')) { v += 500; to++; } else if (K[to + 1] === 'وربع') { v += 250; to++; } next = K[to + 1] || ''; }
      var frac = /^و(?:نص|نصف)$/.test(next) ? .5 : next === 'وربع' ? .25 : 0; if (!big && frac) { v += frac; to++; next = K[to + 1] || ''; }
      var cur = !!m[3] || big || NCUR.test(next); if (NCUR.test(next)) { to++; }
      var b = i - 1; if (/^(?:حوالي|تقريبا|حدود|بحدود)$/.test(K[b] || '')) b--;
      var mark = !!m[1] || NMARK.test(K[b] || ''); if (!m[1] && mark) from = b;
      C.push({ v: v, from: from, to: to, cur: cur, mark: mark, unit: !cur && !mark && NUNIT.test(next), each: NEACH.test(' ' + K.slice(Math.max(0, i - 3), i).join(' ') + ' ') || NEACH.test(' ' + K.slice(to + 1, to + 4).join(' ') + ' ') });
    }
    if (!C.length) return null;
    var priced = C.filter(function (c) { return c.cur || c.mark; }), pick = null, value = 0;
    if (priced.length === 1) pick = priced[0];
    else if (priced.length > 1) { var withCur = priced.filter(function (c) { return c.cur; }); if (withCur.length === 1) pick = withCur[0]; }
    else { var plain = C.filter(function (c) { return !c.unit; });
      if (plain.length > 1) { var big2 = plain.filter(function (c) { return c.v >= 20 || c.to === W.length - 1; }); if (big2.length === 1 && big2[0].v >= 20 && plain.every(function (c) { return c === big2[0] || c.v <= 10; })) plain = big2; }
      if (plain.length === 1) pick = plain[0]; else if (C.length === 1 && C[0].v >= 20) pick = C[0]; }
    if (!pick) return { amount: null };
    value = pick.v;
    if (pick.each) {
      /* سعر الوحدة × العدد: حساب مباشر من كلامك */
      var q = C.filter(function (c) { return c !== pick; }); if (q.length > 1) return { amount: null };
      if (q.length === 1) value = q[0].v * pick.v;
      return { amount: parseAmount(value), rest: W.join(' ') };
    }
    return { amount: parseAmount(value), rest: W.slice(0, pick.from).concat(W.slice(pick.to + 1)).join(' ') };
  }
  function parseCommand(text, today) {
    var s = normalize(text).length ? String(text).replace(/[\u064B-\u0652\u0670\u0640]/g, '').replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); }).replace(/[۰-۹]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); }).replace(/[\u066B]/g, '.').replace(/\s+/g, ' ').trim() : '';
    if (!s) return null;
    /* علامات الترقيم من الإملاء الصوتي (اليوم.) تكسر مطابقة التاريخ */
    s = s.replace(/[.!؟?،,؛;]+(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim();
    if (!s) return null;
    /* كلمات حشو في أول الجملة: "حاجة لازم أكلم السباك" */
    var FILL = new RegExp('^(?:' + ['انا', 'حاجه', 'شغله', 'شي', 'شيء', 'موضوع', 'في', 'فيه', 'هناك', 'عندي', 'عندنا', 'عشان', 'يعني', 'طيب', 'ممكن', 'بس'].map(A).join('|') + ')\\s+(?=\\S)');
    for (var fi = 0; fi < 3 && FILL.test(s) && !/^(?:عندي|عندنا)\s+(?:موعد|اجتماع|مصروف|هدف|مشروع)/.test(s); fi++) s = s.replace(FILL, '');
    var rest = s.replace(new RegExp('^' + A('اضف') + '(?:ي)?\\s+(?:لي\\s+)?'), '').replace(new RegExp('^(?:' + A('عندي') + '|' + A('لدي') + '|' + A('عندنا') + ')\\s+(?=\\S)'), ''), kind = null, kw = '', m;
    for (var i = 0; i < CMD_KINDS.length && !kind; i++) {
      for (var j = 0; j < CMD_KINDS[i][1].length; j++) {
        m = new RegExp('^' + A(CMD_KINDS[i][1][j]) + '(?=\\s|$|[:،,])').exec(rest);
        if (m) { kind = CMD_KINDS[i][0]; kw = CMD_KINDS[i][1][j]; rest = rest.slice(m[0].length).replace(/^[\s:،,]+/, ''); if (kind === 'task' && CMD_KINDS[i][1][j] === 'ذكرني') rest = rest.replace(new RegExp('^(?:' + A('ان') + '|ب(?=\\s))\\s*'), ''); break; }
      }
    }
    var inferred = false, htype = '';
    if (!kind) {
      var has = function (list) { return list.some(function (w) { return new RegExp('(?:^|\\s)' + A(w) + '(?=\\s|$)').test(rest); }); };
      var firstNum = /(?:^|\s)(\d[\d,]*(?:\.\d+)?)(?=\s|$)/.exec(rest), num = firstNum ? parseFloat(firstNum[1].replace(/,/g, '')) : null;
      /* صحة: رقم + فعل واضح، تُسجَّل لليوم */
      var HV = [['weight', ['وزني', 'وزنت'], 'الوزن'], ['sleep', ['نمت'], 'النوم'], ['water', ['شربت'], 'الماء'], ['steps', ['مشيت'], 'الخطوات'], ['workout', ['تمرنت', 'تمرنت'], 'التمرين']];
      for (var hv = 0; hv < HV.length && !kind; hv++) {
        if (num !== null && has(HV[hv][1]) && (HV[hv][0] !== 'water' || /لتر|لترات/.test(rest))) return { kind: 'health', metric: HV[hv][0], value: String(num), date: today, title: HV[hv][2] };
      }
      /* مال: فعل صرف أو قبض في أي مكان من الجملة مع رقم */
      var EXPV = ['دفعت', 'صرفت', 'اشتريت', 'سددت', 'حاسبت'], INCV = ['استلمت', 'قبضت', 'حصلت', 'جاني', 'وصلني'];
      var mv = null;
      EXPV.concat(INCV).some(function (w) { var r = new RegExp('(?:^|\\s)' + A(w) + '(?=\\s|$)').exec(rest); if (r) { mv = { w: w, r: r, k: EXPV.indexOf(w) !== -1 ? 'expense' : 'income' }; return true; } return false; });
      if (mv && num !== null) { kind = mv.k; inferred = true; kw = mv.w; rest = (rest.slice(0, mv.r.index) + ' ' + rest.slice(mv.r.index + mv.r[0].length)).replace(/\s+/g, ' ').trim().replace(/^(?:على)\s+(?:انك|انه)\s+/, ''); }
      /* احتياج شراء: ابغى/محتاج + اشتري */
      var nm = !kind && new RegExp('^(?:' + ['ابغى', 'ابغي', 'ابغا', 'ابي', 'محتاج', 'لازم', 'نفسي', 'ودي', 'بدي', 'عايز', 'عاوز', 'داير'].map(A).join('|') + ')\\s+(?:ان\\s+)?(?:' + ['اشتري', 'اشتر', 'اجيب', 'اشترى'].map(A).join('|') + ')\\s+(?=\\S)').exec(rest);
      if (nm) { kind = 'need'; inferred = true; rest = rest.slice(nm[0].length); }
    }
    if (!kind) {
      /* نية صريحة بالصياغة: لازم / ابغى / محتاج ... = مهمة */
      var im = new RegExp('^(?:' + ['لازم', 'يجب', 'ضروري', 'ابغى', 'ابغي', 'ابغا', 'ابي', 'ودي', 'نفسي', 'بدي', 'عايز', 'عاوز', 'داير', 'محتاج', 'لا تنسى', 'ما انسى', 'خلني', 'لازم انا'].map(A).join('|') + ')\\s+(?=\\S)').exec(rest);
      var EV = ['اجتماع', 'موعد', 'مقابله', 'حجز', 'زياره', 'رحله', 'سفر', 'مناسبه', 'عزيمه', 'حفله', 'محاضره', 'امتحان', 'اختبار', 'مباراه', 'مقابلة'];
      var hasW = function (list) { return list.some(function (w) { return new RegExp('(?:^|\\s)' + A(w) + '(?=\\s|$)').test(rest); }); };
      var DEV = ['الغساله', 'غساله', 'الثلاجه', 'ثلاجه', 'التكييف', 'تكييف', 'المكيف', 'مكيف', 'السخان', 'سخان', 'الفرن', 'البوتاجاز', 'الشفاط', 'التلفزيون', 'الشاشه', 'الراوتر', 'المضخه', 'الحنفيه', 'الصنبور', 'الباب', 'المصباح', 'الكهرباء', 'الحمام', 'المطبخ', 'البيت', 'المنزل', 'الشقه', 'المروحه', 'الميكرويف'];
      var PROB = ['خربان', 'خربانه', 'خربت', 'خرب', 'عطلان', 'معطل', 'معطله', 'تعطل', 'تعطلت', 'عطل', 'مكسور', 'مكسوره', 'يسرب', 'تسريب', 'بايظ', 'بايظه', 'طفت', 'مو شغال', 'ما تشتغل', 'ما يشتغل', 'ما تبرد', 'ما يبرد'];
      if (im) { kind = 'task'; inferred = true; rest = rest.slice(im[0].length).replace(new RegExp('^(?:' + A('ان') + ')\\s+'), ''); }
      else if (hasW(['ضمان']) && hasW(DEV.concat(['الجهاز', 'جهاز']))) { kind = 'home'; htype = 'warranty'; inferred = true; }
      else if (hasW(PROB) && hasW(DEV)) { kind = 'home'; htype = 'issue'; inferred = true; }
      else if (hasW(['صيانه', 'صيانة']) && hasW(DEV)) { kind = 'home'; htype = 'maintenance'; inferred = true; }
      else if (new RegExp('^(?:' + ['اتصل', 'كلم', 'راسل', 'ارسل', 'ابعث', 'راجع', 'جدد', 'سدد', 'تابع', 'خلص', 'رتب', 'جهز'].map(A).join('|') + ')\\s+(?=\\S)').test(rest)) { kind = 'task'; inferred = true; }
      else if (EV.some(function (w) { return new RegExp('(?:^|\\s)' + A(w) + '(?=\\s|$)').test(rest); })) { kind = 'event'; inferred = true; }
      else return null;
    }
    if (['اجتماع', 'فاتورة', 'راتب'].indexOf(kw) !== -1) rest = (kw + ' ' + rest).trim();
    var date = '', time = '', end = '', amount = null, unsure = false, amb = null, out = rest, t0 = today;
    /* التاريخ */
    var dm = [
      [new RegExp('(?:^|\\s)' + A('بعد') + '\\s+(?:' + A('بكره') + '|' + A('غدا') + '|' + A('غد') + ')(?=\\s|$)'), function () { return addDays(t0, 2); }],
      [new RegExp('(?:^|\\s)(?:' + A('بكره') + '|' + A('غدا') + '|' + A('غدا') + '|' + A('غد') + ')(?=\\s|$)'), function () { return addDays(t0, 1); }],
      [new RegExp('(?:^|\\s)(?:' + A('اليوم') + '|' + A('الليله') + ')(?=\\s|$)'), function () { return t0; }],
      [/(?:^|\s)بعد\s+(\d{1,3})\s+(?:ايام|أيام|يوم)(?=\s|$)/, function (x) { return addDays(t0, +x[1]); }],
      [/(?:^|\s)(\d{4}-\d{2}-\d{2})(?=\s|$)/, function (x) { return validDate(x[1]) ? x[1] : ''; }],
      [new RegExp('(?:^|\\s)(?:' + A('يوم') + '\\s+)?(\\d{1,2})\\s+(?:' + A('من') + '\\s+)?(' + MONTH_RE + ')(?:\\s+(\\d{4}))?(?=\\s|$)'), function (x) {
        var mo = monthOf(x[2]); if (!mo) return '';
        var y = x[3] ? +x[3] : +t0.slice(0, 4), c = y + '-' + pad(mo) + '-' + pad(+x[1]);
        if (!validDate(c)) return '';
        if (!x[3] && c < t0) c = (y + 1) + '-' + pad(mo) + '-' + pad(+x[1]);
        return validDate(c) ? c : '';
      }],
      [/(?:^|\s)(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?(?=\s|$)/, function (x) {
        var y = x[3] ? +x[3] : +t0.slice(0, 4), c = y + '-' + pad(+x[2]) + '-' + pad(+x[1]);
        if (!validDate(c)) return '';
        if (!x[3] && c < t0) c = (y + 1) + '-' + pad(+x[2]) + '-' + pad(+x[1]);
        return validDate(c) ? c : '';
      }]
      ,[new RegExp('(?:^|\\s)' + A('يوم') + '\\s+(\\d{1,2})(?=\\s|$)'), function (x) {
        var n = +x[1]; if (n < 1 || n > 31) return '';
        for (var k = 0; k < 4; k++) { var b = addMonths(t0.slice(0, 8) + '01', k).slice(0, 8) + pad(n); if (validDate(b) && b >= t0) return b; }
        return '';
      }],
      [new RegExp('(?:^|\\s)' + A('بعد') + '\\s+(' + A('اسبوعين') + '|' + A('اسبوع') + '|' + A('شهرين') + '|' + A('شهر') + '|' + A('يومين') + ')(?=\\s|$)'), function (x) {
        var n = normalize(x[1]); return n === 'يومين' ? addDays(t0, 2) : n === 'اسبوع' ? addDays(t0, 7) : n === 'اسبوعين' ? addDays(t0, 14) : addMonths(t0, n === 'شهر' ? 1 : 2);
      }],
      [new RegExp('(?:^|\\s)(?:' + A('اخر') + '|' + A('نهايه') + ')\\s+(?:' + A('الشهر') + '|' + A('هالشهر') + ')(?=\\s|$)'), function () { return addDays(addMonths(t0.slice(0, 8) + '01', 1), -1); }]
    ];
    for (var d = 0; d < dm.length && !date; d++) { m = dm[d][0].exec(out); if (m) { var v = dm[d][1](m); if (v) { date = v; out = out.replace(m[0], ' '); } } }
    if (!date) {
      for (var w = 0; w < WEEKDAYS.length && !date; w++) {
        m = new RegExp('(?:^|\\s)(?:' + A('يوم') + '\\s+)?' + A(WEEKDAYS[w][0]) + '(\\s+(?:' + A('القادم') + '|' + A('الجاي') + '))?(?=\\s|$)').exec(out);
        if (m) {
          var p = t0.split('-'), dow = new Date(+p[0], +p[1] - 1, +p[2], 12).getDay(), diff = (WEEKDAYS[w][1] - dow + 7) % 7; if (m[1] && !diff) diff = 7;
          if (diff && /^(?:صرفت|دفعت|اشتريت|استلمت|حصلت)$/.test(kw)) diff -= 7;
          date = addDays(t0, diff); out = out.replace(m[0], ' ');
        }
      }
    }
    /* الوقت: يُحفظ فقط إذا لم يكن ملتبسًا بين الصباح والمساء */
    var PM = '(?:' + A('مساء') + '|' + A('مساءا') + '|' + A('عصرا') + '|' + A('العصر') + '|' + A('ليلا') + '|' + A('الليل') + '|' + A('المغرب') + '|م)', AM = '(?:' + A('صباحا') + '|' + A('الصبح') + '|' + A('الصباح') + '|' + A('فجرا') + '|' + A('الفجر') + '|ص)', NOON = '(?:' + A('ظهرا') + '|' + A('الظهر') + ')';
    var ANY = PM + '|' + AM + '|' + NOON, money = kind === 'expense' || kind === 'income' || kind === 'bill';
    var half = function (h) { return !h ? '' : new RegExp('^' + PM + '$').test(h) ? 'pm' : new RegExp('^' + AM + '$').test(h) ? 'am' : 'noon'; };
    var to24 = function (h, k) { return k === 'pm' ? (h < 12 ? h + 12 : h) : k === 'am' ? (h === 12 ? 0 : h) : k === 'noon' ? (h < 11 ? h + 12 : h) : h; };
    var hm = function (h, mi) { return pad(h) + ':' + pad(mi); };
    var rg = null;
    if (!money) {
      /* «3 ونص العصر» ← «3:30 العصر» */
      out = out.replace(new RegExp('(^|\\s)(\\d{1,2})\\s+و\\s?(نصف|نص|ربع|ثلث|تلت)(?=\\s+(?:' + ANY + ')(?=\\s|$))', 'g'), function (x, sp, h, q) { return sp + h + ':' + ({ 'نصف': '30', 'نص': '30', 'ربع': '15', 'ثلث': '20', 'تلت': '20' })[q]; });
      /* «من 3 إلى 5 العصر»: بداية ونهاية */
      rg = new RegExp('(?:^|\\s)(?:' + A('من') + '\\s+)?(?:' + A('الساعه') + '\\s+)?(\\d{1,2})(?::(\\d{2}))?(?:\\s*(' + ANY + '))?(?:\\s+(?:' + A('الي') + '|' + A('لحد') + '|' + A('لغايه') + '|' + A('حتي') + '|لـ|ل)\\s*|\\s*[-–]\\s*)(?:' + A('الساعه') + '\\s+)?(\\d{1,2})(?::(\\d{2}))?(?:\\s*(' + ANY + '))?(?=\\s|$)').exec(out);
    }
    var timeish = rg && (rg[3] || rg[6] || /:|الساع/.test(rg[0].replace(/[أإآ]/g, 'ا')) || (kind === 'event' && !NUNIT.test(normalize(out.slice(rg.index + rg[0].length).trim().split(' ')[0] || ''))));
    if (timeish && +rg[1] <= 23 && +rg[4] <= 23 && +(rg[2] || 0) < 60 && +(rg[5] || 0) < 60) {
      var h1 = +rg[1], m1 = +(rg[2] || 0), h2 = +rg[4], m2 = +(rg[5] || 0), k1 = half(rg[3]), k2 = half(rg[6]), s1 = null, s2 = null;
      if (h1 > 12 || h2 > 12) { s1 = to24(h1, k1); s2 = to24(h2, k2); }
      else if (k2) { s2 = to24(h2, k2); if (k1) s1 = to24(h1, k1); else { var c1 = [h1 % 12 + 12, h1 % 12].filter(function (c) { return c * 60 + m1 < s2 * 60 + m2; }); s1 = c1.length ? c1[0] : to24(h1, k2); } }
      else if (k1) { s1 = to24(h1, k1); var c2 = [h2 % 12, h2 % 12 + 12].filter(function (c) { return c * 60 + m2 > s1 * 60 + m1; }); s2 = c2.length ? c2[0] : h2; }
      if (s1 === null) amb = { t: hm(h1, m1), e: hm(h2, m2), s: rg[0].trim() };
      else { time = hm(s1, m1); if (s2 * 60 + m2 > s1 * 60 + m1) end = hm(s2, m2); }
      /* المهمة ما لها وقت نهاية، فيبقى المدى في عنوانها */
      if (kind === 'event') out = out.replace(rg[0], ' ');
    }
    var tm = time || amb ? null : new RegExp('(?:^|\\s)(?:' + A('الساعه') + '\\s+)?(\\d{1,2})(?::(\\d{2}))?\\s*(' + ANY + ')?(?=\\s|$)').exec(out);
    if (tm && (/:/.test(tm[0]) || tm[3] || /الساع/.test(tm[0].replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه')))) {
      var h = +tm[1], mi = tm[2] ? +tm[2] : 0, hint = tm[3] || '', ok = mi < 60 && h <= 23;
      if (ok) {
        var kindHint = !hint ? '' : new RegExp('^' + PM + '$').test(hint) ? 'pm' : new RegExp('^' + AM + '$').test(hint) ? 'am' : 'noon';
        if (kindHint === 'pm') { if (h < 12) h += 12; } else if (kindHint === 'am') { if (h === 12) h = 0; } else if (kindHint === 'noon') { if (h < 11) h += 12; }
        else if (h >= 1 && h <= 12) { ok = false; amb = { t: pad(h) + ':' + pad(mi), s: tm[0].trim() }; }
        if (ok && h <= 23) { time = pad(h) + ':' + pad(mi); out = out.replace(tm[0], ' '); }
      }
    }
    /* المبلغ */
    if (money) {
      var pk = pickAmount(out);
      if (pk) { if (pk.amount) { amount = pk.amount; out = pk.rest; } else unsure = true; }
      out = out.replace(new RegExp('(?:^|\\s)(?:' + A('ريال') + '|ر\\.?\\s?س|SAR|' + A('دولار') + '|' + A('جنيه') + ')(?=\\s|$)', 'g'), ' ');
    }
    out = out.replace(/(?:^|\s)ب[ـ]?(?=\s|$)/g, ' ');
    var title = out.replace(/\s+/g, ' ').replace(/^[\s:،,\-]+|[\s:،,\-]+$/g, '').replace(/^(?:في|على|ب)\s+(?=\S)/, '').trim();
    var res = { kind: kind, title: title };
    if (kind === 'event' && !date) return inferred ? null : { kind: 'inbox', title: String(text).trim() };
    if (money && !amount && !unsure) return inferred ? null : { kind: 'inbox', title: String(text).trim() };
    if (kind === 'task' && inferred && !title) return null;
    if (!title && kind === 'event') { title = kw; res.title = title; }
    if (!title) { if (money) title = { expense: 'مصروف', income: 'دخل', bill: 'التزام' }[kind]; else return { kind: 'inbox', title: String(text).trim() }; res.title = title; }
    if (kind === 'home') res.htype = htype;
    if (amb && !time && (kind === 'task' || kind === 'event') && date) res.amb = amb;
    if (date && (kind === 'task' || kind === 'event' || kind === 'home' || money)) res.date = date;
    if (time && (kind === 'task' || kind === 'event') && date) res.time = time;
    if (end && kind === 'event' && date) res.end = end;
    if (money) {
      if (amount) res.amount = amount; else res.miss = ['amount'];
      res.category = catOf(title);
      if (kind === 'expense' || kind === 'income') { if (!res.date) res.date = today; }
    }
    return res;
  }


  /* ---------- الوظائف: مطابقة السيرة بالإعلان (بدون API) ---------- */
  var STOP = ('the and for with need we you your our are will this that from have has can able who all any per job role work team years year experience '
    + 'including include such using use other must should within strong good excellent knowledge skills skill ability required requirements preferred plus '
    + 'about into across based new more etc they their them his her its not but also well one two three over than may like what when where which '
    + 'في من على الى عن مع او و ثم ان كان تكون يكون هذا هذه ذلك التي الذي الذين لدى لدي عند كل اي غير بين حتى قد ما لا نحن انت سنوات سنه خبره '
    + 'مهارات مهاره القدره العمل وظيفه مطلوب يفضل المرشح الشركه فريق جيد ممتاز').split(' ');
  var SHORT_OK = ['ai', 'ml', 'bi', 'qa', 'ui', 'ux', 'hr', 'it', 'pm', 'c#', 'r', 'go', 'js', 'ts', 'qs', 'bim', 'plc', 'sql', 'aws', 'erp', 'sap', 'crm', 'cad', 'hse', 'ehs', 'kpi'];
  function tokens(text) {
    return normalize(text).split(/[^a-z0-9#+\u0621-\u064a]+/).filter(function (w) {
      if (!w || /^\d+$/.test(w)) return false;
      if (SHORT_OK.indexOf(w) !== -1) return true;
      return w.length >= 3 && STOP.indexOf(w) === -1;
    });
  }
  function stripAl(w) { return /^(ال|وال|بال|لل)[\u0621-\u064a]{3,}/.test(w) ? w.replace(/^(وال|بال|ال|لل)/, '') : w; }
  /* أهم كلمات الإعلان (الأكثر تكرارًا) وما يقابلها في السيرة. */
  function jobMatch(cv, desc, max) {
    var dt = tokens(desc), cvn = ' ' + tokens(cv).map(stripAl).join(' ') + ' ';
    if (!dt.length || cvn.length < 3) return null;
    var freq = {}, first = {}, keys = [];
    dt.forEach(function (w, i) { var k = stripAl(w); if (!freq[k]) { freq[k] = 0; first[k] = i; keys.push(k); } freq[k]++; });
    keys.sort(function (a, b) { return freq[b] - freq[a] || first[a] - first[b]; });
    keys = keys.slice(0, max || 30);
    var have = keys.filter(function (k) { return cvn.indexOf(' ' + k + ' ') !== -1 || (k.length >= 5 && cvn.indexOf(k) !== -1); });
    var missing = keys.filter(function (k) { return have.indexOf(k) === -1; });
    return { score: Math.round(have.length * 100 / keys.length), have: have, missing: missing };
  }
  var COUNTRY_INFO = {
    SA: { ar: 'السعودية', en: 'Saudi Arabia', indeed: 'sa', bayt: 'saudi-arabia' },
    AE: { ar: 'الإمارات', en: 'United Arab Emirates', indeed: 'ae', bayt: 'uae' },
    QA: { ar: 'قطر', en: 'Qatar', indeed: 'qa', bayt: 'qatar' }
  };
  /* روابط بحث جاهزة في المواقع نفسها؛ OSAI لا يقدّم ولا يسحب بيانات. */
  function jobLinks(title, code) {
    var c = COUNTRY_INFO[code], q = cleanTitle(title).slice(0, 100);
    if (!c || !q) return [];
    var e = encodeURIComponent(q), slug = encodeURIComponent(q.toLowerCase().replace(/\s+/g, '-'));
    return [
      { name: 'LinkedIn', url: 'https://www.linkedin.com/jobs/search/?keywords=' + e + '&location=' + encodeURIComponent(c.en) + '&f_TPR=r604800' },
      { name: 'Indeed', url: 'https://' + c.indeed + '.indeed.com/jobs?q=' + e + '&fromage=7' },
      { name: 'Bayt', url: 'https://www.bayt.com/en/' + c.bayt + '/jobs/' + slug + '-jobs/' },
      { name: 'Google', url: 'https://www.google.com/search?ibp=htl;jobs&q=' + encodeURIComponent(q + ' jobs ' + c.en) }
    ];
  }

  /* ---------- البريد: مسودة بصيغة RFC 2822 (لا إرسال من OSAI) ---------- */
  function oneLine(s, max) { return String(s == null ? '' : s).replace(/[\r\n]+/g, ' ').trim().slice(0, max || 998); }
  function b64(s) { return btoa(unescape(encodeURIComponent(s))); }
  function b64url(s) { return b64(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function encWord(s) { return /^[\x20-\x7e]*$/.test(s) ? s : '=?UTF-8?B?' + b64(s) + '?='; }
  function validEmails(s) {
    var list = oneLine(s, 2000).split(/[,;]+/).map(function (x) { return x.trim(); }).filter(Boolean);
    return list.length && list.every(function (x) { return /^(?:[^<>@\s]*<)?[^<>@\s]+@[^<>@\s]+\.[^<>@\s]+>?$/.test(x); }) ? list.join(', ') : null;
  }
  function draftRaw(d) {
    var to = validEmails(d.to);
    if (!to) throw new Error('اكتب بريد المستلم بشكل صحيح');
    var body = longText(d.body, 50000);
    if (!body) throw new Error('اكتب نص الرسالة');
    var h = ['To: ' + to, 'Subject: ' + encWord(oneLine(d.subject, 300)), 'MIME-Version: 1.0', 'Content-Type: text/plain; charset=UTF-8', 'Content-Transfer-Encoding: base64'];
    var ref = oneLine(d.inReplyTo, 500);
    if (/^<[^<>\s]+>$/.test(ref)) { h.push('In-Reply-To: ' + ref); h.push('References: ' + (/^(<[^<>\s]+>\s*)+$/.test(oneLine(d.references, 4000)) ? oneLine(d.references, 4000) + ' ' : '') + ref); }
    var enc = b64(body.replace(/\n/g, '\r\n')).replace(/.{76}/g, '$&\r\n');
    return b64url(h.join('\r\n') + '\r\n\r\n' + enc);
  }
  var api = { STAGES: STAGES, JOBS: JOBS, COUNTRY_INFO: COUNTRY_INFO, jobMatch: jobMatch, jobLinks: jobLinks, draftRaw: draftRaw, validLink: validLink, longText: longText, tokens: tokens, parseCommand: parseCommand, MONEY: MONEY, parseAmount: parseAmount, pickAmount: pickAmount, addMonths: addMonths, anchorDay: anchorDay, summary: summary, budgetStatus: budgetStatus,
    upcomingBills: upcomingBills, payBill: payBill, toCsv: toCsv, progress: progress, parents: parents, titleOf: titleOf, STATUSES: STATUSES, normalize: normalize, matches: matches, ymd: ymd, addDays: addDays,
    validDate: validDate, validTime: validTime, makeItem: makeItem, convert: convert, apply: apply,
    setExt: function (f) { EXTFN = f; }, normalize: normalize, byWhen: byWhen,
    invert: invert, trimLog: trimLog, live: live, byWhen: byWhen, dashboard: dashboard, plan: plan,
    confirmed: confirmed, parseBackup: parseBackup, DOMAINS: DOMAINS, HORIZONS: HORIZONS, MEASURES: MEASURES, HMETRICS: HMETRICS,
    guessDomain: guessDomain, guessPriority: guessPriority, catOf: catOf, moneyReport: moneyReport, homePatch: homePatch, homeDue: homeDue, homeDone: homeDone, HTYPES: HTYPES, projectPatch: projectPatch, projectSummary: projectSummary, candPatch: candPatch, needPatch: needPatch, candList: candList, priceAge: priceAge, detectRecurring: detectRecurring, goalProgress: goalProgress, streak: streak };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.OSAI = api;
})(this);
