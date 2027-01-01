/* OSAI core2: منطق خالص للأقسام 8 و16 إلى 31. بلا واجهة ولا تخزين، ويُختبر وحده. */
(function (root) {
  'use strict';
  function make(O) {
    var X = {};
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var okDate = function (s) { return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s)); };
    var t = function (v, n) { return String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, n); };
    var long = function (v, n) { return String(v == null ? '' : v).trim().slice(0, n) || null; };
    var int = function (v, a, b) { var n = Math.round(Number(v)); return v !== '' && v != null && isFinite(n) && n >= a && n <= b ? n : null; };
    var https = function (s) { return typeof s === 'string' && s.length <= 2000 && /^https:\/\/[^\s<>"]+$/.test(s) ? s : null; };
    var dayDiff = function (a, b) { return Math.round((Date.parse(b) - Date.parse(a)) / 864e5); };
    var dow = function (d) { return new Date(d + 'T12:00:00Z').getUTCDay(); };
    var live = O.live, loc = function (iso) { var d = new Date(iso); return isNaN(d) ? String(iso).slice(0, 10) : O.ymd(d); };

    /* ---------- القرآن ---------- */
    X.SURAHS = ('الفاتحة:7 البقرة:286 آل_عمران:200 النساء:176 المائدة:120 الأنعام:165 الأعراف:206 الأنفال:75 التوبة:129 يونس:109 هود:123 يوسف:111 الرعد:43 إبراهيم:52 الحجر:99 النحل:128 الإسراء:111 الكهف:110 مريم:98 طه:135 الأنبياء:112 الحج:78 المؤمنون:118 النور:64 الفرقان:77 الشعراء:227 النمل:93 القصص:88 العنكبوت:69 الروم:60 لقمان:34 السجدة:30 الأحزاب:73 سبأ:54 فاطر:45 يس:83 الصافات:182 ص:88 الزمر:75 غافر:85 فصلت:54 الشورى:53 الزخرف:89 الدخان:59 الجاثية:37 الأحقاف:35 محمد:38 الفتح:29 الحجرات:18 ق:45 الذاريات:60 الطور:49 النجم:62 القمر:55 الرحمن:78 الواقعة:96 الحديد:29 المجادلة:22 الحشر:24 الممتحنة:13 الصف:14 الجمعة:11 المنافقون:11 التغابن:18 الطلاق:12 التحريم:12 الملك:30 القلم:52 الحاقة:52 المعارج:44 نوح:28 الجن:28 المزمل:20 المدثر:56 القيامة:40 الإنسان:31 المرسلات:50 النبأ:40 النازعات:46 عبس:42 التكوير:29 الانفطار:19 المطففين:36 الانشقاق:25 البروج:22 الطارق:17 الأعلى:19 الغاشية:26 الفجر:30 البلد:20 الشمس:15 الليل:21 الضحى:11 الشرح:8 التين:8 العلق:19 القدر:5 البينة:8 الزلزلة:8 العاديات:11 القارعة:11 التكاثر:8 العصر:3 الهمزة:9 الفيل:5 قريش:4 الماعون:7 الكوثر:3 الكافرون:6 النصر:3 المسد:5 الإخلاص:4 الفلق:5 الناس:6')
      .split(' ').map(function (s) { var a = s.split(':'); return { name: a[0].replace(/_/g, ' '), n: +a[1] }; });
    /* بداية كل جزء [السورة، الآية] حسب مصحف المدينة، ومجموع آياته */
    var JZ = [[1, 1], [2, 142], [2, 253], [3, 93], [4, 24], [4, 148], [5, 82], [6, 111], [7, 88], [8, 41], [9, 93], [11, 6], [12, 53], [15, 1], [17, 1], [18, 75], [21, 1], [23, 1], [25, 21], [27, 56], [29, 46], [33, 31], [36, 28], [39, 32], [41, 47], [46, 1], [51, 31], [58, 1], [67, 1], [78, 1]];
    X.juz = function (n) { var pos = function (q) { return X.SURAHS.slice(0, q[0] - 1).reduce(function (s, x) { return s + x.n; }, 0) + q[1]; }, a = JZ[n - 1]; return { surah: a[0], from: a[1], to: n < 30 && JZ[n][0] === a[0] ? JZ[n][1] - 1 : X.SURAHS[a[0] - 1].n, n: (n < 30 ? pos(JZ[n]) : 6237) - pos(a) }; };
    X.hifzName = function (x) { return x.juz ? 'الجزء ' + x.juz : X.SURAHS[x.surah - 1].name; }; X.hifzSpan = function (x) { return x.juz ? x.n + ' آية' : x.from + '–' + x.to; };
    X.LEVELS = [[1, 'جديد'], [2, 'ضعيف'], [3, 'جيد'], [4, 'متقن']];
    var GAP = { 1: 1, 2: 3, 3: 7, 4: 21 };
    X.hifzReview = function (x, level, today) { var l = int(level, 1, 4) || 1; return { level: l, last: today, date: O.addDays(today, GAP[l]), reviews: (x.reviews || 0) + 1 }; };
    X.hifzStats = function (items, today) {
      var all = live(items).filter(function (x) { return x.kind === 'hifz'; }), by = { 1: 0, 2: 0, 3: 0, 4: 0 };
      all.forEach(function (x) { by[x.level] += x.juz ? x.n : x.to - x.from + 1; });
      return { count: all.length, ayat: by[1] + by[2] + by[3] + by[4], by: by, due: all.filter(function (x) { return x.date && x.date <= today; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; }) };
    };
    /* نصيب اليوم = الباقي ÷ الأيام المتبقية المختارة، ثم يُضبط حسب الطاقة. لا يُفترض أن ما فات أُنجز. */
    X.planToday = function (p, today, energy) {
      var left = Math.max(0, p.to - p.cur), days = 0, d = today, sel = p.days && p.days.length ? p.days : [0, 1, 2, 3, 4, 5, 6];
      if (!left) return { left: 0, amount: 0, due: false, days: 0 };
      for (var i = 0; i < 1500 && d <= p.date; i++) { if (sel.indexOf(dow(d)) !== -1) days++; d = O.addDays(d, 1); }
      var base = Math.ceil(left / Math.max(1, days)), f = energy === 'low' ? 0.5 : energy === 'high' ? 1.5 : 1;
      return { left: left, days: days, late: p.date < today, amount: Math.min(left, Math.max(1, Math.round(base * f))), due: sel.indexOf(dow(today)) !== -1 };
    };

    /* ---------- مواقيت الصلاة: حساب فلكي محلي ---------- */
    X.METHODS = { egypt: ['الهيئة المصرية العامة للمساحة', 19.5, 17.5], makkah: ['أم القرى', 18.5, null], mwl: ['رابطة العالم الإسلامي', 18, 17] };
    X.CITIES = [['cairo', 'القاهرة', 30.0444, 31.2357, 'Africa/Cairo', 'egypt'], ['giza', 'الجيزة', 30.0131, 31.2089, 'Africa/Cairo', 'egypt'], ['alex', 'الإسكندرية', 31.2001, 29.9187, 'Africa/Cairo', 'egypt'], ['mansoura', 'المنصورة', 31.0409, 31.3785, 'Africa/Cairo', 'egypt'], ['tanta', 'طنطا', 30.7865, 31.0004, 'Africa/Cairo', 'egypt'], ['assiut', 'أسيوط', 27.1809, 31.1837, 'Africa/Cairo', 'egypt'], ['luxor', 'الأقصر', 25.6872, 32.6396, 'Africa/Cairo', 'egypt'], ['aswan', 'أسوان', 24.0889, 32.8998, 'Africa/Cairo', 'egypt'],
      ['makkah', 'مكة', 21.4225, 39.8262, 'Asia/Riyadh', 'makkah'], ['madinah', 'المدينة', 24.4672, 39.6112, 'Asia/Riyadh', 'makkah'], ['jeddah', 'جدة', 21.4858, 39.1925, 'Asia/Riyadh', 'makkah'], ['riyadh', 'الرياض', 24.7136, 46.6753, 'Asia/Riyadh', 'makkah'], ['dammam', 'الدمام', 26.4207, 50.0888, 'Asia/Riyadh', 'makkah'], ['dubai', 'دبي', 25.2048, 55.2708, 'Asia/Dubai', 'mwl'], ['abudhabi', 'أبوظبي', 24.4539, 54.3773, 'Asia/Dubai', 'mwl'], ['doha', 'الدوحة', 25.2854, 51.531, 'Asia/Qatar', 'makkah']];
    X.tzOffset = function (tz, date) {
      var d = new Date(date + 'T12:00:00Z');
      try {
        var p = {}; new Intl.DateTimeFormat('en-US', { timeZone: tz, hour12: false, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(d).forEach(function (q) { p[q.type] = +q.value; });
        return (Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute) - d.getTime()) / 36e5;
      } catch (e) { return -d.getTimezoneOffset() / 60; }
    };
    X.prayers = function (date, lat, lng, off, method) {
      var R = Math.PI / 180, m = X.METHODS[method] || X.METHODS.egypt, a = date.split('-').map(Number);
      var jd = Date.UTC(a[0], a[1] - 1, a[2]) / 864e5 + 2440587.5 - lng / 360;
      var fix = function (v, n) { v = v % n; return v < 0 ? v + n : v; };
      var sun = function (j) {
        var D = j - 2451545, g = fix(357.529 + 0.98560028 * D, 360), q = fix(280.459 + 0.98564736 * D, 360), L = fix(q + 1.915 * Math.sin(g * R) + 0.02 * Math.sin(2 * g * R), 360), e = 23.439 - 0.00000036 * D;
        var ra = fix(Math.atan2(Math.cos(e * R) * Math.sin(L * R), Math.cos(L * R)) / R / 15, 24), eq = q / 15 - ra;
        return { dec: Math.asin(Math.sin(e * R) * Math.sin(L * R)) / R, eq: eq > 12 ? eq - 24 : eq < -12 ? eq + 24 : eq };
      };
      var noon = function (h) { return 12 - sun(jd + h / 24).eq; };
      var at = function (ang, h, dir) {
        var s = sun(jd + h / 24), c = (-Math.sin(ang * R) - Math.sin(s.dec * R) * Math.sin(lat * R)) / (Math.cos(s.dec * R) * Math.cos(lat * R));
        if (c < -1 || c > 1) return NaN;
        return noon(h) + dir * Math.acos(c) / R / 15;
      };
      var asr = function (h) { var s = sun(jd + h / 24); return at(-Math.atan(1 / (1 + Math.tan(Math.abs(lat - s.dec) * R))) / R, h, 1); };
      var r = { fajr: at(m[1], 5, -1), sunrise: at(0.833, 6, -1), dhuhr: noon(12), asr: asr(13), maghrib: at(0.833, 18, 1) };
      r.isha = m[2] === null ? r.maghrib + 1.5 : at(m[2], 18, 1);
      var out = {};
      Object.keys(r).forEach(function (k) {
        if (isNaN(r[k])) { out[k] = null; return; }
        var mins = Math.round((r[k] + off - lng / 15) * 60 + (k === 'dhuhr' ? 1 : 0)); mins = ((mins % 1440) + 1440) % 1440;
        out[k] = pad(Math.floor(mins / 60)) + ':' + pad(mins % 60);
      });
      return out;
    };

    /* ---------- ملفات التقويم ICS ---------- */
    var esc = function (s) { return String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n'); };
    var fold = function (l) { var out = [], cur = '', n = 0; Array.from(l).forEach(function (c) { var b = c.codePointAt(0) > 0xffff ? 4 : c.charCodeAt(0) > 0x7ff ? 3 : c.charCodeAt(0) > 0x7f ? 2 : 1; if (n + b > 72) { out.push(cur); cur = ' '; n = 1; } cur += c; n += b; }); out.push(cur); return out.join('\r\n'); };
    X.ics = function (evs, stampIso) {
      var st = String(stampIso).replace(/[-:]/g, '').replace(/\.\d+/, ''), L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//OSAI//AR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
      evs.forEach(function (e) {
        var d = e.date.replace(/-/g, '');
        L.push('BEGIN:VEVENT', 'UID:' + e.id + '@osai', 'DTSTAMP:' + st);
        if (e.time) L.push('DTSTART:' + d + 'T' + e.time.replace(':', '') + '00', 'DURATION:PT' + (e.mins || 60) + 'M');
        else L.push('DTSTART;VALUE=DATE:' + d);
        if (e.repeat) L.push('RRULE:FREQ=' + e.repeat);
        L.push('SUMMARY:' + esc(e.title)); if (e.note) L.push('DESCRIPTION:' + esc(e.note));
        (e.alarms || []).forEach(function (m) { L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(e.title), 'TRIGGER:' + (m > 0 ? '-' : '') + 'PT' + Math.abs(m) + 'M', 'END:VALARM'); });
        L.push('END:VEVENT');
      });
      L.push('END:VCALENDAR'); return L.map(fold).join('\r\n') + '\r\n';
    };
    X.parseIcs = function (text) {
      var out = [], cur = null, inAl = 0, rec = 0, un = function (s) { return s.replace(/\\n/gi, ' ').replace(/\\([,;\\])/g, '$1'); };
      String(text).replace(/\r?\n[ \t]/g, '').split(/\r?\n/).forEach(function (l) {
        if (l === 'BEGIN:VEVENT') { cur = {}; return; }
        if (/^BEGIN:VALARM/.test(l)) inAl = 1; if (/^END:VALARM/.test(l)) { inAl = 0; return; }
        if (!cur || inAl) return;
        if (l === 'END:VEVENT') { if (cur.title && cur.date) { if (cur.rec) rec++; out.push({ title: cur.title, date: cur.date, time: cur.time || null, uid: cur.uid || '' }); } cur = null; return; }
        var i = l.indexOf(':'); if (i < 0) return; var k = l.slice(0, i).split(';')[0].toUpperCase(), v = l.slice(i + 1);
        if (k === 'SUMMARY') cur.title = t(un(v), 300); else if (k === 'UID') cur.uid = v.slice(0, 200); else if (k === 'RRULE') cur.rec = 1;
        else if (k === 'DTSTART') {
          var m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})\d{2}(Z)?)?$/.exec(v); if (!m) return;
          if (m[6]) { var z = new Date(Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5])); cur.date = O.ymd(z); cur.time = pad(z.getHours()) + ':' + pad(z.getMinutes()); }
          else { cur.date = m[1] + '-' + m[2] + '-' + m[3]; cur.time = m[4] ? m[4] + ':' + m[5] : null; }
        }
      });
      return { events: out, recurring: rec };
    };

    /* ---------- حقول الأنواع الجديدة ---------- */
    X.MEMCATS = [['pref', 'تفضيل'], ['limit', 'قيد أو شيء لا أفضّله'], ['decision', 'قرار معتمد'], ['context', 'سياق جارٍ'], ['info', 'معلومة']];
    X.LTYPES = [['course', 'دورة'], ['book', 'كتاب'], ['skill', 'مهارة'], ['material', 'مادة']];
    var has = function (list, k) { return list.some(function (x) { return x[0] === k; }); };
    var days = function (a) { return Array.isArray(a) ? a.filter(function (d, i) { return d >= 0 && d <= 6 && d % 1 === 0 && a.indexOf(d) === i; }) : []; };
    var EXT = {
      hifz: function (f) {
        var jz = int(f.juz, 1, 30); if (jz) return Object.assign({ juz: jz, level: int(f.level, 1, 4) || 1, last: okDate(f.last) ? f.last : null, reviews: int(f.reviews, 0, 1e5) || 0 }, X.juz(jz));
        var s = int(f.surah, 1, 114); if (!s) throw new Error('اختر السورة');
        var max = X.SURAHS[s - 1].n, a = int(f.from, 1, max) || 1, b = f.to === '' || f.to == null ? max : int(f.to, 1, max);
        if (!b || b < a) throw new Error('الآيات من ' + a + ' إلى ' + max);
        return { surah: s, from: a, to: b, level: int(f.level, 1, 4) || 1, last: okDate(f.last) ? f.last : null, reviews: int(f.reviews, 0, 1e5) || 0 };
      },
      plan: function (f) {
        var a = int(f.from, 0, 1e5), b = int(f.to, 1, 1e5); if (a === null) a = 0;
        if (!b || b <= a) throw new Error('اكتب بداية ونهاية صحيحتين'); if (!okDate(f.date)) throw new Error('حدد تاريخ الانتهاء');
        var c = int(f.cur, a, b); return { from: a, to: b, cur: c === null ? a : c, unit: t(f.unit, 20) || 'صفحة', days: days(f.days) };
      },
      wird: function (f) { return { checks: (Array.isArray(f.checks) ? f.checks : []).filter(okDate).slice(-400), days: days(f.days) }; },
      learn: function (f) {
        var tot = int(f.total, 1, 1e5), cu = int(f.current, 0, 1e5) || 0;
        return { ltype: has(X.LTYPES, f.ltype) ? f.ltype : 'course', total: tot, current: tot ? Math.min(cu, tot) : cu, unit: t(f.unit, 20) || null, notes: (Array.isArray(f.notes) ? f.notes : []).filter(function (n) { return n && t(n.text, 1); }).slice(-80).map(function (n) { return { at: t(n.at, 40), text: String(n.text).trim().slice(0, 1000) }; }) };
      },
      mem: function (f) { return { cat: has(X.MEMCATS, f.cat) ? f.cat : 'info', approved: f.approved === true, source: t(f.source, 80) || 'أدخلتها أنت', verified: okDate(f.verified) ? f.verified : null }; },
      insp: function (f) { return { pinned: f.pinned === true, by: t(f.by, 80) || null }; },
      follow: function (f) { return { who: t(f.who, 80) || null, note: long(f.note, 500) }; },
      routine: function (f) {
        var st = (Array.isArray(f.steps) ? f.steps : String(f.steps || '').split(/\n|،|,/)).map(function (x) { return t(x, 120); }).filter(Boolean).slice(0, 30);
        if (!st.length) throw new Error('اكتب خطوة واحدة على الأقل');
        return { steps: st, days: days(f.days), at: /^\d{2}:\d{2}$/.test(f.at || '') ? f.at : null, paused: f.paused === true, ticks: f.ticks && okDate(f.ticks.d) && Array.isArray(f.ticks.i) ? { d: f.ticks.d, i: f.ticks.i.filter(function (n) { return n >= 0 && n < st.length; }) } : null,
          runs: (Array.isArray(f.runs) ? f.runs : []).filter(function (r) { return r && okDate(r.d); }).slice(-60).map(function (r) { return { d: r.d, n: +r.n || 0, of: +r.of || 0 }; }) };
      }
    };
    X.extend = function (item, f) { var fn = EXT[item.kind]; if (fn) { var add = fn(f); Object.keys(add).forEach(function (k) { item[k] = add[k]; }); } if (EXT[item.kind] && https(f.link)) item.link = f.link; var raw = long(f.raw, 500); if (raw && raw !== item.title) item.raw = raw; return item; };
    X.KINDS2 = Object.keys(EXT);

    /* إلهام اليوم: المثبّت أولًا، وإلا عنصر واحد لكل يوم بالدور فلا يتكرر حتى تنتهي القائمة */
    X.inspire = function (items, today) { var l = live(items).filter(function (x) { return x.kind === 'insp'; }).sort(function (a, b) { return (a.ord || 0) - (b.ord || 0) || (a.created < b.created ? -1 : 1); }); if (!l.length) return null; var p = l.filter(function (x) { return x.pinned; })[0]; return p || l[Math.floor(Date.parse(today + 'T00:00:00Z') / 864e5) % l.length]; };
    X.streakOf = function (checks, today) { var s = {}, n = 0, d = today; checks.forEach(function (c) { s[c] = 1; }); if (!s[d]) d = O.addDays(d, -1); while (s[d]) { n++; d = O.addDays(d, -1); } return n; };
    X.dueOn = function (x, date) { return !x.days || !x.days.length || x.days.indexOf(dow(date)) !== -1; };

    /* ---------- أوامر إضافية بالكتابة أو الصوت ---------- */
    X.findSurah = function (s) { var n = O.normalize(s).replace(/^سوره /, ''), best = 0, len = 0; X.SURAHS.forEach(function (q, i) { var k = O.normalize(q.name); if ((n === k || n.indexOf(k + ' ') === 0) && k.length > len) { best = i + 1; len = k.length; } }); return best; };
    X.command = function (text, today) {
      var s = String(text).replace(/[.!؟?]+$/, '').trim(), n = O.normalize(s), m;
      if ((m = /^(?:تذكر|خلك متذكر|احفظ في الذاكره|سجل في الذاكره)\s+(?:ان(?:ي|ه)?\s+)?/.exec(n))) { var rest = s.split(/\s+/).slice(m[0].trim().split(' ').length).join(' '); if (rest) return { kind: 'mem', title: rest, source: 'قلتها للتطبيق' }; }
      if ((m = /^(?:بانتظار|منتظر|مستني|انتظر|استني)\s+/.exec(n))) { var r2 = s.split(/\s+/).slice(1).join(' '), w = /^(?:رد|جواب|اتصال)\s+(?:من\s+)?(\S+(?:\s+\S+)?)/.exec(r2); return { kind: 'follow', title: r2, who: w ? w[1] : null }; }
      if ((m = /^(حفظت|راجعت)\s+(?:ال)?جزء\s+(\d{1,2}|عم|تبارك|قد سمع)$/.exec(n))) { var jn = { 'عم': 30, 'تبارك': 29, 'قد سمع': 28 }[m[2]] || +m[2]; if (jn >= 1 && jn <= 30) return { kind: 'hifz', juz: jn, level: m[1] === 'راجعت' ? 2 : 1, last: today, date: O.addDays(today, m[1] === 'راجعت' ? 3 : 1), title: 'الجزء ' + jn, reviewed: m[1] === 'راجعت' }; }
      if ((m = /^(حفظت|راجعت)\s+/.exec(n))) { var r3 = n.slice(m[0].length), id = X.findSurah(r3); if (id) { var ay = /(\d+)\s*(?:الي|ل|-|حتي)\s*(\d+)/.exec(r3); return { kind: 'hifz', surah: id, from: ay ? ay[1] : 1, to: ay ? ay[2] : null, level: m[1] === 'راجعت' ? 2 : 1, last: today, date: O.addDays(today, m[1] === 'راجعت' ? 3 : 1), title: 'سورة ' + X.SURAHS[id - 1].name, reviewed: m[1] === 'راجعت' }; } }
      if ((m = /^(?:(?:بدات|ابدا|ابغي ابدا|سجلت في)\s+)?(كورس|دوره|كتاب)\s+\S/.exec(n))) { var w3 = s.split(/\s+/), k = w3.findIndex(function (q) { return /^(كورس|دوره|كتاب)$/.test(O.normalize(q)); }); return { kind: 'learn', ltype: m[1] === 'كتاب' ? 'book' : 'course', title: w3.slice(k + 1).join(' ') }; }
      return null;
    };
    /* الإنجليزية: تُحوَّل الصيغ الشائعة إلى كلمات الأوامر العربية، والعنوان يبقى كما كُتب */
    X.english = function (text) {
      var s = String(text).trim(); if (!/^[\x00-\x7F]+$/.test(s) || !/[a-z]/i.test(s)) return text;
      var R = [[/^(?:please\s+)?(?:remind me to|i (?:need|have|want|must) to|i must|need to|todo:?|task:?)\s+buy\s+/i, 'ابغى اشتري '], [/^buy\s+/i, 'ابغى اشتري '], [/^(?:please\s+)?(?:remind me to|i (?:need|have|want) to|i must|need to|todo:?|task:?)\s+/i, 'مهمة '], [/^(?:paid|spent|bought)\s+/i, 'دفعت '], [/^(?:received|got paid)\s+/i, 'استلمت '], [/^(?:goal:?)\s+/i, 'هدف '], [/^(?:remember that|remember)\s+/i, 'تذكر ان '], [/^waiting for\s+/i, 'بانتظار '], [/^(?=.*\b(?:meeting|appointment|interview)\b)/i, 'موعد '], [/^(?=(?:call|email|send|finish|review|book|check|fix|write|prepare|submit|clean)\b)/i, 'مهمة ']];
      for (var i = 0; i < R.length; i++) if (R[i][0].test(s)) { s = s.replace(R[i][0], R[i][1]); break; }
      return s.replace(/\bday after tomorrow\b/i, 'بعد بكرة').replace(/\btomorrow\b/i, 'بكرة').replace(/\b(?:today|tonight)\b/i, 'اليوم').replace(/\b(?:at\s+)?(\d{1,2}(?::\d{2})?)\s*pm\b/i, '$1 مساء').replace(/\b(?:at\s+)?(\d{1,2}(?::\d{2})?)\s*am\b/i, '$1 صباحا').replace(/\b(?:on|next)\s+(?=(?:sun|mon|tues|wednes|thurs|fri|satur)day)/i, '').replace(/\b(sun|mon|tues|wednes|thurs|fri|satur)day\b/i, function (d) { return { sunday: 'الأحد', monday: 'الاثنين', tuesday: 'الثلاثاء', wednesday: 'الأربعاء', thursday: 'الخميس', friday: 'الجمعة', saturday: 'السبت' }[d.toLowerCase()]; }).replace(/\b(\d+)\s+(?:on|for)\s+/i, '$1 ');
    };

    /* ---------- مركز المتابعة: يجمع من كل الأقسام ولا ينسخ شيئًا ---------- */
    var dd = function (n) { return n === 1 ? 'يوم' : n === 2 ? 'يومين' : n >= 3 && n <= 10 ? n + ' أيام' : n + ' يومًا'; };
    X.followups = function (items, today) {
      var out = [], add = function (x, why, tab, late) { out.push({ item: x, why: why, tab: tab, late: !!late }); };
      live(items).forEach(function (x) {
        if (x.status === 'done') return;
        if (x.kind === 'follow') add(x, x.date ? (x.date < today ? 'فات موعد المتابعة' : 'موعد المتابعة ' + x.date) : (Math.max(0, dayDiff(loc(x.created), today)) ? 'بانتظار رد منذ ' + dd(dayDiff(loc(x.created), today)) : 'بانتظار رد منذ اليوم'), 'follow', x.date && x.date <= today);
        else if (x.kind === 'task' && x.status === 'deferred') add(x, 'مهمة مؤجلة أو متوقفة', 'task');
        else if (x.kind === 'task' && x.date && x.date < today) add(x, 'متأخرة منذ ' + dd(dayDiff(x.date, today)), 'task', true);
        else if (x.kind === 'bill' && x.date && x.date <= O.addDays(today, 7)) if (x.btype === 'owed') add(x, x.date < today ? 'فات موعد استرداده' : x.date === today ? 'موعد استرداده اليوم' : 'موعد استرداده بعد ' + dd(dayDiff(today, x.date)), 'money', x.date < today); else add(x, x.date < today ? 'فات موعد دفعه' : x.date === today ? 'يستحق اليوم' : 'يستحق بعد ' + dd(dayDiff(today, x.date)), 'money', x.date < today);
        else if (x.kind === 'job' && (x.stage === 'applied' || x.stage === 'interview') && dayDiff(loc(x.updated), today) >= 7) add(x, 'بلا رد منذ ' + dd(dayDiff(loc(x.updated), today)), 'jobs');
        else if (x.kind === 'project' && x.blockers) add(x, 'مشروع فيه عائق: ' + t(x.blockers, 80), 'projects');
        else if (x.kind === 'mem' && !x.approved) add(x, 'معلومة تنتظر موافقتك', 'memory');
      });
      O.homeDue(items, today, 14).forEach(function (d) { add(d.item, d.days === null ? 'عطل لم يُحل' : d.late ? 'فات موعده' : d.days ? 'بعد ' + dd(d.days) : 'اليوم', 'home', d.late); });
      return out.sort(function (a, b) { return b.late - a.late || ((a.item.date || '9') < (b.item.date || '9') ? -1 : 1); });
    };

    /* ---------- التقارير والتحليلات: من التسجيلات فقط ---------- */
    X.report = function (items, from, to) {
      var inR = function (d) { return d && d >= from && d <= to; }, all = live(items), sum = function (k) { return Math.round(all.reduce(function (a, x) { return x.kind === k && inR(x.date) ? a + x.amount * 100 : a; }, 0)) / 100; };
      var upd = function (x) { return loc(x.updated); };
      return { done: all.filter(function (x) { return x.kind === 'task' && x.status === 'done' && inR(upd(x)); }), added: all.filter(function (x) { return x.kind === 'task' && inR(loc(x.created)); }).length,
        events: all.filter(function (x) { return x.kind === 'event' && inR(x.date); }).sort(O.byWhen), overdue: all.filter(function (x) { return x.kind === 'task' && x.status !== 'done' && x.status !== 'deferred' && x.date && x.date < to; }),
        tasks: all.filter(function (x) { return x.kind === 'task' && x.status !== 'done' && inR(x.date); }).sort(O.byWhen), expense: sum('expense'), income: sum('income'), health: all.filter(function (x) { return x.kind === 'health' && inR(x.date); }).length,
        wird: all.filter(function (x) { return x.kind === 'wird'; }).reduce(function (a, x) { return a + x.checks.filter(inR).length; }, 0), inbox: all.filter(function (x) { return x.kind === 'inbox'; }).length };
    };
    X.weekly = function (items, today, n) {
      var out = []; for (var i = n - 1; i >= 0; i--) { var to = O.addDays(today, -7 * i), fr = O.addDays(to, -6), r = X.report(items, fr, to); out.push({ from: fr, to: to, done: r.done.length, expense: r.expense }); } return out;
    };
    X.byDomain = function (items) { var o = {}; live(items).forEach(function (x) { if (x.kind === 'task') { var k = x.domain || 'other', q = o[k] = o[k] || { k: k, open: 0, done: 0 }; x.status === 'done' ? q.done++ : q.open++; } }); return Object.keys(o).map(function (k) { return o[k]; }).sort(function (a, b) { return b.open + b.done - a.open - a.done; }); };

    /* ---------- البحث الشامل ---------- */
    var textOf = function (x) {
      var p = [x.title, x.raw, x.note, x.desc, x.company, x.category, x.date, x.time, x.amount, x.who, x.blockers, x.next, x.specs, x.store, x.criteria, x.phone, x.text, x.link];
      ['notes', 'decisions', 'people', 'links', 'stages'].forEach(function (k) { (Array.isArray(x[k]) ? x[k] : []).forEach(function (n) { if (n) p.push(n.text, n.why, n.alt, n.name, n.role, n.contact, n.t, n.url); }); });
      return p.filter(function (v) { return v != null && v !== ''; }).join(' \u00b7 ');
    };
    X.snippet = function (text, q) { var tk = O.normalize(q).split(' ')[0], w = String(text).split(/\s+/), i = w.findIndex(function (z) { return O.normalize(z).indexOf(tk) !== -1; }); if (i < 0) return ''; var a = Math.max(0, i - 6); return (a ? '… ' : '') + w.slice(a, i + 10).join(' ') + (i + 10 < w.length ? ' …' : ''); };
    X.search = function (items, q) {
      var tk = O.normalize(q).split(' ').filter(Boolean); if (!tk.length) return [];
      var hit = function (s) { var h = O.normalize(s); return tk.every(function (k) { return h.indexOf(k) !== -1; }); };
      return Object.keys(items).map(function (k) { return items[k]; }).filter(function (x) { return !x.deleted && hit(textOf(x)); }).map(function (x) { return { item: x, inTitle: hit(x.title), snip: hit(x.title) ? '' : X.snippet(textOf(x), q) }; }).sort(function (a, b) { return b.inTitle - a.inTitle || (a.item.updated < b.item.updated ? 1 : -1); });
    };

    /* ---------- سياق للمساعد الخارجي: لا مال أبدًا، والذاكرة المعتمدة فقط ---------- */
    X.context = function (items, today, on) {
      var L = ['تاريخ اليوم: ' + today], all = live(items).filter(function (x) { return x.domain !== 'money'; });
      var blk = function (name, list, f) { if (list.length) { L.push('', '## ' + name); list.slice(0, 40).forEach(function (x) { L.push('- ' + f(x)); }); } }, d = function (x) { return x.title + (x.date ? ' (' + x.date + (x.time ? ' ' + x.time : '') + ')' : ''); };
      if (on.tasks) blk('المهام المفتوحة', all.filter(function (x) { return x.kind === 'task' && x.status !== 'done'; }), function (x) { return d(x) + (x.priority === 'high' ? ' [عالية]' : ''); });
      if (on.events) blk('المواعيد القادمة', all.filter(function (x) { return x.kind === 'event' && x.date >= today; }).sort(O.byWhen), d);
      if (on.goals) blk('الأهداف', all.filter(function (x) { return x.kind === 'goal' && x.status !== 'done'; }), d);
      if (on.projects) blk('المشاريع', all.filter(function (x) { return x.kind === 'project' && x.status !== 'done'; }), function (x) { return d(x) + (x.next ? '، الخطوة التالية: ' + x.next : '') + (x.blockers ? '، عائق: ' + x.blockers : ''); });
      if (on.learn) blk('التعلم', all.filter(function (x) { return x.kind === 'learn' && x.status !== 'done'; }), function (x) { return x.title + (x.total ? ' ' + x.current + '/' + x.total : ''); });
      if (on.health) blk('قياسات صحية مسجّلة يدويًا', all.filter(function (x) { return x.kind === 'health'; }).sort(function (a, b) { return a.date < b.date ? 1 : -1; }).slice(0, 20), function (x) { return x.title + ' ' + (x.value == null ? '' : x.value) + ' (' + x.date + ')'; });
      if (on.memory) blk('معلومات معتمدة عني', all.filter(function (x) { return x.kind === 'mem' && x.approved && x.status !== 'deferred'; }), function (x) { return x.title; });
      return L.join('\n');
    };
    /* رد المساعد يُقرأ كاقتراحات فقط */
    X.proposals = function (text) { return String(text).split(/\n/).map(function (l) { return /^\s*(?:[-*•]|\d+[.)])\s+/.test(l) ? l.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, '').replace(/\*\*/g, '').replace(/^\[[ x]\]\s*/i, '').trim() : ''; }).filter(function (l) { return l.length > 2 && l.length <= 300; }).slice(0, 40); };

    /* ---------- الملفات ---------- */
    X.dupes = function (files) { var m = {}; files.forEach(function (f) { (m[f.hash] = m[f.hash] || []).push(f); }); return Object.keys(m).filter(function (k) { return m[k].length > 1; }).map(function (k) { return m[k]; }); };
    X.cleanName = function (name, date) { var i = name.lastIndexOf('.'), b = i > 0 ? name.slice(0, i) : name, e = i > 0 ? name.slice(i).toLowerCase() : ''; b = b.replace(/\s*\(\d+\)$|\s*-?\s*(copy|نسخة)$/i, '').replace(/[_\-.]+/g, ' ').replace(/\s+/g, ' ').trim(); if (!b || /^(img|image|scan|dsc|document|untitled|whatsapp image)\b/i.test(b) || /^\d+$/.test(b)) b = 'ملف'; return b + ' ' + date + e; };
    return X;
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = make; else if (root.OSAI) { root.OSAI2 = make(root.OSAI); root.OSAI.setExt(root.OSAI2.extend); }
})(this);
