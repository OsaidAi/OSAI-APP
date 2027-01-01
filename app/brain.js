/* OSAI brain: فهم السؤال والرد من بيانات المستخدم فقط. منطق خالص بلا واجهة ولا شبكة ولا تخزين.
   القاعدة: لا يخترع. كل رقم يرجع معه مصدره، وكل حذف أو إكمال أو تأجيل يرجع كطلب موافقة لا كتنفيذ. */
(function (root) {
  'use strict';
  function make(O, X) {
    var B = {}, N = O.normalize;
    var tidy = function (s) { return String(s).replace(/[.!؟?،,؛;:«»"]+/g, ' ').replace(/\s+/g, ' ').trim(); };
    var words = function (s) { return N(tidy(s)).split(' ').filter(Boolean); };
    var bare = function (w) { return w.replace(/^(?:وال|بال|لل|ال)(?=.{2,})/, ''); };
    var cents = function (n) { return Math.round(n * 100); };
    var num = function (n) { return new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 }).format(n); };
    var days = function (a, b) { return Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5); };
    var local = function (iso) { return iso ? O.ymd(new Date(iso)) : ''; };
    /* صيغة العدد العربية: مهمة، مهمتان، 3 مهام، 11 مهمة */
    var count = function (n, one, two, few) { return n === 1 ? one : n === 2 ? two : n >= 3 && n <= 10 ? n + ' ' + few : n + ' ' + one; };
    B.count = count;

    /* أسماء الأقسام كما ينطقها المستخدم */
    B.PLACES = [['today', ['الرييسيه', 'البدايه', 'home']], ['task', ['المهام', 'مهامي', 'tasks']], ['event', ['التقويم', 'المواعيد', 'calendar']], ['goals', ['الاهداف', 'اهدافي', 'goals']], ['money', ['المال', 'الماليه', 'المصاريف', 'المصروفات', 'money']],
      ['buy', ['المشتريات', 'التسوق']], ['home', ['المنزل', 'البيت']], ['projects', ['المشاريع', 'مشاريعي', 'projects']], ['health', ['الصحه', 'اللياقه', 'health']], ['jobs', ['الوظايف', 'التوظيف', 'jobs']], ['news', ['الاخبار', 'news']],
      ['mail', ['البريد', 'الايميل', 'gmail', 'mail']], ['files', ['الملفات', 'files']], ['worship', ['القران', 'العبادات', 'الصلاه']], ['learn', ['التعلم', 'الدورات']], ['memory', ['الذاكره']], ['routine', ['الروتين']], ['reports', ['التقارير']],
      ['focus', ['التركيز', 'وضع النوم']], ['follow', ['المتابعه', 'المتابعات']], ['inbox', ['الوارد', 'inbox']], ['settings', ['الاعدادات', 'settings']], ['approve', ['الموافقات']], ['activity', ['النشاط', 'السجل']], ['control', ['التحكم', 'لوحه التحكم']], ['ws', ['المساحات']], ['intel', ['الذكاء']]];
    B.place = function (s) {
      var n = N(tidy(s)).replace(/^(?:لي|علي|الي|قسم|صفحه|شاشه|the)\s+/g, '').replace(/^(?:قسم|صفحه|شاشه)\s+/, '');
      for (var i = 0; i < B.PLACES.length; i++) if (B.PLACES[i][1].some(function (w) { return n === w || n === bare(w); })) return B.PLACES[i][0];
      return null;
    };

    var ASK = /^(?:وش|ايش|اش|شو|شنو|ايه|ماذا|ما هي|ما هو|كم|متي|امتي|وين|فين|اين|مين|من هو|هل|اعرض|وريني|ورني|لخص|ملخص|عطني ملخص|اعطني ملخص|ابحث عن|دور علي|دورلي|باقي كم|what|when|where|how much|how many|show|summarize|summary|search for|find)(?:\s|$)/;
    var OPEN = /^(?:افتح|روح|وديني|ودني|open|go to)\s+/;
    var DONE = /^(?:خلصت|انجزت|انهيت|انتهيت من|كملت|اكملت|سويت|تم انجاز|done with|i finished)\s+/, KILL = /^(?:احذف|امسح|شيل|الغي|الغ|delete|remove|cancel)\s+/, MOVE = /^(?:اجل|اجلي|انقل|غير موعد|غير وقت|postpone|move)\s+/;
    var HELLO = /^(?:السلام عليكم|سلام|هلا|اهلا|مرحبا|هاي|صباح الخير|مساء الخير|hi|hello)(?:\s+\S+){0,2}$/, THX = /^(?:شكرا|مشكور|يعطيك العافيه|تسلم|thanks|thank you)(?:\s+\S+){0,2}$/;

    /* هل الجملة سؤال أو أمر على عنصر موجود؟ إن كانت كذلك تذهب للمساعد بدل أن تُحفظ كعنصر جديد */
    B.isQuery = function (text) {
      var n = N(tidy(text)); if (!n) return false;
      if (/[؟?]\s*$/.test(String(text)) || ASK.test(n + ' ') || HELLO.test(n) || THX.test(n)) return true;
      if (OPEN.test(n)) return !!B.place(n.replace(OPEN, ''));
      return DONE.test(n) || KILL.test(n) || MOVE.test(n);
    };

    /* ---------- الفترة الزمنية ---------- */
    B.period = function (n, today) {
      var m1 = today.slice(0, 8) + '01', h = function (r) { return r.test(' ' + n + ' '); };
      if (h(/ (?:بعد بكره|بعد غد|بعد غدا) /)) return { k: 'day', from: O.addDays(today, 2), to: O.addDays(today, 2), name: 'بعد بكرة' };
      if (h(/ [لو]?(?:بكره|بكرا|غدا|غد|tomorrow) /)) return { k: 'day', from: O.addDays(today, 1), to: O.addDays(today, 1), name: 'بكرة' };
      if (h(/ (?:امس|البارح|مبارح|yesterday) /)) return { k: 'day', from: O.addDays(today, -1), to: O.addDays(today, -1), name: 'أمس', past: 1 };
      if (h(/ (?:الاسبوع الماضي|الاسبوع اللي فات|last week) /)) return { k: 'week', from: O.addDays(today, -13), to: O.addDays(today, -7), name: 'الأسبوع الماضي', past: 1 };
      if (h(/ (?:الشهر الماضي|الشهر اللي فات|last month) /)) { var p = O.addDays(m1, -1); return { k: 'month', from: p.slice(0, 8) + '01', to: p, name: 'الشهر الماضي', past: 1 }; }
      if (h(/ (?:الاسبوع|اسبوعي|هالاسبوع|week) /)) return { k: 'week', from: O.addDays(today, -6), to: today, next: O.addDays(today, 7), name: 'هذا الأسبوع' };
      if (h(/ (?:الشهر|هالشهر|شهري|month) /)) return { k: 'month', from: m1, to: today, next: O.addDays(today, 30), name: 'هذا الشهر' };
      if (h(/ (?:اليوم|يومي|الليله|today) /)) return { k: 'day', from: today, to: today, name: 'اليوم' };
      return null;
    };

    /* ---------- مطابقة عنصر بالاسم ---------- */
    B.match = function (items, q, kinds) {
      var STOP = { 'مهمه': 1, 'المهمه': 1, 'موعد': 1, 'الموعد': 1, 'مشروع': 1, 'المشروع': 1, 'من': 1, 'علي': 1, 'في': 1, 'the': 1, 'my': 1 };
      var tk = words(q).filter(function (w) { return !STOP[w]; }).map(bare); if (!tk.length) return [];
      return O.live(items).filter(function (x) { return (!kinds || kinds.indexOf(x.kind) !== -1); }).map(function (x) {
        var h = words(x.title).map(bare), hit = tk.filter(function (w) { return h.some(function (z) { return z === w || (w.length > 3 && z.length > 3 && (z.indexOf(w) === 0 || w.indexOf(z) === 0)); }); }).length;
        return { x: x, s: hit / tk.length, r: hit / Math.max(1, h.length) };
      }).filter(function (m) { return m.s >= (tk.length > 2 ? 0.66 : 1); }).sort(function (a, b) { return b.s - a.s || b.r - a.r || O.byWhen(a.x, b.x); }).map(function (m) { return m.x; });
    };

    /* ---------- الترابط: كل ما يتصل بعنصر واحد، مع سبب الصلة ---------- */
    B.linked = function (items, id) {
      var c = items[id]; if (!c || c.deleted) return [];
      var out = [], seen = {}; seen[id] = 1;
      var add = function (x, why) { if (x && !x.deleted && !seen[x.id]) { seen[x.id] = 1; out.push({ item: x, why: why }); } };
      var all = O.live(items), name = N(c.title), ppl = (c.people || []).map(function (p) { return N(p.name); }).filter(function (p) { return p.length > 2; });
      if (c.parent) add(items[c.parent], 'يتبع له'); (c.rel || []).forEach(function (r) { add(items[r], 'ربطته أنت'); }); all.forEach(function (x) { if ((x.rel || []).indexOf(id) !== -1) add(x, 'ربطته أنت'); });
      all.forEach(function (x) { if (x.parent === id) add(x, 'تابع له مباشرة'); });
      out.slice().forEach(function (l) { if (l.item.parent === id) all.forEach(function (x) { if (x.parent === l.item.id) add(x, 'تابع لـ ' + l.item.title.slice(0, 40)); }); });
      all.forEach(function (x) {
        var h = ' ' + N([x.title, x.raw, x.note, x.desc, x.who, x.company, x.next, x.blockers].filter(Boolean).join(' ')) + ' ';
        if (name.length > 2 && h.indexOf(' ' + name + ' ') !== -1) add(x, 'يذكر اسمه');
        else ppl.some(function (p) { if (h.indexOf(' ' + p + ' ') !== -1) { add(x, 'يذكر شخصًا فيه'); return true; } return false; });
      });
      return out;
    };

    /* ---------- ما يستنتج من التسجيلات، ومعه مصدره ---------- */
    B.insights = function (items, today, money) {
      var out = [], all = O.live(items), f = money || num, add = function (t, src, tab, warn) { out.push({ t: t, src: src, tab: tab, warn: !!warn }); };
      var exp = function (a, b) { return all.filter(function (x) { return x.kind === 'expense' && x.date >= a && x.date <= b; }); }, tot = function (l) { return l.reduce(function (s, x) { return s + cents(x.amount); }, 0) / 100; };
      var w1 = exp(O.addDays(today, -6), today), w0 = exp(O.addDays(today, -13), O.addDays(today, -7)), a = tot(w1), b = tot(w0);
      if (w1.length + w0.length >= 4 && b > 0 && a > 0 && Math.abs(a - b) / b >= 0.15) add('صرفك آخر 7 أيام ' + (a > b ? 'أعلى' : 'أقل') + (Math.abs(a - b) / b > 3 ? ' بكثير' : ' بنسبة ' + Math.round(Math.abs(a - b) * 100 / b) + '%') + ' عن الأسبوع اللي قبله (' + f(a) + ' مقابل ' + f(b) + ')', (w1.length + w0.length) + ' مصروفًا مسجّلًا', 'money', a > b);
      var mon = exp(today.slice(0, 8) + '01', today), mt = tot(mon), cat = {}; mon.forEach(function (x) { if (x.category) cat[x.category] = (cat[x.category] || 0) + cents(x.amount); });
      var top = Object.keys(cat).sort(function (p, q) { return cat[q] - cat[p]; })[0];
      if (top && mon.length >= 4 && cat[top] / 100 / mt >= 0.3) add('أكبر بند هذا الشهر: ' + top + '، ' + Math.round(cat[top] / mt) + '% من صرفك', mon.length + ' مصروفًا هذا الشهر', 'money');
      var subs = all.filter(function (x) { return x.kind === 'bill' && x.status !== 'done' && (x.repeat === 'monthly' || x.repeat === 'yearly'); });
      if (subs.length >= 2) add('التزاماتك المتكررة تساوي ' + f(Math.round(subs.reduce(function (s, x) { return s + x.amount / (x.repeat === 'yearly' ? 12 : 1); }, 0))) + ' شهريًا', subs.length + ' التزامات متكررة', 'money');
      var late = all.filter(function (x) { return x.kind === 'task' && x.date && x.date < today && x.status !== 'done' && x.status !== 'deferred'; }).sort(O.byWhen);
      if (late.length >= 3) add('عندك ' + count(late.length, 'مهمة متأخرة', 'مهمتان متأخرتان', 'مهام متأخرة') + '، أقدمها «' + late[0].title + '» منذ ' + (days(late[0].date, today) === 1 ? 'يوم' : count(days(late[0].date, today), 'يومًا', 'يومين', 'أيام')), 'تواريخ مهامك', 'task', true);
      var done = function (p, q) { return all.filter(function (x) { return x.kind === 'task' && x.status === 'done' && local(x.updated) >= p && local(x.updated) <= q; }).length; }, d1 = done(O.addDays(today, -6), today), d0 = done(O.addDays(today, -13), O.addDays(today, -7));
      if (d1 + d0 >= 4 && d1 !== d0) add('أنجزت ' + d1 + ' آخر 7 أيام مقابل ' + d0 + ' قبلها', 'المهام المكتملة', 'reports');
      all.forEach(function (x) {
        if ((x.kind !== 'project' && x.kind !== 'goal') || x.status === 'done' || x.status === 'deferred') return;
        var last = all.filter(function (y) { return y.parent === x.id; }).map(function (y) { return y.updated; }).concat([x.updated]).sort().pop(), g = days(local(last), today);
        if (g >= 14) add((x.kind === 'goal' ? 'هدف' : 'مشروع') + ' «' + x.title + '» بلا نشاط منذ ' + count(g, 'يومًا', 'يومين', 'أيام'), 'آخر تعديل عليه أو على مهامه', x.kind === 'goal' ? 'goals' : 'projects', true);
      });
      var sl = function (p, q) { return all.filter(function (x) { return x.kind === 'health' && x.metric === 'sleep' && x.value && x.date >= p && x.date <= q; }).map(function (x) { return x.value; }); }, s1 = sl(O.addDays(today, -6), today), s0 = sl(O.addDays(today, -13), O.addDays(today, -7)), avg = function (l) { return l.reduce(function (p, q) { return p + q; }, 0) / l.length; };
      if (s1.length >= 3 && s0.length >= 3 && Math.abs(avg(s1) - avg(s0)) >= 0.5) add('متوسط نومك ' + num(avg(s1)) + ' ساعة، وكان ' + num(avg(s0)), (s1.length + s0.length) + ' تسجيلات نوم', 'health', avg(s1) < avg(s0));
      return out;
    };

    /* ---------- الأهم الآن: ترتيب معلن السبب، بلا فرض وقت ---------- */
    B.focus = function (items, today) {
      return O.live(items).filter(function (x) { return x.kind === 'task' && x.status !== 'done' && x.status !== 'deferred'; }).map(function (x) {
        var s = 0, why = []; if (x.date && x.date < today) { s += 50 + Math.min(20, days(x.date, today)); why.push('متأخرة'); } else if (x.date === today) { s += 40; why.push('اليوم'); } else if (x.date && days(today, x.date) <= 3) { s += 15; why.push('قريبة'); }
        if (x.priority === 'high') { s += 35; why.push('أولوية عالية'); } if (x.priority === 'low') s -= 20; if (x.status === 'doing') { s += 10; why.push('بدأتها'); }
        return { item: x, s: s, why: why.join('، ') };
      }).filter(function (q) { return q.s > 0; }).sort(function (a, b) { return b.s - a.s || O.byWhen(a.item, b.item); });
    };

    /* أين يناسب إرسال الطلب المفتوح؟ نوع الطلب فقط، والمستخدم يختار المساعد */
    B.job = function (text) { var n = N(text); return /(?:اكتب|رساله|ايميل|خطاب|صيغ|write|email|letter)/.test(n) ? 'write' : /(?:ابحث|بحث|سعر|اسعار|قارن|افضل|اخبار|search|research|best|compare)/.test(n) ? 'research' : /(?:حلل|مشروع|تحليل|analy)/.test(n) ? 'analyze' : /(?:رتب|خطط|خطه|جدول|اولويات|plan)/.test(n) ? 'plan' : 'research'; };

    /* ---------- الرد ----------
       st: { items, today, money(n), day(iso), prayers(date), approvals }
       يرجع: { text, ids, src, go, ops:[{op,id,patch}], unknown } */
    B.answer = function (text, st) {
      var it = st.items, T = st.today, n = N(tidy(text)), all = O.live(it), D = st.day || function (d) { return d; }, $ = st.money || num, per = B.period(n, T);
      var has = function (r) { return r.test(' ' + n + ' '); }, R = function (t, l, o) { return Object.assign({ text: t, ids: (l || []).slice(0, 12).map(function (x) { return x.id; }) }, o || {}); };
      if (!n) return R('اكتب سؤالك أو قل لي وش أسجّل.');
      if (HELLO.test(n)) return R('هلا فيك. اسألني عن يومك، أو قل لي وش أسجّل.');
      if (THX.test(n)) return R('العفو. أنا هنا إذا احتجت شي.');
      if (has(/ (?:وش|ايش|شو|ماذا|what)\s+(?:تقدر|تعرف تسوي|تسوي لي|تستطيع|can you)/) || /^(?:مساعده|help)$/.test(n)) return R('أجاوبك من بياناتك: يومك، متأخراتك، مصاريفك، مشاريعك، أهدافك، صحتك، ومواقيت الصلاة.\nوأسجّل أي شي تقوله، وأفتح لك أي قسم.\nالحذف والإكمال والتأجيل أجهّزها لك وتوافق عليها.');

      if (OPEN.test(n)) { var pl = B.place(n.replace(OPEN, '')); if (pl) return R('تفضل.', [], { go: pl }); }

      /* إجراءات على عنصر موجود: دائمًا بموافقة */
      var op = DONE.test(n) ? 'complete' : KILL.test(n) ? 'delete' : MOVE.test(n) ? 'reschedule' : null;
      if (op) {
        var raw = tidy(text), cutn = (op === 'complete' ? DONE : op === 'delete' ? KILL : MOVE).exec(n)[0].trim().split(' ').length, rest = raw.split(' ').slice(cutn).join(' '), patch = {};
        if (op === 'reschedule') {
          var fixed = rest.replace(/(^|\s)(?:إلى|الى|الي)\s+/g, '$1').replace(/(^|\s)ل(?=(?:بكر|غد|يوم\s|بعد\s|ال))/g, '$1').replace(/(^|\s)ل(حد|اثنين|إثنين|ثلاثاء|أربعاء|اربعاء|خميس|جمعة|سبت)/g, '$1ال$2'), pc = O.parseCommand('مهمة ' + fixed, T);
          if (!pc || !pc.date) return R('لأي يوم؟ قل مثلًا: أجّل ' + rest + ' إلى الخميس');
          rest = pc.title; patch = { date: pc.date, time: pc.time || null };
        }
        var ms = B.match(it, rest, op === 'complete' ? ['task', 'goal', 'project', 'follow', 'learn'] : op === 'reschedule' ? ['task', 'event', 'goal', 'project', 'bill', 'follow'] : null).filter(function (x) { return op !== 'complete' || x.status !== 'done'; });
        if (!ms.length) return R('ما لقيت عنصرًا بهذا الاسم: «' + rest + '».', [], { miss: true });
        var ex = ms.filter(function (x) { return N(x.title) === N(rest); }); if (ex.length === 1) ms = ex;
        return R(ms.length === 1 ? 'جهّزتها. توافق؟' : 'لقيت أكثر من واحد. أيها تقصد؟', [], { ops: ms.slice(0, 5).map(function (x) { return { op: op, id: x.id, patch: patch }; }) });
      }

      /* المال */
      if (has(/ (?:صرفت|صرف|مصروف\S*|مصاريف\S*|انفقت|spent|spend|expenses) /) || has(/ (?:دخلي|الدخل|دخل|income) /)) {
        var inc = !has(/صرف|مصار|انفقت|spen|expens/), p = per || B.period('الشهر', T), key = (/ علي ال?(.+?)(?: (?:هذا|هال|اليوم|امس|الاسبوع|الشهر|في)\S*.*)? $/.exec(' ' + n + ' ') || [])[1];
        var tx = all.filter(function (x) { return x.kind === (inc ? 'income' : 'expense') && x.date >= p.from && x.date <= p.to; }); if (key) tx = tx.filter(function (x) { return N(x.title + ' ' + (x.category || '')).indexOf(bare(key.trim())) !== -1; });
        var sum = tx.reduce(function (s, x) { return s + cents(x.amount); }, 0) / 100, by = {}; tx.forEach(function (x) { var c = x.category || 'بلا فئة'; by[c] = (by[c] || 0) + cents(x.amount); });
        var tops = Object.keys(by).sort(function (q, r) { return by[r] - by[q]; }).slice(0, 3).map(function (c) { return c + ' ' + $(by[c] / 100); });
        if (!tx.length) return R('ما فيه ' + (inc ? 'دخل مسجّل' : 'مصروف مسجّل') + (key ? ' على ' + key : '') + ' ' + p.name + '.', [], { tab: 'money' });
        return R((inc ? 'دخلك ' : 'صرفت ') + p.name + (key ? ' على ' + key : '') + ': ' + $(sum) + (tops.length > 1 ? '\nالأكثر: ' + tops.join('، ') : ''), tx.sort(function (a, b) { return a.date < b.date ? 1 : -1; }).slice(0, 5), { src: 'من ' + count(tx.length, 'معاملة واحدة مسجّلة', 'معاملتين مسجّلتين', 'معاملات مسجّلة'), tab: 'money' });
      }
      if (has(/ (?:دين|ديون|ديوني|الديون|سلف|سلفت|مدين|مديون) /) && !has(/ (?:الدين) /)) {
        var dl = all.filter(function (x) { return x.kind === 'bill' && x.status !== 'done' && /^(?:debt|owed)$/.test(x.btype); }), rs = function (k) { return dl.filter(function (x) { return x.btype === k; }).reduce(function (s, x) { return s + cents(x.amount) - cents(x.got || 0); }, 0) / 100; }; if (!dl.length) return R('ما فيه ديون مسجّلة.', [], { tab: 'money' });
        return R('عليك ' + $(rs('debt')) + '، ولك عند الناس ' + $(rs('owed')) + '.', dl, { tab: 'money' });
      }
      if (has(/ (?:الفواتير|فواتيري|الالتزامات|التزاماتي|الاقساط|اقساطي|الاشتراكات|bills) /)) {
        var bl = all.filter(function (x) { return x.kind === 'bill' && x.status !== 'done'; }).sort(O.byWhen); if (!bl.length) return R('ما عندك التزامات مسجّلة.', [], { tab: 'money' });
        return R('عندك ' + count(bl.length, 'التزام واحد', 'التزامان', 'التزامات') + '. الأقرب: ' + bl[0].title + '، ' + $(bl[0].amount) + (bl[0].date ? '، ' + D(bl[0].date) : ''), bl, { tab: 'money' });
      }
      if (has(/ (?:الميزانيه|ميزانيتي|budget) /)) {
        var bg = all.filter(function (x) { return x.kind === 'budget'; }).map(function (x) { return { x: x, s: O.budgetStatus(it, x, T.slice(0, 7)) }; }); if (!bg.length) return R('ما حددت ميزانية بعد.', [], { tab: 'money' });
        return R(bg.map(function (b) { return b.x.title + ': باقي ' + $(Math.round((b.x.amount - b.s.spent) * 100) / 100) + ' من ' + $(b.x.amount); }).join('\n'), [], { src: 'ميزانيات هذا الشهر', tab: 'money' });
      }

      /* الصحة */
      var HM = [['weight', / (?:وزني|الوزن|weight) /, 'وزنك', 'كجم'], ['sleep', / (?:نمت|نومي|النوم|sleep|slept) /, 'نومك', 'ساعة'], ['steps', / (?:خطواتي|الخطوات|مشيت|steps) /, 'خطواتك', 'خطوة'], ['water', / (?:شربت|الماء|مويه|water) /, 'الماء', 'لتر'], ['calories', / (?:سعراتي|السعرات|calories) /, 'السعرات', 'سعرة'], ['workout', / (?:تمرنت|تماريني|التمرين|workout) /, 'تمرينك', 'دقيقة']].filter(function (h) { return has(h[1]); })[0];
      if (HM) {
        var hs = all.filter(function (x) { return x.kind === 'health' && x.metric === HM[0] && x.value != null; }).sort(function (a, b) { return a.date + a.created < b.date + b.created ? 1 : -1; });
        if (per && per.k === 'day') hs = hs.filter(function (x) { return x.date === per.from; });
        if (!hs.length) return R('ما فيه تسجيل لـ' + HM[2] + (per && per.k === 'day' ? ' ' + per.name : '') + '.', [], { tab: 'health' });
        var pv = hs.filter(function (x) { return x.date < hs[0].date; })[0], df = pv ? hs[0].value - pv.value : 0;
        return R(HM[2] + ': ' + num(hs[0].value) + ' ' + HM[3] + '، ' + D(hs[0].date) + (df ? '\n' + (df > 0 ? 'أعلى' : 'أقل') + ' بـ ' + num(Math.abs(df)) + ' عن التسجيل اللي قبله' : ''), hs.slice(0, 3), { src: 'تسجيلك اليدوي', tab: 'health' });
      }

      /* الصلاة */
      var PR = [['fajr', /الفجر/], ['sunrise', /الشروق/], ['dhuhr', /الظهر/], ['asr', /العصر/], ['maghrib', /المغرب/], ['isha', /العشا/]], PN = { fajr: 'الفجر', sunrise: 'الشروق', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء' };
      if (st.prayers && (has(/ (?:الصلاه|الصلوات|مواقيت|الاذان|prayer) /) || (/^(?:متي|امتي|كم باقي|وقت)/.test(n) && PR.some(function (q) { return q[1].test(n); })))) {
        var dd = per && per.k === 'day' ? per.from : T, tm = st.prayers(dd), one = PR.filter(function (q) { return q[1].test(n); });
        return R((one.length ? one : PR).map(function (q) { return PN[q[0]] + ' ' + tm[q[0]]; }).join('\n') + (per && per.k === 'day' && dd !== T ? '\n(' + per.name + ')' : ''), [], { src: 'حساب فلكي لمدينة ' + (st.city || ''), tab: 'worship' });
      }

      /* الأهم، المتأخر، الانتباه */
      if (has(/ (?:الاهم|اهم شي|ابدا|ابدا فيه|اسوي|الاولويات|اولوياتي|priority|priorities) /)) {
        var fc = B.focus(it, T).slice(0, 3); if (!fc.length) return R('ما فيه شي مستعجل. مهامك كلها بلا تاريخ قريب ولا أولوية عالية.', [], { tab: 'task' });
        return R('أقترح تبدأ بـ «' + fc[0].item.title + '» لأنها ' + fc[0].why + '.' + (fc.length > 1 ? '\nوبعدها: ' + fc.slice(1).map(function (q) { return q.item.title + ' (' + q.why + ')'; }).join('، ') : ''), fc.map(function (q) { return q.item; }), { src: 'التاريخ والأولوية اللي حددتها', tab: 'task' });
      }
      var fu = function () { return X.followups(it, T); };
      if (has(/ (?:متاخر|متاخره|المتاخر|المتاخره|المتاخرات|متاخراتي|فاتني|overdue|late) /)) {
        var ov = O.dashboard(it, T).overdue, fb = all.filter(function (x) { return x.kind === 'bill' && x.status !== 'done' && x.date && x.date < T; }), lt = ov.concat(fb);
        return lt.length ? R('عندك ' + count(lt.length, 'أمر واحد متأخر', 'أمران متأخران', 'أمور متأخرة') + ':', lt, { tab: 'task' }) : R('ما عندك شي متأخر.');
      }
      if (has(/ (?:انتباهي|انتباه|ينتظرني|تنتظرني|المتابعات|متابعه|اتابع|نسيت|attention) /)) {
        var fl = fu(); return fl.length ? R('يحتاج انتباهك ' + count(fl.length, 'أمر واحد', 'أمران', 'أمور') + ':\n' + fl.slice(0, 6).map(function (q) { return '• ' + q.item.title + ': ' + q.why; }).join('\n'), fl.slice(0, 6).map(function (q) { return q.item; }), { tab: 'follow' }) : R('كل شي تمام. ما فيه شي ينتظرك.');
      }
      if (has(/ (?:الوارد|inbox) /)) { var ib = all.filter(function (x) { return x.kind === 'inbox'; }); return ib.length ? R('في الوارد ' + count(ib.length, 'عنصر واحد', 'عنصران', 'عناصر') + ' بانتظار قرارك.', ib, { tab: 'inbox' }) : R('الوارد فارغ.'); }
      if (has(/ (?:موافقتي|الموافقات|موافقات|approvals) /)) return R(st.approvals ? 'عندك ' + count(st.approvals, 'موافقة واحدة معلّقة', 'موافقتان معلّقتان', 'موافقات معلّقة') + '.' : 'ما فيه موافقات معلّقة.', [], { tab: 'approve' });
      if (has(/ (?:تعرف عني|تتذكر عني|في ذاكرتك|الذاكره|know about me) /)) { var mm = all.filter(function (x) { return x.kind === 'mem' && x.approved && x.status !== 'deferred'; }); return mm.length ? R('المعتمد في ذاكرتك:\n' + mm.slice(0, 8).map(function (x) { return '• ' + x.title; }).join('\n'), [], { src: count(mm.length, 'معلومة واحدة وافقت عليها', 'معلومتان وافقت عليهما', 'معلومات وافقت عليها'), tab: 'memory' }) : R('ما اعتمدت معلومات عنك بعد. قل مثلًا: تذكر أني أفضّل الاجتماعات بعد الظهر.', [], { tab: 'memory' }); }

      /* مشروع أو هدف مذكور بالاسم: يجمع كل المرتبط به */
      var tk = words(text).map(bare), ent = all.filter(function (x) { return x.kind === 'project' || x.kind === 'goal'; }).filter(function (x) { var w = words(x.title).map(bare); return w.length && w.every(function (z) { return tk.indexOf(z) !== -1; }); }).sort(function (a, b) { return b.title.length - a.title.length; })[0];
      if (ent) {
        var lk = B.linked(it, ent.id), ot = lk.filter(function (l) { return l.item.kind === 'task' && l.item.status !== 'done'; }), dt = lk.filter(function (l) { return l.item.kind === 'task' && l.item.status === 'done'; }), L = [];
        L.push('«' + ent.title + '»: ' + (ot.length ? count(ot.length, 'مهمة مفتوحة', 'مهمتان مفتوحتان', 'مهام مفتوحة') : 'لا مهام مفتوحة') + (dt.length ? '، واكتمل ' + dt.length : '') + '.');
        if (ent.kind === 'project') { var ps = O.projectSummary(it, ent.id, T); if (ps.next) L.push('الخطوة التالية: ' + ps.next); if (ent.blockers) L.push('العائق: ' + ent.blockers); if (ps.spent || ps.earned) L.push('صُرف ' + $(ps.spent) + (ps.earned ? '، ودخل ' + $(ps.earned) : '') + (ps.left !== null ? '، والباقي من الميزانية ' + $(ps.left) : '')); var dc = (ent.decisions || []).slice(-1)[0]; if (dc) L.push('آخر قرار: ' + dc.text); }
        else L.push(O.goalProgress(it, ent, T).text);
        if (per && per.k !== 'day') { var ch = lk.filter(function (l) { var u = local(l.item.updated); return u >= per.from && u <= per.to; }); L.push('تغيّر ' + per.name + ': ' + (ch.length ? ch.slice(0, 5).map(function (l) { return l.item.title; }).join('، ') : 'لا شيء')); }
        return R(L.join('\n'), ot.map(function (l) { return l.item; }).slice(0, 6), { src: count(lk.length, 'عنصر واحد مرتبط', 'عنصران مرتبطان', 'عناصر مرتبطة'), graph: ent.id });
      }
      if (has(/ (?:اهدافي|الاهداف|goals) /)) { var gs = all.filter(function (x) { return x.kind === 'goal' && x.status !== 'done'; }).sort(O.byWhen); return gs.length ? R(gs.slice(0, 6).map(function (g) { return '• ' + g.title + ': ' + O.goalProgress(it, g, T).text; }).join('\n'), [], { tab: 'goals' }) : R('ما عندك أهداف مفتوحة.', [], { tab: 'goals' }); }
      if (has(/ (?:مشاريعي|المشاريع|projects) /)) { var pj = all.filter(function (x) { return x.kind === 'project' && x.status !== 'done'; }); return pj.length ? R(pj.slice(0, 6).map(function (g) { var s = O.projectSummary(it, g.id, T); return '• ' + g.title + ': ' + (s.next ? 'التالي ' + s.next : s.open + ' مهام مفتوحة'); }).join('\n'), pj, { tab: 'projects' }) : R('ما عندك مشاريع مفتوحة.', [], { tab: 'projects' }); }
      if (has(/ (?:وظايف|الوظايف|وظايفي|قدمت|التقديم|jobs) /)) { var jb = all.filter(function (x) { return x.kind === 'job' && x.stage !== 'rejected'; }); return jb.length ? R('تتابع ' + count(jb.length, 'وظيفة واحدة', 'وظيفتين', 'وظائف') + '، منها ' + jb.filter(function (x) { return x.stage === 'applied' || x.stage === 'interview'; }).length + ' قيد التقديم أو المقابلة.', jb, { tab: 'jobs' }) : R('ما سجّلت وظائف بعد.', [], { tab: 'jobs' }); }

      /* البحث الصريح */
      var sq = /^(?:ابحث عن|دور علي|دورلي|وين|فين|اين|search for|find)\s+(.+)$/.exec(n);
      if (sq) { var fr = X.search(it, sq[1].replace(/^(?:ال)(?=.{3,})/, '')).map(function (r) { return r.item; }); return fr.length ? R('لقيت ' + count(fr.length, 'نتيجة واحدة', 'نتيجتين', 'نتائج') + ':', fr, { q: sq[1] }) : R('ما لقيت شي عن «' + sq[1] + '» في بياناتك.', [], { ask: true }); }

      /* اليوم والأيام القادمة */
      if (per || has(/ (?:عندي|يومي|جدولي|مواعيدي|المواعيد|مهامي|المهام|schedule|tasks|events) /)) {
        var q = per || { from: T, to: T, name: 'اليوم', k: 'day' }, fromD = q.next && !has(/سويت|انجزت|خلصت|فات/) ? T : q.from, toD = q.next && fromD === T ? q.next : q.to;
        if (q.past || has(/ (?:سويت|انجزت|خلصت|did) /)) {
          var rp = X.report(it, q.from, q.to); return R('أنجزت ' + q.name + ' ' + (rp.done.length ? count(rp.done.length, 'مهمة واحدة', 'مهمتين', 'مهام') : 'لا مهام') + (rp.expense ? '، وصرفت ' + $(rp.expense) : '') + '.', rp.done, { src: 'سجل المهام', tab: 'reports' });
        }
        var onlyE = has(/ (?:مواعيدي|المواعيد|موعد|events) /), onlyT = has(/ (?:مهامي|المهام|مهام|tasks) /), inR = function (x) { return x.date && x.date >= fromD && x.date <= toD && x.status !== 'done'; };
        var ev = onlyT ? [] : all.filter(function (x) { return x.kind === 'event' && inR(x); }).sort(O.byWhen), ts = onlyE ? [] : all.filter(function (x) { return x.kind === 'task' && inR(x); }).sort(O.byWhen), od = fromD === T && !onlyE ? O.dashboard(it, T).overdue.length : 0;
        if (onlyT && !per) ts = all.filter(function (x) { return x.kind === 'task' && x.status !== 'done'; }).sort(O.byWhen);
        var nm = q.next && fromD === T ? (q.k === 'week' ? 'الأيام السبعة القادمة' : 'الثلاثون يومًا القادمة') : onlyT && !per ? '' : q.name, S1 = [];
        if (!onlyT) S1.push(ev.length ? count(ev.length, 'موعد واحد', 'موعدان', 'مواعيد') : 'لا مواعيد'); if (!onlyE) S1.push(ts.length ? count(ts.length, 'مهمة واحدة', 'مهمتان', 'مهام') : 'لا مهام مؤرخة');
        var nxt = ev.filter(function (x) { return x.date > T || !x.time || !st.time || x.time >= st.time; })[0];
        return R((nm ? nm + ': ' : 'عندك ') + S1.join(' و') + '.' + (nxt ? '\nالأقرب: ' + nxt.title + '، ' + D(nxt.date) + (nxt.time ? ' ' + nxt.time : '') : '') + (od ? '\nوفيه ' + count(od, 'مهمة متأخرة', 'مهمتان متأخرتان', 'مهام متأخرة') + '.' : ''), ev.concat(ts), { tab: onlyT ? 'task' : 'event' });
      }

      /* آخر محاولة: كلمات السؤال نفسها في البيانات */
      var SW = /^(?:وش|ايش|شو|ماذا|ما|هي|هو|كم|متي|هل|مين|من|عن|في|علي|صار|اخر|اخبار|وضع|عندي|الي|the|is|what|about|show|me|اعرض|وريني|لخص|ملخص|تعرف)$/, kw = words(text).filter(function (w) { return !SW.test(w) && w.length > 1; });
      if (kw.length) { var gr = X.search(it, kw.map(bare).join(' ')).map(function (r) { return r.item; }); if (gr.length) return R('هذا اللي مسجّل عندك عن «' + kw.join(' ') + '»:', gr, { q: kw.join(' '), ask: true }); }
      return R('ما عندي في بياناتك ما يجاوب هذا.', [], { unknown: true, ask: true });
    };
    return B;
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = make; else if (root.OSAI && root.OSAI2) root.OSAI_BRAIN = make(root.OSAI, root.OSAI2);
})(this);
