/* OSAI plus: منطق خالص للنسخة 3. فهم عدة أوامر في جملة، التكرار، التذكيرات، المناسبات، التغذية، التمرين، الصلوات، المقارنات، الموجز.
   بلا واجهة ولا تخزين ولا شبكة، ويُختبر وحده. لا يخترع: الساعة الملتبسة تُسأل، والقيم الغذائية المرجعية تُعلَّم «تقديرية». */
(function (root) {
  'use strict';
  function make(O, X) {
    var P = {}, N = O.normalize, live = O.live;
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var t = function (v, n) { return String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, n); };
    var long = function (v, n) { return O.longText(v, n) || null; };
    var num = function (v, max) { if (v === '' || v == null) return null; var n = Number(N(v).replace(/,/g, '.')); return isFinite(n) && n >= 0 && n <= (max || 1e6) ? Math.round(n * 100) / 100 : null; };
    var okDate = O.validDate, okTime = O.validTime, utc = function (d) { return new Date(d + 'T12:00:00Z'); }, dow = function (d) { return utc(d).getUTCDay(); };
    var diff = function (a, b) { return Math.round((utc(b) - utc(a)) / 864e5); };
    var loc = function (iso) { var d = new Date(iso); return isNaN(d) ? String(iso).slice(0, 10) : O.ymd(d); };
    P.diff = diff; P.dow = dow; P.loc = loc;
    /* صيغة العدد العربية: مهمة، مهمتان، 3 مهام، 11 مهمة */
    P.count = function (n, one, two, few) { return n === 1 ? one : n === 2 ? two : n >= 3 && n <= 10 ? n + ' ' + few : n + ' ' + one; };

    /* ---------- حقول إضافية على الأنواع ---------- */
    P.REPEATS = [['daily', 'كل يوم'], ['weekly', 'كل أسبوع'], ['monthly', 'كل شهر'], ['yearly', 'كل سنة']];
    P.ETYPES = [['personal', 'شخصي'], ['work', 'عمل'], ['interview', 'مقابلة'], ['lecture', 'محاضرة'], ['occasion', 'مناسبة'], ['duty', 'التزام'], ['religious', 'ديني']];
    P.METHODS = [['cash', 'كاش'], ['card', 'بطاقة'], ['transfer', 'تحويل'], ['wallet', 'محفظة إلكترونية']];
    P.NSTATES = [['want', 'أريده'], ['decide', 'ينتظر قرارًا'], ['bought', 'اشتريته'], ['again', 'يحتاج إعادة شراء'], ['drop', 'لم أعد أحتاجه']];
    P.SLOTS = [['breakfast', 'فطور'], ['lunch', 'غداء'], ['dinner', 'عشاء'], ['snack', 'سناك']];
    var inl = function (l, k) { return l.some(function (x) { return x[0] === k; }); };
    var mins = function (a) { return Array.isArray(a) ? a.map(Number).filter(function (m, i, z) { return isFinite(m) && m >= -1440 && m <= 43200 && z.indexOf(m) === i; }).sort(function (a, b) { return b - a; }).slice(0, 8) : null; };
    var steps = function (a) { return (Array.isArray(a) ? a : String(a || '').split('\n').map(function (l) { return { t: l }; })).filter(function (s) { return s && t(s.t, 200); }).slice(0, 50).map(function (s) { return { t: t(s.t, 200), done: !!s.done }; }); };
    var put = function (it, k, v) { if (v === null || v === undefined || v === '' || v === false || (Array.isArray(v) && !v.length)) delete it[k]; else it[k] = v; };
    var when = function (it, f) { put(it, 'repeat', inl(P.REPEATS, f.repeat) ? f.repeat : null); var r = mins(f.rem); if (r) it.rem = r; };
    /* يُحفظ يوم الأساس للتكرار الشهري والسنوي إذا كان 29 أو 30 أو 31 */
    var anchor = function (it, f) { var a = it.date && (it.repeat === 'monthly' || it.repeat === 'yearly') ? O.anchorDay({ date: it.date, dom: f.dom }) : 0; put(it, 'dom', a > 28 ? a : null); };
    var nut = function (it, f) { ['kcal', 'p', 'c', 'f'].forEach(function (k) { put(it, k, num(f[k], 20000)); }); };
    var EXTRA = {
      task: function (it, f) { put(it, 'note', long(f.note, 4000)); put(it, 'steps', steps(f.steps)); put(it, 'important', f.important === true); put(it, 'who', t(f.who, 80)); put(it, 'off', f.off === true); when(it, f); anchor(it, f); put(it, 'hist', (Array.isArray(f.hist) ? f.hist : []).filter(okDate).slice(-200)); },
      event: function (it, f) { put(it, 'end', it.time && okTime(f.end) && f.end > it.time ? f.end : null); put(it, 'place', t(f.place, 160)); put(it, 'etype', inl(P.ETYPES, f.etype) ? f.etype : null); put(it, 'who', t(f.who, 80)); put(it, 'note', long(f.note, 4000)); when(it, f); put(it, 'until', it.repeat && okDate(f.until) ? f.until : null); },
      expense: function (it, f) { put(it, 'method', t(f.method, 40)); put(it, 'note', long(f.note, 1000)); },
      income: function (it, f) { put(it, 'method', t(f.method, 40)); put(it, 'note', long(f.note, 1000)); },
      bill: function (it, f) { anchor(it, f); put(it, 'note', long(f.note, 1000)); put(it, 'method', t(f.method, 40)); put(it, 'who', t(f.who, 80)); put(it, 'got', num(f.got, 1e9) || null); var r = mins(f.rem); if (r) it.rem = r; },
      goal: function (it, f) { put(it, 'note', long(f.note, 2000)); },
      project: function (it, f) { put(it, 'arch', f.arch === true); put(it, 'aim', long(f.aim, 600)); put(it, 'log', (Array.isArray(f.log) ? f.log : []).filter(function (n) { return n && t(n.text, 1); }).slice(-100).map(function (n) { return { at: t(n.at, 40), text: String(n.text).trim().slice(0, 1000) }; })); put(it, 'assets', (Array.isArray(f.assets) ? f.assets : []).filter(function (a) { return a && t(a.n, 100); }).slice(0, 60).map(function (a) { return { n: t(a.n, 100), v: num(a.v, 1e9) }; })); },
      need: function (it, f) { put(it, 'state', inl(P.NSTATES, f.state) && f.state !== 'want' ? f.state : null); put(it, 'qty', t(f.qty, 40)); put(it, 'home', f.home === true); put(it, 'note', long(f.note, 1000)); },
      cand: function (it, f) { put(it, 'was', (Array.isArray(f.was) ? f.was : []).filter(function (w) { return w && okDate(w.d) && num(w.p, 1e9) !== null; }).slice(-12).map(function (w) { return { d: w.d, p: num(w.p, 1e9) }; })); },
      home: function (it, f) { put(it, 'price', num(f.price, 1e9)); put(it, 'shop', t(f.shop, 80)); put(it, 'fixes', (Array.isArray(f.fixes) ? f.fixes : []).filter(function (a) { return a && okDate(a.d) && t(a.t, 200); }).slice(-60).map(function (a) { return { d: a.d, t: t(a.t, 200), c: num(a.c, 1e9) }; })); },
      inbox: function (it, f) { put(it, 'note', long(f.note, 4000)); },
      follow: function (it, f) { var r = mins(f.rem); if (r) it.rem = r; },
      wird: function (it, f) { var g = num(f.target, 100000); put(it, 'target', g && g >= 2 ? Math.round(g) : null); put(it, 'cnt', f.cnt && okDate(f.cnt.d) ? { d: f.cnt.d, n: Math.round(num(f.cnt.n, 1e6) || 0) } : null); put(it, 'at', okTime(f.at) ? f.at : null); },
      insp: function (it, f) { put(it, 'ord', num(f.ord, 1e6)); },
      meal: function (it, f) { if (!it.date) throw new Error('التاريخ مطلوب'); it.slot = inl(P.SLOTS, f.slot) ? f.slot : 'snack'; nut(it, f); put(it, 'g', num(f.g, 20000)); put(it, 'qty', t(f.qty, 60)); put(it, 'est', f.est === true); put(it, 'note', long(f.note, 500)); },
      food: function (it, f) { nut(it, f); if (it.kcal == null && it.p == null) throw new Error('اكتب السعرات أو البروتين'); it.per = num(f.per, 10000) || 100; it.unit = t(f.unit, 20) || 'جرام'; put(it, 'est', f.est === true); },
      wo: function (it, f) { if (!it.date) throw new Error('التاريخ مطلوب'); it.sets = (Array.isArray(f.sets) ? f.sets : []).filter(function (s) { return s && t(s.e, 80); }).slice(0, 200).map(function (s) { return { e: t(s.e, 80), w: num(s.w, 2000) || 0, r: Math.round(num(s.r, 1000) || 0) }; }); put(it, 'mins', num(f.mins, 1440)); put(it, 'prog', typeof f.prog === 'string' && /^[\w-]{1,64}$/.test(f.prog) ? f.prog : null); put(it, 'note', long(f.note, 1000)); },
      prog: function (it, f) { var ex = (Array.isArray(f.ex) ? f.ex : String(f.ex || '').split('\n').map(function (l) { var m = /^(.*?)(?:\s+(\d{1,2})\s*[x×*]\s*(\d{1,3}))?$/.exec(N(l) === '' ? '' : l.trim()); return { n: m ? m[1] : l, s: m && m[2], r: m && m[3] }; })).filter(function (e) { return e && t(e.n, 80); }).slice(0, 40).map(function (e) { return { n: t(e.n, 80), s: Math.round(num(e.s, 50) || 3), r: Math.round(num(e.r, 200) || 10) }; }); if (!ex.length) throw new Error('اكتب تمرينًا واحدًا على الأقل'); it.ex = ex; it.days = (Array.isArray(f.days) ? f.days : []).filter(function (d, i, a) { return d >= 0 && d <= 6 && d % 1 === 0 && a.indexOf(d) === i; }); },
      salah: function (it, f) { var o = {}; Object.keys(f.days || {}).forEach(function (k) { if (/^([1-9]|[12]\d|3[01])$/.test(k)) { var v = String(f.days[k]).replace(/[^fdams]/g, ''); if (v) o[k] = v; } }); it.days = o; },
      pref: function (it, f) { it.data = f.data && typeof f.data === 'object' ? JSON.parse(JSON.stringify(f.data)) : {}; },
      sec: function (it, f) { it.icon = t(f.icon, 20) || 'star'; it.hue = num(f.hue, 360) || 265; },
      rec: function (it, f) { put(it, 'note', long(f.note, 4000)); put(it, 'amount', num(f.amount, 1e9)); }
    };
    P.extend = function (it, f) { var fn = EXTRA[it.kind]; if (fn) fn(it, f); put(it, 'rel', (Array.isArray(f.rel) ? f.rel : []).filter(function (r, i, a) { return typeof r === 'string' && /^[\w-]{1,64}$/.test(r) && r !== it.id && a.indexOf(r) === i; }).slice(0, 30)); Object.keys(it).forEach(function (k) { if (it[k] === undefined) delete it[k]; }); if (f.raw && t(f.raw, 500) !== it.title) it.raw = t(f.raw, 500); return it; };

    /* ---------- أرقام وساعات منطوقة ---------- */
    var W1 = { 'واحد': 1, 'واحده': 1, 'وحده': 1, 'اثنين': 2, 'ثنتين': 2, 'اتنين': 2, 'ثلاث': 3, 'ثلاثه': 3, 'تلاته': 3, 'اربع': 4, 'اربعه': 4, 'خمس': 5, 'خمسه': 5, 'ست': 6, 'سته': 6, 'سبع': 7, 'سبعه': 7, 'ثمان': 8, 'ثمانيه': 8, 'ثماني': 8, 'تمنيه': 8, 'تسع': 9, 'تسعه': 9, 'عشر': 10, 'عشره': 10, 'احدعش': 11, 'حداشر': 11, 'اثنعش': 12, 'اتناشر': 12, 'خمستعش': 15, 'خمسطعش': 15, 'خمستاشر': 15 };
    var W10 = { 'عشرين': 20, 'ثلاثين': 30, 'تلاتين': 30, 'اربعين': 40, 'خمسين': 50, 'ستين': 60, 'سبعين': 70, 'ثمانين': 80, 'تمانين': 80, 'تسعين': 90 };
    var W100 = { 'ميه': 100, 'مايه': 100, 'مييه': 100, 'ميتين': 200, 'مييتين': 200, 'مايتين': 200, 'ثلاثميه': 300, 'تلتميه': 300, 'اربعميه': 400, 'ربعميه': 400, 'خمسميه': 500, 'ستميه': 600, 'سبعميه': 700, 'ثمانميه': 800, 'تمنميه': 800, 'تسعميه': 900 };
    var WNUM = Object.assign({}, W1, W10, W100), CUR = /^(?:جنيه|جنيهات|ريال|ريالات|دولار|درهم|جرام|كيلو|كجم|لتر|ساعه|ساعات|دقيقه|دقايق|خطوه|سعره|سعرات)$/;
    /* تُحوَّل كلمات الأعداد إلى أرقام فقط بجانب عملة أو وحدة، أو بعد فعل صرف أو قبض */
    P.digits = function (text) {
      var w = String(text).split(/\s+/), n = w.map(N), out = [], i = 0, paid = /(?:^|\s)(?:صرفت|دفعت|سددت|استلمت|قبضت|حصلت|فاتوره|مصروف|دخل)(?:\s|$)/.test(n.join(' '));
      while (i < w.length) {
        /* «2 الف»: الرقم موجود، فلا تُحوَّل «الف» وحدها إلى 1000 */
        if (n[i] === 'الف' && /^\d[\d,.]*$/.test(n[i - 1] || '')) { out.push(w[i]); i++; continue; }
        if (/^ب./.test(n[i]) && (WNUM[n[i].slice(1)] >= 20) && CUR.test(n[i + 1] || '')) { out.push('ب', String(WNUM[n[i].slice(1)])); i++; continue; }
        var j = i, sum = 0, cur = 0, last = 9999, k;
        for (; j < w.length; j++) {
          k = n[j]; if (j > i) { if (k.charAt(0) !== 'و') { if (/^(?:الف|الاف)$/.test(k) && cur) { sum += cur * 1000; cur = 0; last = 1000; continue; } break; } k = k.slice(1); }
          if (k === 'الف' || k === 'الفين') { if (last <= 1000 && j > i) break; sum += k === 'الف' ? 1000 : 2000; last = 1000; continue; }
          var v = WNUM[k]; if (!v || v >= last) break; cur += v; last = v >= 100 ? 100 : v >= 20 ? 20 : 1;
        }
        var tot = sum + cur, next = n[j] || '';
        if (j > i && tot && (CUR.test(next) || (paid && tot >= 5))) { out.push(String(tot)); i = j; } else { out.push(w[i]); i++; }
      }
      return out.join(' ');
    };
    /* «الساعة عشرة ونص» ← «الساعة 10:30». الصباح والمساء يبقيان كما قيلا */
    P.clock = function (text) {
      var w = String(text).split(/\s+/), n = w.map(N), out = [], i;
      for (i = 0; i < w.length; i++) {
        out.push(w[i]); if (n[i] !== 'الساعه' && n[i] !== 'ساعه' || i + 1 >= w.length) continue;
        var h = W1[n[i + 1]] || (/^(\d{1,2})$/.test(n[i + 1]) ? +n[i + 1] : 0), m = 0, c = n[i + 2] || '', used = 1;
        if (!h || h > 23 || n[i] === 'ساعه') continue;
        if (c === 'ونص' || c === 'ونصف') { m = 30; used = 2; } else if (c === 'وربع') { m = 15; used = 2; } else if (c === 'وثلث') { m = 20; used = 2; }
        else if (c === 'الا' && /^(?:ربع|ثلث)$/.test(n[i + 3] || '')) { m = n[i + 3] === 'ربع' ? 45 : 40; h = h - 1 || 12; used = 3; }
        out.push(m ? h + ':' + pad(m) : String(h)); i += used;
      }
      return out.join(' ');
    };

    /* ---------- تقسيم الجملة إلى أوامر مستقلة ---------- */
    var VB = {}; ('اشرب اكل اتصور اسكن اسافر اشتغل احاول اقرر اختار اتاكد اوصي اعتذر اشكر اهني ابارك اساعد اراسل احول اسلف ادعي اتعشي اتغدي افطر اشوف اشتري اجيب انظف اغسل اكنس ارتب اطبخ اصلح اركب اشيل احط ارمي اودي اوصل ازور اقابل اكلم اتصل ارسل ابعث ارد اكتب اقرا احفظ اراجع اذاكر ادرس اتعلم اتدرب اتمرن العب اروح امشي اسافر احجز الغي اجدد ادفع اسدد احول اسحب استلم اسلم اخلص اكمل ابدا اجهز احضر اسوي اعمل اشوف اتابع افحص اكشف اطلب اطبع اصور اقدم ابحث ادور انزل اطلع ارجع اخذ اخد افتح اقفل اعدل احدث اضيف امسح اصلي اصوم اتصدق ازكي انام اصحي البس احلق اكوي انقل اربط اخطط اقارن اسال استفسر اتفق اوقع اسجل اشترك اغير ابدل ارفع انشر احلل احسب اقيس اعطي اهدي اسقي ازرع ادهن اعلق اشحن اعبي اتاكد اتواصل اناقش اتفرج اسمع اعزم استقبل اودع اركن اكلمه ارتاح اخيط').split(' ').forEach(function (v) { VB[v] = 1; });
    var LEAD = /^(?:سلفت|استلفت|تسلفت|صليت|فطرت|تغديت|تعشيت|ناقصني|ناقصنا|قدمت|لقيت|محاضره|مقابله|فاتوره|اشتراك|هدفي|ناوي|راح|لازم|ابغي|ابغا|ابي|ودي|محتاج|ضروري|عندي|صرفت|دفعت|اشتريت|استلمت|ذكرني|مهمه|موعد|اجتماع|حفظت|راجعت|شربت|مشيت|نمت|وزني|تمرنت|اكلت|بانتظار|فكره|هدف|سددت)$/;
    var LINK = /^(?:ثم|وثم|وبعدين|بعدين|وبعدها|وبعده|وكمان|كمان|وايضا|ايضا|وبرضو)$/;
    var starts = function (k) { var m; return !!VB[k] || LEAD.test(k) || !!((m = /^[هحب]ا?(\S{2,})$/.exec(k)) && VB['ا' + m[1]]); };
    P.split = function (text) {
      var lines = String(text).split(/\n+/).map(function (l) { return l.replace(/^\s*(?:[-*•]|\d{1,2}[.)])\s+/, '').trim(); }).filter(Boolean), out = [];
      lines.forEach(function (line) {
        var w = line.split(/\s+/), cur = [], exp = false;
        w.forEach(function (tok, i) {
          var k = N(tok.replace(/[،,؛;.!؟?:]+$/, '')), prev = w[i - 1] || '', brk = false, tk = tok, cm = /[،,؛;]$/.test(prev), nx = N(w[i + 1] || '').replace(/[^\u0621-\u064a0-9]/g, '');
          if (i && cur.length) {
            if (/^و./.test(k) && starts(k.slice(1))) { brk = true; tk = tok.replace(/^و/, ''); }
            else if (LINK.test(k) && starts(nx.replace(/^و(?=.{3,})/, ''))) { brk = true; tk = ''; }
            else if (cm && starts(k)) brk = true;
            else if (exp && /\d/.test(cur.join(' ')) && /^و[\u0621-\u064a]{2,}/.test(k) && !/^(?:ونص|وربع|وثلث|واحد|واحده|وحده)$/.test(k) && w.slice(i + 1, i + 4).some(function (z) { return /\d/.test(z); })) { brk = true; tk = tok.replace(/^و/, ''); }
            else if (exp && ((/^و\d/.test(k) && !/^(?:نص|ربع)/.test(nx)) || (k === 'و' && /^\d/.test(nx)))) { brk = true; tk = k === 'و' ? '' : tok.replace(/^و/, ''); }
          }
          if (brk) { out.push(cur.join(' ')); cur = exp && /\d/.test(tk + w.slice(i + 1, i + 4).join('')) && !starts(k.replace(/^و/, '')) ? ['صرفت'] : []; }
          if (/^و?(?:صرفت|دفعت|اشتريت|سددت)$/.test(k)) exp = true; else if (brk && starts(k.replace(/^و/, ''))) exp = false;
          if (tk) cur.push(tk);
        });
        if (cur.length) out.push(cur.join(' '));
      });
      return out.map(function (s) { return s.replace(/^[\s،,؛;.]+|[\s،,؛;]+$/g, '').trim(); }).filter(function (s) { return s.length > 1; });
    };
    var DATE1 = /^(?:(?:و?(?:بكره|بكرا|غدا|غد|اليوم|الليله))|بعد (?:بكره|غد|غدا|يومين|اسبوع)|(?:يوم )?(?:الاحد|الاثنين|الثلاثاء|الاربعاء|الخميس|الجمعه|السبت)|يوم \d{1,2})(?=\s|$)/;
    /* «بكرة عندي موعد…» تُقرأ مثل «عندي موعد… بكرة» */
    function turn(seg) { var w = seg.split(/\s+/), m = DATE1.exec(N(seg)); if (!m) return seg; var k = m[0].split(' ').length; return k < w.length ? w.slice(k).concat(w.slice(0, k)).join(' ') : seg; }
    var WK = { 'احد': 0, 'اثنين': 1, 'ثلاثاء': 2, 'اربعاء': 3, 'خميس': 4, 'جمعه': 5, 'سبت': 6 };
    /* «كل يوم»، «كل خميس»، «شهريًا»: تكرار صريح فقط */
    function rep(seg, today) {
      var w = seg.split(/\s+/), n = w.map(function (x) { return N(x.replace(/[،,.؛]+$/, '')); });
      for (var i = 0; i < n.length; i++) {
        var q = n[i] === 'كل' ? (n[i + 1] || '').replace(/^ال/, '') : '', r = { 'يوم': 'daily', 'ليله': 'daily', 'اسبوع': 'weekly', 'شهر': 'monthly', 'سنه': 'yearly' }[q] || (q in WK ? 'weekly' : '') || { 'يوميا': 'daily', 'اسبوعيا': 'weekly', 'شهريا': 'monthly', 'سنويا': 'yearly' }[n[i]];
        if (r) { var rest = w.slice(0, i).concat(w.slice(i + (q ? 2 : 1))).join(' '); if (!rest) return null; return { r: r, d: q in WK ? O.addDays(today, (WK[q] - dow(today) + 7) % 7) : '', s: rest }; }
      }
      return null;
    }
    function one(seg, today) { return (X.command && X.command(seg, today)) || O.parseCommand(X.english ? X.english(seg) : seg, today) || null; }
    /* جملة تبدأ بفعل مضارع للمتكلم («أكلم السباك») مهمة واضحة، ومع «أشتري» بلا تاريخ احتياج شراء */
    function verb(seg, today) {
      var rest = N(seg), m = DATE1.exec(rest), body = m ? rest.slice(m[0].length).trim() : rest, v = body.split(' ')[0];
      if (!VB[v]) return null;
      var f = O.parseCommand('مهمة ' + seg, today); if (!f || f.kind !== 'task') return null;
      if (v === 'اشتري' && !f.date) return { kind: 'need', title: f.title.replace(/^\S+\s+/, '') };
      return f;
    }
    /* ---------- صيغ يومية لا تبدأ بكلمة أمر: الأكل، الصلاة، الهدف، النواقص، الوظيفة، المناسبة ---------- */
    var KEY = function (x) { return N(x.replace(/[،,.؛;:!؟?]+$/, '')); }, own = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); }, tidy = function (l) { return l.join(' ').replace(/[،,.؛;:!؟?\s]+$/, '').trim(); };
    P.debtTitle = function (side, n) { return side === 'owed' ? 'لي عند ' + n : 'عليّ ' + (/^ال/.test(n) ? 'لل' + n.slice(2) : 'ل' + n); };
    var FILLW = /^(?:انا|احنا|اليوم|الحين|توي|توني|دلوقتي|طيب|يلا|بس|والله|عندي|عندنا|في|فيه|اضف|سجل)$/;
    var skip = function (K) { var a = 0; while (a < 3 && a < K.length - 1 && FILLW.test(K[a])) a++; return a; };
    var MEALV = { 'اكلت': '', 'اكلنا': '', 'فطرت': 'breakfast', 'افطرت': 'breakfast', 'تغديت': 'lunch', 'اتغديت': 'lunch', 'تعشيت': 'dinner', 'اتعشيت': 'dinner' };
    var MSLOT = { 'الفطور': 'breakfast', 'الافطار': 'breakfast', 'الغدا': 'lunch', 'الغداء': 'lunch', 'العشا': 'dinner', 'العشاء': 'dinner' };
    var PRK = { 'الفجر': 'f', 'الصبح': 'f', 'الظهر': 'd', 'الجمعه': 'd', 'العصر': 'a', 'المغرب': 'm', 'العشاء': 's', 'العشا': 's' }, PRT = { f: 'fajr', d: 'dhuhr', a: 'asr', m: 'maghrib', s: 'isha' };
    var PLACES = [['home', /^(?:ب?ال)?(?:منزل|بيت|شقه)$/], ['work', /^(?:ب?ال)?(?:شغل|عمل|دوام|مكتب|شركه|موقع)$/], ['learning', /^(?:ب?ال)?(?:جامعه|كليه|دراسه)$/]];
    var CTRY = [['SA', /^(?:ب|في)?(?:ال)?(?:سعوديه|رياض|جده|دمام|خبر|جبيل|ينبع|نيوم|مكه)$/], ['AE', /^(?:ب|في)?(?:ال)?(?:امارات|دبي|ابوظبي|شارقه)$/], ['QA', /^(?:ب|في)?(?:ال)?(?:قطر|دوحه)$/]];
    var EVN = /^(?:موعد|اجتماع|مقابله|محاضره|امتحان|اختبار|عزيمه|مباراه|حفله)$/, BLN = /^(?:فاتوره|قسط|التزام|اشتراك|ايجار)$/;
    var names = { f: 'الفجر', d: 'الظهر', a: 'العصر', m: 'المغرب', s: 'العشاء' };
    /* هدف فيه رقم معدود: «أقرأ 12 كتاب» */
    function goalNum(f) { var W = f.title.split(/\s+/), K = W.map(KEY), i; if (f.measure || /وزن|اوصل|انزل|انقص|ازيد|اخس/.test(K.join(' '))) return f; for (i = 0; i < K.length - 1; i++) if (/^\d{1,6}$/.test(K[i]) && /^(?:كتاب|كتب|كتابا|دوره|دورات|كورس|كورسات|صفحه|سوره|سور|جزء|اجزاء|مره|مرات|درس|دروس|مشروع|مشاريع|عميل|عملاء|فيديو|فيديوهات)$/.test(K[i + 1])) { f.measure = 'count'; f.target = +K[i]; f.current = 0; f.unit = tidy([W[i + 1]]); break; } return f; }
    function needMax(f) { var W = f.title.split(/\s+/), K = W.map(KEY), i; for (i = 1; i < K.length - 1; i++) if (/^(?:و?ب?ميزاني(?:ه|ته|تها|تي)|ب?حدود)$/.test(K[i]) && /^\d+$/.test(K[i + 1])) { f.budget = +K[i + 1]; f.title = tidy(W.slice(0, i).concat(W.slice(i + 2 + (CUR.test(K[i + 2] || '') ? 1 : 0)))); break; } return f; }
    function more(seg, today, env) {
      var W = seg.split(/\s+/), K = W.map(KEY), a = skip(K), rest = W.slice(a + 1), rk = K.slice(a + 1), i, j, f, keep = [];
      if (own(MEALV, K[a]) && rk.length && !/^(?:دواء|دوا|حبوب|حبه|الدواء)$/.test(rk[0])) {
        rk = rk.map(function (x) { return x.replace(/^و(?=\d)/, ''); });
        var slot = MEALV[K[a]], kc = null, pr = null, H = env && env.hm ? +env.hm.slice(0, 2) : -1;
        for (i = 0; i < rk.length; i++) {
          if (/^\d/.test(rk[i]) && /^(?:سعره|سعرات|كالوري|كالوريز|كالوريات|kcal|cal)$/.test(rk[i + 1] || '')) { kc = parseFloat(rk[i]); i++; continue; }
          if (/^\d/.test(rk[i]) && (rk[i + 1] === 'بروتين' || (/^(?:جرام|جم|غرام)$/.test(rk[i + 1] || '') && rk[i + 2] === 'بروتين'))) { pr = parseFloat(rk[i]); i += rk[i + 1] === 'بروتين' ? 1 : 2; continue; }
          if (/^(?:علي|في|ع)$/.test(rk[i]) && own(MSLOT, rk[i + 1] || '')) { slot = MSLOT[rk[i + 1]]; i++; continue; }
          if (/^(?:حوالي|تقريبا|فيها|يعني)$/.test(rk[i])) continue; keep.push(rest[i]);
        }
        if (!slot) slot = H >= 4 && H < 11 ? 'breakfast' : H >= 11 && H < 17 ? 'lunch' : H >= 17 && H < 23 ? 'dinner' : 'snack';
        return { kind: 'meal', title: tidy(keep).replace(/\s+و$/, '') || 'وجبة', slot: slot, kcal: kc, p: pr, date: today };
      }
      /* الماء بالأكواب واللترات، والدواء والمكمل كما يسمّيه المستخدم */
      if (/^(?:شربت|اشربت)$/.test(K[a]) && /(?:^|\s)(?:ماء|مويه|ميه|مايه|الماء|المويه)(?=\s|$)/.test(rk.join(' '))) { var wn = { 'لتر': 1, 'لترين': 2, 'كوب': .25, 'كاس': .25, 'كاسه': .25, 'كوبايه': .25, 'كوبين': .5, 'كاستين': .5, 'كوبايتين': .5 }, hv = { 'نص': .5, 'نصف': .5, 'ربع': .25 }, n1 = /^\d+(?:\.\d+)?$/.test(rk[0]) ? +rk[0] : 0, u1 = n1 ? rk[1] : rk[0], v1 = 0; if (own(hv, rk[0]) && rk[1] === 'لتر') v1 = hv[rk[0]]; else if (n1 && /^لتر/.test(u1)) v1 = n1 + (rk[2] === 'ونص' ? .5 : 0); else if (n1 && /^(?:كوب|كاس|كوبا)/.test(u1)) v1 = n1 * .25; else if (n1 && /^(?:مل|ملي)$/.test(u1)) v1 = n1 / 1000; else if (own(wn, u1)) v1 = wn[u1] + (rk[1] === 'ونص' ? .5 : 0); if (v1) return { kind: 'health', metric: 'water', value: String(v1), date: today, title: 'الماء' }; }
      if (/^(?:اخذت|خذيت|اخدت|خدت|اكلت)$/.test(K[a]) && /^(?:ال)?(?:دواء|دوا|علاج|حبه|حبوب|فيتامين|فيتامينات|مكمل|كرياتين|اوميجا|برشامه)$/.test(rk[0] || '')) return { kind: 'health', metric: 'supplement', note: tidy(rest), date: today, title: 'مكمل أو دواء مسجَّل' };
      /* ديون: لي عند شخص، أو عليّ لشخص. تسجيل فقط */
      var mn = /(?:^|\s)(\d[\d,]*)(?=\s|$)/.exec(K.join(' ')), who = function (l) { l = l.filter(function (x) { var k = KEY(x); return k && !/^[\d,]+$/.test(k) && !CUR.test(k) && !/^(?:الف|الاف)$/.test(k); }); while (l.length > 1 && /^(?:من|ب|عند|مبلغ|قدره|دين|سلف|سلفه|لي|علي|مدين|مديون)$/.test(KEY(l[0]))) l.shift(); while (l.length > 1 && /^(?:من|ب|مبلغ|دين|سلف|سلفه|لي|مدين|امس|اليوم)$/.test(KEY(l[l.length - 1]))) l.pop(); return tidy(l).replace(/^لل(?=\S{3,})/, 'ال').replace(/^ل(?=[أ-ي]{3,})/, ''); }, nm, side = '';
      if (mn) {
        if (/^(?:سلفت|اقرضت|دينت|سلفته)$/.test(K[a])) { side = 'owed'; nm = who(rest); } else if (/^(?:استلفت|تسلفت|اقترضت|استدنت|اتسلفت)$/.test(K[a])) { side = 'debt'; nm = who(rest); }
        else if (/(?:^|\s)مدين لي(?=\s|$)/.test(K.join(' ')) || (/^لي$/.test(K[a]) && /^(?:عند|علي|مبلغ|فلوس|دين)$/.test(rk[0] || '')) || (K[a] === 'عند' && K.indexOf('لي') > a)) { side = 'owed'; nm = who(W.slice(a)); } else if (/^(?:علي|عليا)$/.test(K[a]) && (/^دين$/.test(rk[0] || '') || rk.some(function (k) { return /^ل[^ي]/.test(k); }))) { side = 'debt'; nm = who(rest); } else if (/^(?:مدين|مديون)$/.test(K[a])) { side = 'debt'; nm = who(rest); }
        var pk = O.pickAmount(K.join(' '));
        if (side && nm) return { kind: 'bill', btype: side, title: P.debtTitle(side, nm), who: nm, amount: pk && pk.amount || O.parseAmount(mn[1]), repeat: 'none' };
      }
      if (K[a] === 'صليت') {
        var ks = ''; if (!rk.length) return null;
        for (i = 0; i < rk.length; i++) { var q = rk[i].replace(/^و(?=ال)/, ''); if (own(PRK, q)) { if (ks.indexOf(PRK[q]) < 0) ks += PRK[q]; } else if (q === 'الصلوات') ks = 'fdams'; else if (!/^(?:في|المسجد|بالمسجد|جماعه|حاضر|الحمدلله|الحمد|لله|اليوم|كل|كلها|وقتها|علي|صلاه)$/.test(q)) return null; }
        return ks ? { kind: 'salah', ks: ks, date: today, title: 'صلاة ' + ks.split('').map(function (k) { return names[k]; }).join(' و') } : null;
      }
      if (/^(?:هدفي|حلمي)$/.test(K[a]) && rk.length) { i = /^(?:ان|اني|انه|هو)$/.test(rk[0]) ? 1 : 0; f = tidy(rest.slice(i)); return f ? goalNum({ kind: 'goal', title: f }) : null; }
      j = K.indexOf('مهمه'); if (j >= 0 && j <= a + 1 && K[j + 1]) {
        var pr2 = K[j + 1] === 'في', p = pr2 ? j + 2 : j + 1, dm = PLACES.filter(function (x) { return x[1].test(K[p] || ''); })[0];
        if (dm && (pr2 || /^بال/.test(K[p]) || /[:،,]$/.test(W[p]))) { f = O.parseCommand('مهمة ' + (tidy(W.slice(p + 1)) || W.slice(j).join(' ')), today); if (f && f.kind === 'task') { f.domain = dm[0]; return f; } }
      }
      if (/^(?:ناقصني|ناقصنا|ينقصني|ينقصنا|محتاجين)$/.test(K[a]) && rk.length && !(K[a] === 'محتاجين' && /^ن/.test(rk[0]))) {
        var its = [], cur = []; rest.forEach(function (tok, n) { if (n && (/^و\S{3,}/.test(rk[n]) || /[،,]$/.test(rest[n - 1]))) { its.push(cur); cur = [/^و\S{3,}/.test(rk[n]) ? tok.replace(/^و/, '') : tok]; } else cur.push(tok); }); its.push(cur);
        return its.map(tidy).filter(Boolean).map(function (x) { return needMax({ kind: 'need', title: x, home: /نا$|ين$/.test(K[a]) || null }); });
      }
      if (K[a] === 'محتاج' && rk.length > 2 && !VB[rk[0]] && /ميزاني/.test(rk.join(' '))) { f = needMax({ kind: 'need', title: tidy(rest) }); if (f.budget) return f; }
      j = K.findIndex(function (k) { return /^(?:وظيفه|لوظيفه)$/.test(k); }); if (j >= 0 && j <= a + 2 && W[j + 1] && K.slice(a, j).every(function (k) { return /^(?:لقيت|شفت|وجدت|حصلت|قدمت|تقدمت|علي|عجبتني|جاني|جاتني|جتني)$/.test(k); })) {
        var T2 = W.slice(j + 1), k2 = K.slice(j + 1), cc = 'OT', co = ''; for (i = k2.length - 1; i >= 1; i--) { var hit = CTRY.filter(function (c) { return c[1].test(k2[i]); })[0]; if (hit) { cc = hit[0]; var n0 = /^(?:في|ب)$/.test(k2[i - 1]) ? i - 1 : i; T2.splice(n0, i - n0 + 1); k2.splice(n0, i - n0 + 1); i = n0; } }
        i = k2.findIndex(function (k) { return /^ب?شركه$/.test(k); }); if (i > 0) { co = tidy(T2.slice(i + 1)); T2 = T2.slice(0, /^(?:في|لدي|مع|عند)$/.test(k2[i - 1]) ? i - 1 : i); }
        f = tidy(T2); if (f) return { kind: 'job', title: f, company: co, country: cc, stage: K.slice(a, j).some(function (k) { return /قدمت/.test(k); }) ? 'applied' : 'saved' };
      }
      if (/(?:^|\s)(?:ميلاد\S*|ذكري)(?=\s|$)/.test(K.join(' '))) { f = O.parseCommand('موعد ' + seg, today); return f && f.kind === 'event' && f.date ? Object.assign(f, { repeat: 'yearly', etype: 'occasion' }) : { kind: 'event', title: tidy(W), repeat: 'yearly', etype: 'occasion', miss: ['date'] }; }
      return null;
    }
    /* نوع واضح تنقصه معلومة: يُسأل عنها بدل أن يضيع في الوارد أو تُخترع */
    function missing(seg, today) {
      var W = seg.split(/\s+/), K = W.map(KEY), a = skip(K), f;
      if (EVN.test(K[a])) { f = O.parseCommand('موعد ' + W.slice(K[a] === 'موعد' ? a + 1 : a).join(' ') + ' اليوم', today); return f && f.kind === 'event' ? { kind: 'event', title: f.title, time: f.time, end: f.end, amb: f.amb, miss: ['date'] } : { kind: 'event', title: tidy(W.slice(a)), miss: ['date'] }; }
      if (BLN.test(K[a])) { var body = W.slice(K[a] === 'التزام' ? a + 1 : a).join(' '), pk = O.pickAmount(body), amt = pk && pk.amount, tt = tidy((amt ? pk.rest : body).split(' ').filter(function (x) { return !CUR.test(KEY(x)); })); return { kind: 'bill', title: tt || 'التزام', amount: amt || undefined, repeat: 'none', btype: K[a] === 'اشتراك' ? 'subscription' : K[a] === 'قسط' ? 'installment' : '', miss: amt ? ['date'] : ['amount', 'date'] }; }
      if (/^(?:صرفت|دفعت|اشتريت|سددت|مصروف)$/.test(K[a]) && W[a + 1] && !/\d/.test(K.join(' '))) return { kind: 'expense', title: tidy(W.slice(a + 1)).replace(/^(?:على|علي|في)\s+/, ''), date: today, miss: ['amount'] };
      return null;
    }
    function planned(seg, today) { var K = seg.split(/\s+/).map(KEY); if (!/(?:^|\s)عند(?:ي|نا)(?=\s)/.test(K.join(' '))) return null; var f = O.parseCommand('موعد ' + turn(seg).replace(/(^|\s)عند(?:ي|نا)(?=\s)/, ' ').trim(), today); return f && f.kind === 'event' && f.date ? f : null; }
    /* «هكلم»، «راح أكلم»، «ناوي أكلم» ← «أكلم» */
    function future(seg) {
      var W = seg.split(/\s+/), K = W.map(KEY), m = DATE1.exec(N(seg)), a = m ? m[0].split(' ').length : 0; a += a < K.length ? skip(K.slice(a)) : 0; if (!K[a]) return seg;
      if (/^(?:راح|رح|حا|ها|ناوي|اريد|اود|حاب|حابب|بغيت|المفروض|مفروض|مفترض)$/.test(K[a]) && VB[(K[a + 1] || '')]) { W.splice(a, 1); return W.join(' '); }
      if (!VB[K[a]] && (m = /^[هحب]ا?(\S{2,})$/.exec(K[a])) && VB['ا' + m[1]]) { W[a] = 'أ' + W[a].slice(1).replace(/^[اأ]/, ''); return W.join(' '); }
      return seg;
    }
    var PAST = /^(?:امس|امبارح|البارح|البارحه)$/, BACK = /^(?:expense|income|health|meal|salah)$/;
    /* «بعد ساعة»، «بعد 10 دقايق»: تُحسب من ساعة الجهاز. «بعد المغرب»: من مواقيت مدينتك */
    function relTime(seg, env) {
      if (!env || !env.hm) return null; var W = seg.split(/\s+/), K = W.map(KEY), i, n = 0, len = 0, q = { 'نص': 30, 'نصف': 30, 'ربع': 15, 'ثلث': 20 };
      for (i = 0; i < K.length - 1; i++) { if (K[i] !== 'بعد') continue; var x = K[i + 1], y = K[i + 2] || '', z = K[i + 3] || '';
        if (/^\d{1,3}$/.test(x) && /^(?:دقيقه|دقايق)$/.test(y)) { n = +x; len = 3; } else if (/^\d{1,2}$/.test(x) && /^ساع(?:ه|ات)$/.test(y)) { n = +x * 60; len = 3; } else if (x === 'ساعه' || x === 'ساعتين') { n = x === 'ساعه' ? 60 : 120; len = 2; if (/^و(?:نص|ربع|ثلث)$/.test(y)) { n += q[y.slice(1)]; len = 3; } } else if (own(q, x) && y === 'ساعه') { n = q[x]; len = 3; }
        if (n) break; }
      if (!n) return null; var m = +env.hm.slice(0, 2) * 60 + +env.hm.slice(3) + n; return { s: W.slice(0, i).concat(W.slice(i + len)).join(' '), t: pad(Math.floor(m / 60) % 24) + ':' + pad(m % 60), d: m >= 1440 ? 1 : 0 };
    }
    /* الفهم الكامل: يرجع قائمة عناصر جاهزة للحفظ، أو قائمة فارغة إذا لم تتضح الجملة.
       env اختياري: {hm: ساعة الجهاز، pray: دالة مواقيت يوم}. عنصر فيه miss تنقصه معلومة يُسأل عنها. */
    P.read = function (text, today, env) {
      var full = String(text || '').trim().split(/\n+/).map(function (l) { return P.clock(P.digits(l.trim())).replace(/(^|\s)(?:ا?ل?نهارده|ا?ل?نهاردة)(?=[\s،,.]|$)/g, '$1اليوم').replace(/(^|\s)(?:باكر|باچر)(?=[\s،,.]|$)/g, '$1بكرة'); }).join('\n'); if (!full.trim()) return [];
      var segs = P.split(full), list = [], fd = '';
      if (segs.length > 1) { var dm = DATE1.exec(N(segs[0])); if (dm) { var q = O.parseCommand('مهمة ' + segs[0], today); fd = q && q.date || ''; } }
      segs.forEach(function (s, i) {
        var back = 0, wk = s.split(/\s+/), pi = wk.findIndex(function (x) { return PAST.test(KEY(x)); }), rt = relTime(s, env), src = rt ? rt.s : s;
        if (pi >= 0 && wk.length > 1) { back = pi && /^(?:اول|قبل)$/.test(KEY(wk[pi - 1])) ? 2 : 1; src = wk.slice(0, pi - (back === 2 ? 1 : 0)).concat(wk.slice(pi + 1)).join(' '); }
        src = future(src); var rp = rep(src, today), sg = rp ? turn(rp.s) + ' ' + (rp.d || today) : turn(src), x = more(rp ? rp.s : src, today, env);
        if (Array.isArray(x)) { x.forEach(function (q) { q.raw = s; list.push(q); }); return; }
        var f = x || one(sg, today) || verb(sg, today);
        if (back && (!f || !(BACK.test(f.kind) || (f.kind === 'bill' && f.btype)))) { back = 0; sg = turn(future(s)); f = one(sg, today) || verb(sg, today); }
        if ((!f || f.kind === 'inbox') && !/^(?:فكره|ملاحظه|وارد)/.test(N(s))) { var ms = missing(rp ? rp.s : src, today) || planned(src, today); if (ms) { f = ms; if (rp && f.kind === 'bill') f.repeat = rp.r === 'yearly' ? 'yearly' : 'monthly'; else if (rp) { f.repeat = rp.r; if (rp.d) { f.date = rp.d; delete f.miss; } } } }
        if (rp && f && f.miss && f.kind === 'bill') f.repeat = rp.r === 'yearly' ? 'yearly' : 'monthly';
        if (rp && f && f.kind === 'goal' && rp.r === 'daily') f.measure = 'habit'; else if (rp && !(f && f.miss)) { if (!f || f.kind === 'inbox') f = O.parseCommand('مهمة ' + sg, today); if (f && (f.kind === 'task' || f.kind === 'event' || (f.kind === 'bill' && (rp.r === 'monthly' || rp.r === 'yearly')))) f.repeat = rp.r; else if (!x) f = null; }
        if (rp && f && f.kind === 'task' && /\d/.test(rp.s) && /(?:^|\s)(?:اشتراك|قسط|ايجار)/.test(N(rp.s)) && (rp.r === 'monthly' || rp.r === 'yearly')) { var bf = O.parseCommand('التزام ' + sg, today); if (bf && bf.kind === 'bill') { f = bf; f.repeat = rp.r; f.btype = /قسط/.test(N(rp.s)) ? 'installment' : /اشتراك/.test(N(rp.s)) ? 'subscription' : ''; } }
        if (rp && f && f.kind === 'task' && /^(?:ادفع|اسدد)(?=\s)/.test(N(rp.s)) && /\d/.test(rp.s) && /^(?:monthly|yearly)$/.test(rp.r)) { var bp = O.parseCommand('التزام ' + rp.s.split(/\s+/).slice(1).join(' ') + ' اليوم', today); if (bp && bp.kind === 'bill' && bp.title) { f = bp; f.repeat = rp.r; } }
        if (f && f.kind === 'bill' && !f.miss && !/^(?:debt|owed)$/.test(f.btype) && (!f.date || (rp && !rp.d))) { delete f.date; f.miss = ['date']; }
        if (f && f.kind === 'bill' && f.miss && !f.date && f.miss.indexOf('date') < 0 && !/^(?:debt|owed)$/.test(f.btype)) f.miss.push('date');
        if (!f && segs.length > 1) { f = O.parseCommand('مهمة ' + s, today); if (f && f.kind !== 'task') f = null; if (f) f.guess = true; }
        if (!f) return;
        if (f.kind === 'health' && /^\d+(?:\.\d+)?$/.test(String(f.value || '')) && /\d\s+\S+\s+و(?:نص|نصف|ربع)(?=\s|$)|\d\s+و(?:نص|نصف|ربع)(?=\s|$)/.test(N(s))) f.value = String(+f.value + (/وربع/.test(N(s)) ? .25 : .5));
        if (back && f.kind !== 'bill') f.date = O.addDays(today, -back);
        if (rt && (f.kind === 'task' || f.kind === 'event') && !f.time) { f.date = O.addDays(today, rt.d); f.time = rt.t; delete f.amb; }
        if (f.kind === 'goal') goalNum(f); if (f.kind === 'need') needMax(f);
        if (f.kind === 'expense') f.title = f.title.replace(/^(?:على|علي|في|عشان|مقابل|ثمن)\s+(?=\S)/, '').replace(/^لل(?=\S{3,})/, 'ال');
        if (f.date && f.title) f.title = f.title.replace(/\s+(?:قبل|في|يوم|حتى|الى|إلى|بتاريخ|من)$/, '') || f.title;
        if (env && env.pray && !f.time && !f.amb && !f.miss && (f.kind === 'task' || f.kind === 'event')) { var pm = /(?:^|\s)بعد\s+(?:صلاه\s+)?(الفجر|الظهر|العصر|المغرب|العشاء|العشا|الجمعه)(?=\s|$)/.exec(N(s)); if (pm) { var pd = f.date || today, ptm = (env.pray(pd) || {})[PRT[PRK[pm[1]]]]; if (ptm && (f.date || !env.hm || ptm > env.hm)) { f.date = pd; f.time = ptm; } } }
        if (i && fd && f.kind === 'need' && /^(?:اشتري|اجيب)/.test(N(src))) { var nt = O.parseCommand('مهمة ' + src, today); if (nt && nt.kind === 'task') f = nt; }
        if (i && fd && !f.date && (f.kind === 'task' || f.kind === 'event')) f.date = fd;
        f.raw = segs.length > 1 ? s : String(text).trim(); list.push(f);
      });
      var z = list[list.length - 1]; if (segs.length > 1 && !fd && !/[،,؛;\n]/.test(full) && z && z.kind === 'task' && z.date && !z.repeat && list.every(function (f) { return f === z || (f.kind === 'task' && !f.date && !f.repeat); })) list.forEach(function (f) { f.date = z.date; });
      if (segs.length > 1 && list.every(function (f) { return f.guess; })) return [];
      return list;
    };
    /* المستخدم حدد الفترة: تُضبط الساعة ويُزال نصها من العنوان */
    P.settle = function (f, pm) {
      var a = f.amb; if (!a) return f; var h = +a.t.slice(0, 2) % 12 + (pm ? 12 : 0), o = Object.assign({}, f, { time: pad(h) + a.t.slice(2), title: t(f.title.replace(a.s, ' '), 500) || f.title });
      if (a.e && f.kind === 'task') o.title = f.title;
      if (a.e && f.kind === 'event') { var from = h * 60 + +a.t.slice(3), to = (+a.e.slice(0, 2) % 12 + (pm ? 12 : 0)) * 60 + +a.e.slice(3); if (to <= from) to += 720; if (to < 1440) o.end = pad(Math.floor(to / 60)) + ':' + pad(to % 60); }
      delete o.amb; return o;
    };

    /* ---------- التكرار ---------- */
    P.occurs = function (x, d) {
      if (!x.date || d < x.date) return false; if (!x.repeat || x.repeat === 'none') return x.date === d; if (x.until && d > x.until) return false;
      if (x.repeat === 'daily') return true; if (x.repeat === 'weekly') return diff(x.date, d) % 7 === 0;
      var last = new Date(Date.UTC(+d.slice(0, 4), +d.slice(5, 7), 0)).getUTCDate(), day = Math.min(O.anchorDay(x), last) === +d.slice(8);
      return x.repeat === 'monthly' ? day : day && x.date.slice(5, 7) === d.slice(5, 7);
    };
    P.next = function (x, after) { for (var i = 1; i <= 400; i++) { var d = O.addDays(after, i); if (P.occurs(x, d)) return d; } return null; };
    /* نسخ افتراضية من المواعيد المتكررة داخل مدى محدد؛ معرّفها يحمل ~ ولا تُحفظ أبدًا */
    P.expand = function (items, from, to) {
      var out = Object.assign({}, items);
      live(items).forEach(function (x) {
        if (x.kind !== 'event' || !x.repeat || x.repeat === 'none') return;
        for (var d = from > x.date ? from : O.addDays(x.date, 1), n = 0; d <= to && n < 400; d = O.addDays(d, 1), n++) if (d !== x.date && P.occurs(x, d)) out[x.id + '~' + d] = Object.assign({}, x, { id: x.id + '~' + d, date: d });
      });
      return out;
    };
    P.base = function (id) { return String(id).split('~')[0]; };
    /* إنجاز مهمة: المتكررة تنتقل لموعدها التالي وتُسجَّل في سجلها، وغيرها تكتمل */
    P.finish = function (x, today) {
      if (x.kind === 'task' && x.repeat && x.repeat !== 'none' && x.date) return { dom: O.anchorDay(x) > 28 ? O.anchorDay(x) : undefined, date: P.next(x, x.date > today ? x.date : O.addDays(today, 0)) || O.addDays(today, 1), hist: (x.hist || []).filter(function (d) { return d !== today; }).concat([today]).slice(-200), steps: (x.steps || []).map(function (s) { return { t: s.t, done: false }; }), status: 'new' };
      return { status: 'done' };
    };

    /* ---------- اليوم ---------- */
    var byT = function (a, b) { return (a.time || '99') < (b.time || '99') ? -1 : (a.time || '99') > (b.time || '99') ? 1 : a.created < b.created ? -1 : 1; };
    P.day = function (items, d, today) {
      var all = live(items), o = { events: [], tasks: [], done: [], bills: [], home: [], late: [], routines: [], follow: [] };
      all.forEach(function (x) {
        if (x.kind === 'event') { if (x.status !== 'done' && P.occurs(x, d)) o.events.push(x); }
        else if (x.kind === 'task') { if (x.off) return; if (x.status === 'done') { if (x.date === d || (!x.date && loc(x.updated) === d)) o.done.push(x); } else { if ((x.hist || []).indexOf(d) !== -1) o.done.push(x); if (x.date === d) o.tasks.push(x); else if (d === today && x.date && x.date < d && x.status !== 'deferred') o.late.push(x); } }
        else if (x.kind === 'bill') { if (x.status !== 'done' && (x.date === d || (d === today && x.date < d))) o.bills.push(x); }
        else if (x.kind === 'home') { if (x.status !== 'done' && x.date === d && ['warranty', 'maintenance', 'admin', 'family'].indexOf(x.htype) !== -1) o.home.push(x); }
        else if (x.kind === 'follow') { if (x.status !== 'done' && x.date === d) o.follow.push(x); }
        else if (x.kind === 'routine') { if (!x.paused && X.dueOn(x, d)) o.routines.push(x); }
      });
      ['events', 'tasks', 'bills', 'home', 'late', 'done'].forEach(function (k) { o[k].sort(k === 'late' ? O.byWhen : byT); });
      o.count = o.events.length + o.tasks.length + o.bills.length + o.home.length + o.follow.length;
      return o;
    };
    /* تعارض: موعدان متداخلان، أو يبدآن في نفس الساعة. يُعرض ولا يُغيَّر */
    P.conflicts = function (items, d) {
      var e = live(items).filter(function (x) { return x.kind === 'event' && x.time && x.status !== 'done' && P.occurs(x, d); }).sort(byT), out = [], m = function (s) { return +s.slice(0, 2) * 60 + +s.slice(3); };
      for (var i = 0; i < e.length; i++) for (var j = i + 1; j < e.length; j++) { var end = e[i].end ? m(e[i].end) : m(e[i].time) + 30; if (m(e[j].time) < end) out.push([e[i], e[j]]); }
      return out;
    };
    /* قوائم المهام: أربع نوافذ واضحة */
    P.tasks = function (items, today) {
      var o = { today: [], late: [], next: [], none: [], hold: [], done: [] };
      live(items).forEach(function (x) {
        if (x.kind !== 'task') return;
        if (x.status === 'done') o.done.push(x); else if (x.status === 'deferred') o.hold.push(x);
        else if (!x.date) o.none.push(x); else if (x.date < today) o.late.push(x); else if (x.date === today) o.today.push(x); else o.next.push(x);
      });
      var w = function (x) { return (x.status === 'doing' ? 0 : 1) + (x.priority === 'high' ? 0 : x.priority === 'low' ? 4 : 2) + (x.important ? 0 : 1); }, pr = function (a, b) { return w(a) - w(b) || byT(a, b); };
      o.today.sort(pr); o.none.sort(pr); o.late.sort(O.byWhen); o.next.sort(O.byWhen); o.hold.sort(O.byWhen); o.done.sort(function (a, b) { return a.updated < b.updated ? 1 : -1; });
      return o;
    };
    /* تذكير متدرّج: كل ما قرب الموعد ولم يبدأ العمل زادت الدرجة (1 مبكر، 2 قريب، 3 غدًا) */
    P.nudges = function (items, today) {
      return live(items).filter(function (x) { return x.kind === 'task' && x.date && x.date > today && x.status === 'new'; }).map(function (x) {
        var n = diff(today, x.date), big = x.important || x.priority === 'high', lv = n === 1 ? 3 : n <= 3 ? 2 : n <= (big ? 10 : 7) && diff(loc(x.created), today) >= 2 ? 1 : 0;
        return { item: x, lv: lv, days: n, why: n === 1 ? 'موعدها غدًا ولم تبدأها' : 'باقي ' + P.count(n, 'يوم', 'يومان', 'أيام') + ' ولم تبدأها' };
      }).filter(function (q) { return q.lv && (q.lv > 1 || q.item.important || q.item.priority === 'high'); }).sort(function (a, b) { return b.lv - a.lv || a.days - b.days; });
    };
    P.remText = function (m) { return m === 0 ? 'في وقته' : m < 0 ? 'بعده بـ ' + P.span(-m) : 'قبل ' + P.span(m); };
    P.span = function (m) { return m % 10080 === 0 ? P.count(m / 10080, 'أسبوع', 'أسبوعين', 'أسابيع') : m % 1440 === 0 ? P.count(m / 1440, 'يوم', 'يومين', 'أيام') : m % 60 === 0 ? P.count(m / 60, 'ساعة', 'ساعتين', 'ساعات') : P.count(m, 'دقيقة', 'دقيقتين', 'دقائق'); };
    /* بلا ساعة محددة نذكر اليوم، لا «الآن» */
    P.remWhen = function (m, tm) { return !tm && m === 0 ? 'اليوم' : !tm && m === 1440 ? 'بكرة' : m > 0 ? 'بعد ' + P.span(m) : m < 0 ? 'مضى ' + P.span(-m) : 'الآن'; };
    /* كل التنبيهات المستحقة بين لحظتين (بالوقت المحلي) */
    P.reminders = function (items, from, to, def) {
      var out = [], at = function (d, tm) { var p = d.split('-'), q = tm.split(':'); return new Date(+p[0], +p[1] - 1, +p[2], +q[0], +q[1]).getTime(); }, d0 = O.ymd(new Date(from)), span = Math.min(40, Math.ceil((to - from) / 864e5) + 31);
      var add = function (x, d, tm, list) { list.forEach(function (m) { var w = at(d, tm) - m * 6e4; if (w > from && w <= to) out.push({ at: w, x: x, d: d, t: x.time || null, m: m, key: x.id + '|' + d + '|' + m }); }); };
      live(items).forEach(function (x) {
        if (x.status === 'done') return;
        if (x.kind === 'event') { for (var i = 0; i <= span; i++) { var d = O.addDays(d0, i); if (P.occurs(x, d)) add(x, d, x.time || '09:00', x.rem || (x.time ? def.event || [] : [0])); } }
        else if (x.kind === 'task' && x.date && x.status !== 'deferred' && (x.time || x.rem)) add(x, x.date, x.time || '09:00', x.rem || [0]);
        else if (x.kind === 'bill' && x.date) add(x, x.date, '10:00', x.rem || [1440, 0]);
        else if (x.kind === 'follow' && x.date) add(x, x.date, '10:00', x.rem || [0]);
        else if (x.kind === 'wird' && x.at) { for (var k = 0; k <= Math.min(span, 8); k++) { var dd = O.addDays(d0, k); if (X.dueOn(x, dd) && x.checks.indexOf(dd) === -1) add(x, dd, x.at, [0]); } }
      });
      return out.sort(function (a, b) { return a.at - b.at; });
    };

    /* ---------- الهجري والمناسبات: تقديرية وتتبع تعديلك اليدوي ---------- */
    var HF = null; try { HF = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' }); } catch (e) {}
    P.HMONTHS = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
    P.hijri = function (d, shift) { if (!HF) return null; var o = {}; HF.formatToParts(utc(O.addDays(d, shift || 0))).forEach(function (q) { o[q.type] = parseInt(q.value, 10); }); return o.month ? { y: o.year, m: o.month, d: o.day } : null; };
    var OCC = { '1-1': 'رأس السنة الهجرية', '1-9': 'تاسوعاء', '1-10': 'عاشوراء', '9-1': 'بداية رمضان', '10-1': 'عيد الفطر', '12-9': 'يوم عرفة', '12-10': 'عيد الأضحى' };
    P.occasion = function (d, shift) { var h = P.hijri(d, shift); return h ? OCC[h.m + '-' + h.d] || null : null; };
    P.occasions = function (from, n, shift) { var out = []; for (var i = 0; i < n; i++) { var d = O.addDays(from, i), o = P.occasion(d, shift); if (o) out.push({ d: d, t: o }); } return out; };

    /* ---------- التغذية: مجموع ما سجلته، وقيم مرجعية تقديرية لكل 100 جرام ---------- */
    P.FOODS = [['أرز أبيض مطبوخ', 130, 2.7, 28.2, 0.3], ['صدر دجاج مطبوخ بدون جلد', 165, 31, 0, 3.6], ['بيض مسلوق', 155, 12.6, 1.1, 10.6], ['فول مطبوخ بدون زيت', 110, 7.6, 19.7, 0.4], ['عدس مطبوخ', 116, 9, 20.1, 0.4], ['تونة خفيفة معلبة بالماء', 116, 25.5, 0, 0.8], ['مكرونة مطبوخة', 158, 5.8, 30.9, 0.9], ['بطاطس مسلوقة', 87, 1.9, 20.1, 0.1], ['خبز قمح كامل', 266, 9.8, 55, 2.6], ['شوفان جاف', 389, 16.9, 66.3, 6.9], ['حليب كامل الدسم', 61, 3.2, 4.8, 3.3], ['زبادي كامل الدسم', 61, 3.5, 4.7, 3.3], ['لحم بقري مفروم مطبوخ', 250, 26, 0, 15], ['سمك بلطي مطبوخ', 128, 26.2, 0, 2.7], ['زبدة فول سوداني', 588, 25, 20, 50], ['موز', 89, 1.1, 22.8, 0.3], ['تمر', 282, 2.5, 75, 0.4], ['تفاح', 52, 0.3, 13.8, 0.2], ['برتقال', 47, 0.9, 11.8, 0.1], ['زيت زيتون', 884, 0, 0, 100]]
      .map(function (r) { return { title: r[0], per: 100, unit: 'جرام', kcal: r[1], p: r[2], c: r[3], f: r[4], est: true, ref: true }; });
    P.portion = function (food, amount) { var k = num(amount, 20000); if (!k) return null; var q = k / (food.per || 100), r = function (v) { return v == null ? null : Math.round(v * q * 10) / 10; }; return { kcal: r(food.kcal), p: r(food.p), c: r(food.c), f: r(food.f), g: food.unit === 'جرام' ? k : null, qty: k + ' ' + (food.unit || 'جرام'), est: !!food.est }; };
    P.nutrition = function (items, d) {
      var l = live(items).filter(function (x) { return x.kind === 'meal' && x.date === d; }).sort(function (a, b) { return a.created < b.created ? -1 : 1; }), s = { kcal: 0, p: 0, c: 0, f: 0 };
      l.forEach(function (x) { ['kcal', 'p', 'c', 'f'].forEach(function (k) { s[k] += x[k] || 0; }); }); ['kcal', 'p', 'c', 'f'].forEach(function (k) { s[k] = Math.round(s[k] * 10) / 10; });
      return { list: l, sum: s, est: l.some(function (x) { return x.est; }), gaps: l.filter(function (x) { return x.kcal == null; }).length };
    };

    /* ---------- التمرين ---------- */
    P.exercise = function (items, name) {
      var k = N(name), days = live(items).filter(function (x) { return x.kind === 'wo'; }).map(function (x) { var s = x.sets.filter(function (q) { return N(q.e) === k; }); return s.length ? { d: x.date, s: s, top: s.slice().sort(function (a, b) { return b.w - a.w || b.r - a.r; })[0], vol: s.reduce(function (a, q) { return a + q.w * q.r; }, 0) } : null; }).filter(Boolean).sort(function (a, b) { return a.d < b.d ? 1 : -1; });
      return { days: days, last: days[0] || null, best: days.map(function (q) { return Object.assign({ d: q.d }, q.top); }).sort(function (a, b) { return b.w - a.w || b.r - a.r; })[0] || null };
    };
    P.exercises = function (items) { var m = {}; live(items).forEach(function (x) { if (x.kind === 'wo') x.sets.forEach(function (s) { m[N(s.e)] = s.e; }); if (x.kind === 'prog') x.ex.forEach(function (e) { m[N(e.n)] = m[N(e.n)] || e.n; }); }); return Object.keys(m).map(function (k) { return m[k]; }).sort(); };
    P.trainDay = function (items, d) { return live(items).filter(function (x) { return x.kind === 'prog' && (!x.days.length || x.days.indexOf(dow(d)) !== -1); }); };

    /* ---------- الصلوات: سجل شهري واحد ---------- */
    P.PRAY = [['f', 'الفجر', 'fajr'], ['d', 'الظهر', 'dhuhr'], ['a', 'العصر', 'asr'], ['m', 'المغرب', 'maghrib'], ['s', 'العشاء', 'isha']];
    P.salahId = function (d) { return 'salah-' + d.slice(0, 7); };
    P.prayed = function (items, d) { var x = items[P.salahId(d)]; return x && !x.deleted && x.days ? x.days[String(+d.slice(8))] || '' : ''; };
    P.salahSet = function (items, d, k, now) {
      var id = P.salahId(d), x = items[id], day = String(+d.slice(8)), cur = P.prayed(items, d), v = cur.indexOf(k) === -1 ? cur + k : cur.replace(k, ''), days = Object.assign({}, x && x.days || {});
      if (v) days[day] = v; else delete days[day];
      var after = x ? Object.assign({}, x, { days: days, deleted: false, updated: now }) : O.makeItem({ kind: 'salah', title: 'صلوات ' + d.slice(0, 7), days: days }, id, now);
      return { id: id, before: x || null, after: after };
    };

    /* ---------- المال ---------- */
    P.spent = function (items, from, to) { return Math.round(live(items).reduce(function (a, x) { return x.kind === 'expense' && x.date >= from && x.date <= to ? a + x.amount * 100 : a; }, 0)) / 100; };
    /* مقارنة بالفترة السابقة حتى نفس اليوم منها، فلا يُقارن شهر ناقص بشهر كامل */
    P.compare = function (items, period, today) {
      var a, b, c, d; if (period === 'week') { a = O.addDays(today, -6); b = today; c = O.addDays(a, -7); d = O.addDays(a, -1); }
      else if (period === 'year') { a = today.slice(0, 5) + '01-01'; b = today; c = O.addMonths(a, -12); d = O.addMonths(today, -12); }
      else { a = today.slice(0, 8) + '01'; b = today; c = O.addMonths(a, -1); d = O.addMonths(today, -1); }
      var now = P.spent(items, a, b), was = P.spent(items, c, d); return { from: a, to: b, pfrom: c, pto: d, now: now, was: was, pct: was ? Math.round((now - was) * 100 / was) : null };
    };
    P.monthly = function (items) { return Math.round(live(items).reduce(function (s, x) { return x.kind === 'bill' && x.status !== 'done' ? s + (x.repeat === 'monthly' ? x.amount : x.repeat === 'yearly' ? x.amount / 12 : 0) : s; }, 0) * 100) / 100; };
    P.needState = function (x) { return x.bought || x.state === 'bought' ? 'bought' : x.state || (x.status === 'done' ? 'bought' : 'want'); };

    /* ---------- الموجز: جمل قصيرة تُقرأ أو تُسمع ---------- */
    P.brief = function (items, st) {
      var T = st.today, L = [], ev = st.evening, d = ev ? O.addDays(T, 1) : T, day = P.day(items, d, ev ? d : T), name = function (l, n) { return l.slice(0, n).map(function (x) { return x.title + (x.time ? ' الساعة ' + st.time(x.time) : ''); }).join('، ') + (l.length > n ? ' وغيرها' : ''); };
      if (ev) { var r = X.report(items, T, T); L.push(r.done.length ? 'أنجزت اليوم ' + P.count(r.done.length, 'مهمة واحدة', 'مهمتين', 'مهام') + '.' : 'ما سجّلت إنجاز مهام اليوم.'); var left = P.tasks(items, T).today.length; if (left) L.push('وباقي من اليوم ' + P.count(left, 'مهمة واحدة', 'مهمتان', 'مهام') + '.'); if (r.expense) L.push('صرفت اليوم ' + st.money(r.expense) + '.'); }
      var w = ev ? 'بكرة' : 'اليوم';
      L.push(day.events.length ? 'عندك ' + w + ' ' + P.count(day.events.length, 'موعد واحد', 'موعدان', 'مواعيد') + ': ' + name(day.events, 4) + '.' : 'ما عندك مواعيد ' + w + '.');
      if (day.tasks.length) L.push('والمطلوب ' + P.count(day.tasks.length, 'مهمة واحدة', 'مهمتان', 'مهام') + ': ' + name(day.tasks, 5) + '.');
      if (!ev && day.late.length) L.push('وفيه ' + P.count(day.late.length, 'مهمة متأخرة', 'مهمتان متأخرتان', 'مهام متأخرة') + '، أقدمها ' + day.late[0].title + '.');
      if (day.bills.length) L.push('والتزامات تستحق: ' + day.bills.slice(0, 3).map(function (x) { return x.title + ' ' + st.money(x.amount); }).join('، ') + '.');
      var cf = P.conflicts(items, d); if (cf.length) L.push('انتبه: ' + cf[0][0].title + ' يتعارض مع ' + cf[0][1].title + '.');
      if (!ev) { var hz = X.hifzStats(items, T).due.length; if (hz) L.push('وعندك ' + P.count(hz, 'مقطع واحد', 'مقطعان', 'مقاطع') + ' للمراجعة من القرآن.'); var fu = X.followups(items, T).filter(function (q) { return q.late && q.item.kind === 'follow'; }).length; if (fu) L.push('و' + P.count(fu, 'متابعة واحدة', 'متابعتان', 'متابعات') + ' حان وقتها.'); }
      return L;
    };

    /* ---------- بحث بفلاتر ---------- */
    P.search = function (items, q, f) {
      f = f || {}; var r = N(q) ? X.search(items, q) : Object.keys(items).map(function (k) { return { item: items[k], snip: '' }; }).filter(function (x) { return !x.item.deleted; });
      return r.filter(function (z) { var x = z.item, d = x.date || loc(x.created); if (x.kind === 'pref' || x.kind === 'salah') return false; return (!f.kind || x.kind === f.kind) && (!f.from || d >= f.from) && (!f.to || d <= f.to) && (!f.project || x.parent === f.project || x.id === f.project) && (!f.who || N([x.title, x.who, x.company, x.note, (x.people || []).map(function (p) { return p.name; }).join(' ')].join(' ')).indexOf(N(f.who)) !== -1); });
    };
    P.people = function (items) { var m = {}; live(items).forEach(function (x) { if (x.who) m[N(x.who)] = x.who; (x.people || []).forEach(function (p) { m[N(p.name)] = p.name; }); if (x.kind === 'home' && x.htype === 'contact') m[N(x.title)] = x.title; }); return Object.keys(m).map(function (k) { return m[k]; }).sort(); };
    /* ---------- تواريخ صريحة داخل نص (بريد مثلًا)، بالعربية والإنجليزية. اقتراح فقط ---------- */
    var EM = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
    P.dates = function (text, today) {
      var out = [], seen = {}; String(text || '').split(/\n+/).slice(0, 200).forEach(function (line) {
        if (/^\s*(?:>|On .+wrote:|في .+كتب)/.test(line)) return; var d = '', m, y0 = +today.slice(0, 4), mk = function (y, mo, dd) { var c = y + '-' + pad(mo) + '-' + pad(dd); return okDate(c) ? c : ''; };
        if ((m = /(\d{4})-(\d{2})-(\d{2})/.exec(line))) d = mk(+m[1], +m[2], +m[3]);
        else if ((m = /\b(\d{1,2})(?:st|nd|rd|th)?\s+(?:of\s+)?(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?,?(?:\s+(\d{4}))?/i.exec(line))) d = mk(m[3] ? +m[3] : y0, EM[m[2].toLowerCase()], +m[1]); else if ((m = /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s+(\d{4}))?/i.exec(line))) d = mk(m[3] ? +m[3] : y0, EM[m[1].toLowerCase()], +m[2]);
        else if (/(?:^|\s)(?:يوم\s+)?\d{1,2}\s+[\u0621-\u064a]{3,}|\d{1,2}\/\d{1,2}(?:\/\d{4})?/.test(line)) { var f = O.parseCommand('موعد ' + line, today); d = f && f.date || ''; }
        if (!d || d < today || seen[d]) return; var t2 = '', h = /\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/i.exec(line) || /(\d{1,2})(?::(\d{2}))?\s*(صباحا|صباحًا|مساء|مساءً|ص|م)(?=\s|$|[.،,])/.exec(line); if (h && +h[1] <= 12) t2 = pad(+h[1] % 12 + (/pm|م/i.test(h[3]) && !/^ص/.test(h[3]) ? 12 : 0)) + ':' + (h[2] || '00'); else if ((h = /\b([01]?\d|2[0-3]):([0-5]\d)\b/.exec(line))) t2 = pad(+h[1]) + ':' + h[2]; seen[d] = 1; out.push({ date: d, time: t2 && okTime(t2) ? t2 : '', line: t(line, 160) });
      }); return out.slice(0, 5);
    };
    return P;
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = make;
  else if (root.OSAI && root.OSAI2) { root.OSAI3 = make(root.OSAI, root.OSAI2); root.OSAI.setExt(function (it, f) { return root.OSAI3.extend(root.OSAI2.extend(it, f), f); }); }
})(this);
