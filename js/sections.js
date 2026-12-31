/* OSAI: شاشات الأقسام 16 إلى 31. تستلم أدوات التطبيق من index.html ولا تصل للتخزين مباشرة إلا عبر commit. */
window.OSAI_SECTIONS = function (A) {
  'use strict';
  var S = A.S, O = A.O, X = window.OSAI2, el = A.el, btn = A.btn, empty = A.empty, mini = A.mini, icon = A.icon, toast = A.toast, today = A.today, now = A.now, fmtDay = A.fmtDay, fmtNum = A.fmtNum;
  var render = function () { A.render(true); };
  var ls = function (k, d) { try { var v = JSON.parse(A.lsGet('osai:' + k)); return v == null ? d : v; } catch (e) { return d; } }, put = function (k, v) { return A.lsSet('osai:' + k, JSON.stringify(v)); };
  var add = function (label, list) { try { return A.commit(label, A.additions(list)); } catch (e) { toast(e.message); return false; } };
  var set = function (x, patch, label) { A.change(x, patch, label); };
  var kindOf = function (k) { return O.live(S.items).filter(function (x) { return x.kind === k; }); };
  var WD = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  var DAYMS = 864e5;

  /* ---------- أسماء وأيقونات وقوائم ---------- */
  Object.assign(A.TITLES, { worship: 'القرآن والعبادات', learn: 'التعلم', files: 'الملفات', follow: 'المتابعة', memory: 'الذاكرة', routine: 'الروتين', reports: 'التقارير', focus: 'التركيز والنوم', ai: 'مركز الذكاء', perms: 'الصلاحيات', links: 'التكاملات', security: 'الأمان والخصوصية', errors: 'مركز الأخطاء' });
  Object.assign(A.KIND, { hifz: 'حفظ', plan: 'خطة ورد', wird: 'عبادة يومية', learn: 'تعلم', mem: 'ذاكرة', follow: 'متابعة', routine: 'روتين' });
  Object.assign(A.ICONS, {
    worship: '<path d="M12 6c-2-1.600-5-2-8-1.500V18c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V4.500C17 4 14 4.400 12 6zM12 6v13.500"/>'.replace(/(\.\d)00/g, '$1'),
    learn: '<path d="M2.500 9L12 4.500 21.500 9 12 13.500z"/><path d="M6.500 11.500V16c3 2.500 8 2.500 11 0v-4.500"/>'.replace(/(\.\d)00/g, '$1'),
    files: '<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5M9 13h6M9 16.500h6"/>'.replace(/(\.\d)00/g, '$1'),
    follow: '<path d="M4 12a8 8 0 0 1 14-5.300L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.300L4 15M4 20v-5h5"/>'.replace(/(\.\d)00/g, '$1'),
    memory: '<path d="M6 3h12v18l-6-4-6 4z"/>', routine: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2.500h6"/>'.replace(/(\.\d)00/g, '$1'),
    reports: '<path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6"/>', focus: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 1.500v4M12 18.500v4M1.500 12h4M18.500 12h4"/>'.replace(/(\.\d)00/g, '$1'),
    ai: '<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>', perms: '<rect x="4" y="10" width="16" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    links: '<path d="M9 15l6-6M10.500 6.500l2-2a4.200 4.200 0 0 1 6 6l-2 2M13.500 17.500l-2 2a4.200 4.200 0 0 1-6-6l2-2"/>'.replace(/(\.\d)00/g, '$1'), security: A.ICONS.shield, errors: '<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.5"/>'
  });
  var KTAB = { task: 'task', event: 'event', goal: 'goals', project: 'projects', expense: 'money', income: 'money', bill: 'money', budget: 'money', job: 'jobs', cv: 'jobs', health: 'health', need: 'buy', cand: 'buy', home: 'home', inbox: 'inbox', hifz: 'worship', plan: 'worship', wird: 'worship', learn: 'learn', mem: 'memory', follow: 'follow', routine: 'routine', insp: 'insp' };

  /* ---------- قطع واجهة ---------- */
  var sp = function (t, c) { return t ? el('span', { class: c || '', dir: 'auto', text: t }) : null; };
  var card = function (ic, title, meta, acts, extra, done) {
    return el('li', { class: done ? 'done' : '' }, [typeof ic === 'string' ? el('span', { class: 'lic' }, [icon(ic, 20)]) : ic, el('div', { class: 'main', style: 'cursor:default' }, [el('span', { class: 'title', dir: 'auto', text: title }), el('div', { class: 'meta' }, meta.filter(Boolean))].concat(extra || [])), acts && acts.length ? el('div', { class: 'actions' }, acts.filter(Boolean)) : null]);
  };
  var ul = function (l) { return el('ul', {}, l); }, h2 = function (t, c) { return el('h2', { class: c || '', text: t }); }, note = function (t) { return el('p', { class: 'note', text: t }); };
  var chips = function (list, cur, fn, label) { return el('div', { class: 'chips scroll', role: 'group', 'aria-label': label || 'اختيار' }, list.map(function (d) { return el('button', { type: 'button', 'aria-pressed': String(cur === d[0]), onclick: function () { fn(d[0]); render(); } }, [document.createTextNode(d[1])]); })); };
  var toggle = function (label, on, fn, sub) { var i = el('input', { type: 'checkbox', onchange: function () { fn(i.checked); } }); i.checked = !!on; return el('label', { class: 'tgl' }, [el('span', {}, [el('b', { text: label }), sub ? el('small', { text: sub }) : null]), i]); };
  var box = function (kids) { return el('div', { class: 'card' }, kids.filter(Boolean)); };
  var fold = function (ic, title, kids, open) { var d = el('details', { class: 'sg' }, [el('summary', {}, [el('span', { class: 'lic' }, [icon(ic, 20)]), el('span', { text: title }), icon('chev', 18)]), el('div', { class: 'sgb' }, kids.filter(Boolean))]); if (open) d.open = true; return d; };
  var del = function (x) { return btn('احذف', function () { set(x, { deleted: true }, 'حُذف: ' + x.title); }); };
  var dayPick = function (cur, fn) { return el('div', { class: 'chips days', role: 'group', 'aria-label': 'الأيام' }, WD.map(function (n, i) { var b = el('button', { type: 'button', 'aria-pressed': String(cur.indexOf(i) !== -1), text: n.replace(/^ال/, ''), onclick: function () { var k = cur.indexOf(i); if (k === -1) cur.push(i); else cur.splice(k, 1); b.setAttribute('aria-pressed', String(k === -1)); if (fn) fn(); } }); return b; })); };
  var confirmBtn = function (key, label, q, fn, cls) {
    if (S.sure !== key) return btn(label, function () { S.sure = key; render(); }, cls);
    return el('div', { class: 'ask' }, [el('span', { text: q }), el('span', {}, [btn('نعم', function () { S.sure = null; fn(); }, 'small primary'), btn('لا', function () { S.sure = null; render(); })])]);
  };
  var copy = function (t, ok) { var fb = function () { var a = el('textarea', {}); a.value = t; document.body.appendChild(a); a.select(); var r = false; try { r = document.execCommand('copy'); } catch (e) {} a.remove(); toast(r ? ok : 'تعذّر النسخ'); }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { toast(ok); }, fb); else fb(); };
  function shareFile(name, text, type) {
    var blob = text instanceof Blob ? text : new Blob([text], { type: type }), touch = /iPad|iPhone|iPod|Android/.test(navigator.userAgent);
    try { var f = new File([blob], name, { type: type }); if (touch && navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f], title: name }).catch(function () {}); return; } } catch (e) {}
    var a = el('a', { href: URL.createObjectURL(blob), download: name }); document.body.appendChild(a); a.click(); a.remove();
  }

  /* ---------- سجل التدقيق والأخطاء ---------- */
  function audit(label, src) { var a = ls('audit', []); a.push({ at: now(), l: String(label).slice(0, 160), s: src || 'أنت' }); put('audit', a.slice(-600)); }
  function logErr(where, msg, fix) {
    var a = ls('errs', []), last = a[a.length - 1], m = String(msg || '').slice(0, 240);
    if (last && last.w === where && last.m === m) { last.n = (last.n || 1) + 1; last.at = now(); } else a.push({ at: now(), w: where, m: m, f: fix || '' });
    put('errs', a.slice(-80));
  }
  window.addEventListener('error', function (e) { if (e.message) logErr('خلل في الصفحة', e.message, 'اقفل التطبيق وافتحه. إذا تكرر انسخ التقرير وأرسله للمطوّر.'); });
  window.addEventListener('unhandledrejection', function (e) { var r = e.reason; logErr('عملية لم تكتمل', r && (r.code || r.message) || r, 'تحقق من الاتصال وأعد المحاولة.'); });

  /* ---------- التفويضات: ما يفعله التطبيق دون سؤالك ---------- */
  var DEL = [['voice', 'حفظ الكلام فور إيقاف التسجيل', 'إذا أوقفته يبقى النص أمامك لتراجعه وتضغط إرسال'], ['route', 'توجيه الجملة غير الواضحة إلى القسم الأقرب', 'إذا أوقفته تذهب إلى الوارد لتقرر أنت'], ['news', 'تحديث الأخبار تلقائيًا عند فتح قسمها', 'إذا أوقفته تتحدث فقط عندما تضغط «تحديث»']];
  function allowed(k) { var d = ls('del', {})[k]; if (d === undefined) return true; if (d === false) return false; return !d.until || d.until >= today(); }

  /* ---------- القرآن والعبادات ---------- */
  function where() { var w = ls('city', { k: 'alex' }), c = X.CITIES.filter(function (q) { return q[0] === w.k; })[0]; if (w.k === 'geo' && isFinite(w.lat)) return { k: 'geo', name: 'موقعك الحالي', lat: w.lat, lng: w.lng, tz: Intl.DateTimeFormat().resolvedOptions().timeZone, m: w.m || 'egypt' }; c = c || X.CITIES[0]; return { k: c[0], name: c[1], lat: c[2], lng: c[3], tz: c[4], m: c[5] }; }
  function times(d) { var w = where(); return X.prayers(d, w.lat, w.lng, X.tzOffset(w.tz, d), w.m); }
  var PR = [['fajr', 'الفجر'], ['sunrise', 'الشروق'], ['dhuhr', 'الظهر'], ['asr', 'العصر'], ['maghrib', 'المغرب'], ['isha', 'العشاء']];
  function fajrIcs() {
    var on = ls('fajr', [5, 1, 0, -2]), ev = [];
    if (!on.length) { toast('اختر تنبيهًا واحدًا على الأقل'); return; }
    for (var i = 0; i < 30; i++) {
      var d = O.addDays(today(), i), f = times(d).fajr; if (!f) continue;
      var pre = on.filter(function (m) { return m > 0; }), post = on.filter(function (m) { return m <= 0; });
      if (pre.length) ev.push({ id: 'fajr-pre-' + d, title: 'اقترب الفجر', date: d, time: f, mins: 5, alarms: pre });
      if (post.length) ev.push({ id: 'fajr-' + d, title: 'أذان الفجر', date: d, time: f, mins: 10, alarms: post });
    }
    shareFile('osai-fajr.ics', X.ics(ev, now()), 'text/calendar'); audit('جُهّز ملف منبهات الفجر لثلاثين يومًا');
  }
  function worshipView() {
    var tab = S.wt || 'salah', out = [chips([['salah', 'الصلاة'], ['hifz', 'الحفظ والمراجعة'], ['wird', 'عباداتي اليومية']], tab, function (k) { S.wt = k; })];
    if (tab === 'salah') {
      var w = where(), t = times(today()), d = new Date(), cur = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'), nx = PR.filter(function (p) { return p[0] !== 'sunrise' && t[p[0]] && t[p[0]] > cur; })[0];
      out.push(el('div', { class: 'pgrid' }, PR.map(function (p) { return el('div', { class: 'hbox' + (nx && nx[0] === p[0] ? ' nx' : '') }, [el('small', { text: p[1] }), el('b', { dir: 'ltr', text: t[p[0]] || '—' })]); })));
      out.push(el('p', { class: 'sumline', text: nx ? 'الصلاة القادمة: ' + nx[1] + ' ' + t[nx[0]] : 'فجر الغد ' + (times(O.addDays(today(), 1)).fajr || '—') }));
      var cs = A.sel('wcity', 'المدينة', X.CITIES.map(function (c) { return [c[0], c[1]]; }).concat(w.k === 'geo' ? [['geo', 'موقعي الحالي']] : []), w.k);
      cs.addEventListener('change', function () { put('city', { k: cs.value }); render(); });
      out.push(box([el('div', { class: 'row' }, [el('label', {}, [document.createTextNode('المدينة '), cs]), btn('استخدم موقعي', function () {
        if (!navigator.geolocation) { toast('الموقع غير متاح هنا'); return; }
        navigator.geolocation.getCurrentPosition(function (p) { put('city', { k: 'geo', lat: Math.round(p.coords.latitude * 100) / 100, lng: Math.round(p.coords.longitude * 100) / 100, m: where().m }); render(); }, function () { toast('لم تسمح بالموقع. اختر المدينة من القائمة.'); });
      })]), el('p', { class: 'hint', text: 'محسوبة على هذا الجهاز بطريقة ' + X.METHODS[w.m][0] + '. قد تفرق دقيقة أو دقيقتين عن مسجدك، فقارنها بتقويم بلدك أول مرة.' })]));
      var on = ls('fajr', [5, 1, 0, -2]);
      out.push(h2('منبهات الفجر'), box([el('div', {}, [[5, 'قبل الفجر بخمس دقائق'], [1, 'قبل الفجر بدقيقة'], [0, 'عند الأذان'], [-2, 'بعده بدقيقتين']].map(function (a) { return toggle(a[1], on.indexOf(a[0]) !== -1, function (v) { var n = ls('fajr', [5, 1, 0, -2]).filter(function (q) { return q !== a[0]; }); if (v) n.push(a[0]); put('fajr', n); }); })), btn('أضفها لتقويم الجوال (30 يومًا)', fajrIcs, 'big'), el('p', { class: 'hint', text: 'يفتح ملف تقويم تضيفه لجوالك، والتقويم نفسه هو اللي ينبّهك. التنبيه إشعار وليس منبّهًا يرنّ على الصامت.' })]));
    } else if (tab === 'hifz') {
      var st = X.hifzStats(S.items, today()), plans = kindOf('plan');
      out.push(el('div', { class: 'h3' }, [['آية مسجّلة', st.ayat], ['آية متقنة', st.by[4]], ['مراجعة مستحقة', st.due.length]].map(function (r) { return el('div', { class: 'hbox' }, [el('b', { text: fmtNum(r[1]) }), el('small', { text: r[0] })]); })));
      var hz = function (x) {
        var lv = X.LEVELS.filter(function (l) { return l[0] === x.level; })[0][1];
        return card('worship', X.SURAHS[x.surah - 1].name + ' ' + x.from + '–' + x.to, [sp('مستواك: ' + lv), x.date ? sp((x.date < today() ? 'مراجعة متأخرة · ' : 'المراجعة ') + fmtDay(x.date), x.date < today() ? 'warn' : '') : null, x.last ? sp('آخر مراجعة ' + fmtDay(x.last)) : null], [sp('راجعتها، وكانت:')].concat(X.LEVELS.slice(1).map(function (l) { return btn(l[1], function () { set(x, X.hifzReview(x, l[0], today()), 'راجعت ' + X.SURAHS[x.surah - 1].name + ': ' + l[1]); }); }), [del(x)]));
      };
      if (st.due.length) out.push(h2('راجع اليوم (' + st.due.length + ')', 'warn'), ul(st.due.map(hz)));
      plans.forEach(function (p) {
        var en = S.energy || 'mid', q = X.planToday(p, today(), en), pct = Math.round((p.cur - p.from) * 100 / (p.to - p.from));
        out.push(h2('خطة: ' + p.title), box([el('progress', { max: '100', value: String(pct), 'aria-label': 'تقدم الخطة' }), el('p', { class: 'sumline', text: !q.left ? 'اكتملت الخطة.' : q.due ? 'نصيب اليوم: ' + q.amount + ' ' + p.unit + ' (من ' + (p.cur + 1) + ' إلى ' + (p.cur + q.amount) + ')' : 'اليوم راحة حسب خطتك.' }), el('p', { class: 'hint', text: 'باقي ' + q.left + ' ' + p.unit + ' حتى ' + fmtDay(p.date) + (q.late ? ' · فات التاريخ، عدّله' : '') }),
          q.left ? chips([['low', 'طاقتي خفيفة'], ['mid', 'عادية'], ['high', 'مرتفعة']], en, function (k) { S.energy = k; }, 'طاقة اليوم') : null,
          el('div', { class: 'row' }, [q.left ? btn('أنجزت النصيب', function () { set(p, { cur: p.cur + q.amount }, 'أنجزت ' + q.amount + ' ' + p.unit); }, 'small primary') : null, mini([{ ph: 'أو وصلت إلى رقم', dir: 'ltr', mode: 'numeric', flex: '1 1 110px' }], 'سجّل', function (v) { var n = Math.round(Number(v[0])); if (!(n >= p.from && n <= p.to)) throw new Error('الرقم بين ' + p.from + ' و' + p.to); set(p, { cur: n }, 'وصلت إلى ' + p.unit + ' ' + n); }), mini([{ ph: 'تاريخ انتهاء جديد', type: 'date', dir: 'ltr', flex: '1 1 130px' }], 'عدّل التاريخ', function (v) { if (!v[0]) throw new Error('اختر التاريخ'); set(p, { date: v[0] }, 'تعدّل تاريخ الخطة'); }), del(p)])]));
      });
      var su = A.sel('hsu', 'السورة', X.SURAHS.map(function (s, i) { return [String(i + 1), (i + 1) + '. ' + s.name + ' (' + s.n + ')']; }), '1');
      out.push(fold('worship', 'سجّل حفظًا', [su, mini([{ ph: 'من آية', dir: 'ltr', mode: 'numeric', flex: '1 1 80px' }, { ph: 'إلى آية (فارغ = آخرها)', dir: 'ltr', mode: 'numeric', flex: '1 1 130px' }], 'أضف المقطع', function (v) { var n = +su.value; return add('سُجّل حفظ ' + X.SURAHS[n - 1].name, [{ kind: 'hifz', title: 'سورة ' + X.SURAHS[n - 1].name, surah: n, from: v[0], to: v[1], date: O.addDays(today(), 1), last: today() }]); }), el('p', { class: 'hint', text: 'كل مقطع يبدأ «جديد». التطبيق ما يفترض إنه متقن إلا إذا قلت أنت.' })], !st.count));
      var pd = []; out.push(fold('goals', 'خطة ورد جديدة', [mini([{ ph: 'اسم الخطة (ختمة، حفظ جزء…)', flex: '1 1 160px' }, { ph: 'من', dir: 'ltr', mode: 'numeric', flex: '1 1 60px' }, { ph: 'إلى', dir: 'ltr', mode: 'numeric', flex: '1 1 60px' }, { ph: 'الوحدة (صفحة)', flex: '1 1 100px' }, { ph: 'أنتهي في', type: 'date', dir: 'ltr', flex: '1 1 130px' }], 'أنشئ الخطة', function (v) { return add('خطة ورد: ' + v[0], [{ kind: 'plan', title: v[0], from: Math.max(0, (Number(v[1]) || 1) - 1), to: v[2], unit: v[3], date: v[4], days: pd }]); }), dayPick(pd), el('p', { class: 'hint', text: 'اترك الأيام فارغة لتكون كل يوم. تقدر تغيّر التاريخ في أي وقت.' })]));
      var rest = kindOf('hifz').filter(function (x) { return st.due.indexOf(x) === -1; }).sort(function (a, b) { return a.surah - b.surah || a.from - b.from; });
      if (rest.length) out.push(h2('كل المحفوظ (' + rest.length + ')'), ul(rest.map(hz)));
    } else {
      var ws = kindOf('wird'), T = today();
      out.push(ws.length ? ul(ws.map(function (x) {
        var on2 = x.checks.indexOf(T) !== -1, k = X.streakOf(x.checks, T), c = btn(on2 ? '✓' : '', function () { set(x, { checks: on2 ? x.checks.filter(function (q) { return q !== T; }) : x.checks.concat([T]) }, (on2 ? 'أُلغي: ' : 'تم اليوم: ') + x.title); }, 'check'); c.setAttribute('aria-label', 'تم اليوم: ' + x.title);
        return card(c, x.title, [sp(k ? 'متتالية ' + k + ' يوم' : 'لم تُسجّل بعد'), sp('آخر 7 أيام: ' + x.checks.filter(function (q) { return q > O.addDays(T, -7) && q <= T; }).length)], [del(x)], null, on2);
      })) : empty('لا عبادات مضافة. أضف ما تريد متابعته أنت.'));
      out.push(mini([{ ph: 'عبادة تتابعها يوميًا', flex: '1 1 180px' }], 'أضف', function (v) { return add('أُضيفت: ' + v[0], [{ kind: 'wird', title: v[0] }]); }));
      var sug = ['الصلوات في وقتها', 'أذكار الصباح', 'أذكار المساء', 'الوتر', 'ورد القرآن'].filter(function (n) { return !ws.some(function (x) { return x.title === n; }); });
      if (sug.length) out.push(el('div', { class: 'chips' }, sug.map(function (n) { return btn('+ ' + n, function () { add('أُضيفت: ' + n, [{ kind: 'wird', title: n }]); }); })));
    }
    return out;
  }

  /* ---------- التعلم ---------- */
  function learnView() {
    var all = kindOf('learn').sort(function (a, b) { return (a.status === 'done') - (b.status === 'done') || (a.updated < b.updated ? 1 : -1); }), LT = {}; X.LTYPES.forEach(function (t) { LT[t[0]] = t[1]; });
    var ty = A.sel('lty', 'النوع', X.LTYPES, 'course'), pa = A.sel('lpa', 'يخدم', [['', 'بلا ربط']].concat(kindOf('project').concat(kindOf('goal')).map(function (p) { return [p.id, A.KIND[p.kind] + ': ' + p.title]; })), '');
    var out = [fold('learn', 'أضف دورة أو كتابًا', [el('div', { class: 'row' }, [ty, pa]), mini([{ ph: 'الاسم', flex: '1 1 160px' }, { ph: 'العدد الكلي (دروس، صفحات)', dir: 'ltr', mode: 'numeric', flex: '1 1 130px' }, { ph: 'الوحدة (درس)', flex: '1 1 90px' }, { ph: 'رابط https (اختياري)', dir: 'ltr', type: 'url', flex: '1 1 150px' }, { ph: 'أنتهي في', type: 'date', dir: 'ltr', flex: '1 1 130px' }], 'أضف', function (v) { return add('أُضيف للتعلم: ' + v[0], [{ kind: 'learn', title: v[0], ltype: ty.value, total: v[1], unit: v[2], link: v[3], date: v[4] || null, parent: pa.value || null }]); })], !all.length)];
    if (!all.length) out.push(empty('لا مواد تعلم بعد.'));
    out.push(ul(all.map(function (x) {
      var u = x.unit || (x.ltype === 'book' ? 'صفحة' : 'درس'), pct = x.total ? Math.round(x.current * 100 / x.total) : 0, par = x.parent && O.titleOf(S.items, x.parent), step = function (n) { var c = x.total ? Math.min(x.total, x.current + n) : x.current + n; set(x, { current: c, status: x.total && c >= x.total ? 'done' : 'doing' }, x.title + ': ' + c + (x.total ? ' من ' + x.total : '')); };
      return card('learn', x.title, [sp(LT[x.ltype]), sp(x.total ? x.current + ' من ' + x.total + ' ' + u + ' (' + pct + '%)' : x.current + ' ' + u), x.date ? sp('أنتهي في ' + fmtDay(x.date), x.status !== 'done' && x.date < today() ? 'warn' : '') : null, par ? sp('↳ ' + par) : null, x.link ? el('a', { href: x.link, target: '_blank', rel: 'noopener noreferrer', text: 'فتح المادة' }) : null],
        [x.status !== 'done' ? btn('+1', function () { step(1); }) : null, x.status !== 'done' ? btn('+10', function () { step(10); }) : null, btn(x.status === 'done' ? 'أعد فتحه' : 'أنهيته', function () { set(x, x.status === 'done' ? { status: 'doing' } : { status: 'done', current: x.total || x.current }, (x.status === 'done' ? 'أُعيد فتح ' : 'أنهيت ') + x.title); }), del(x)],
        [x.total ? el('progress', { max: String(x.total), value: String(x.current), 'aria-label': 'التقدم' }) : null].concat(x.notes.slice(-3).map(function (n) { return el('p', { class: 'hint', dir: 'auto', text: '• ' + n.text }); }), [mini([{ ph: 'ملاحظة أو فائدة', flex: '1 1 150px' }], 'دوّن', function (v) { if (!v[0].trim()) return false; set(x, { notes: x.notes.concat([{ at: now(), text: v[0].trim() }]) }, 'ملاحظة في ' + x.title); })]).filter(Boolean), x.status === 'done');
    })));
    return out;
  }

  /* ---------- المتابعة ---------- */
  function followView() {
    var fu = X.followups(S.items, today()), out = [fold('follow', 'أنتظر ردًا أو إجراءً', [mini([{ ph: 'وش تنتظر؟', flex: '1 1 170px' }, { ph: 'من مين؟', flex: '1 1 100px' }, { ph: 'أتابعه في', type: 'date', dir: 'ltr', flex: '1 1 130px' }], 'أضف متابعة', function (v) { return add('متابعة: ' + v[0], [{ kind: 'follow', title: v[0], who: v[1], date: v[2] || null }]); }), el('p', { class: 'hint', text: 'أو قل للتطبيق: «بانتظار رد من شركة النور».' })], !fu.length)];
    if (!fu.length) out.push(empty('ما فيه شيء ينتظر متابعتك.'));
    var li = function (f) {
      var x = f.item, own = x.kind === 'follow';
      return card(own ? 'follow' : f.tab, x.title, [sp(f.why, f.late ? 'warn' : ''), own && x.who ? sp('من: ' + x.who) : sp(A.TITLES[f.tab] || '')], own ? [btn('وصل الرد', function () { set(x, { status: 'done' }, 'انتهت المتابعة: ' + x.title); }, 'small primary'), btn('أجّلها 3 أيام', function () { set(x, { date: O.addDays(today(), 3) }, 'تأجلت المتابعة'); }), del(x)] : [btn('افتح القسم', function () { A.go(f.tab); })]);
    };
    var late = fu.filter(function (f) { return f.late; }), rest = fu.filter(function (f) { return !f.late; });
    if (late.length) out.push(h2('يحتاجك الآن (' + late.length + ')', 'warn'), ul(late.map(li)));
    if (rest.length) out.push(h2('قيد الانتظار (' + rest.length + ')'), ul(rest.map(li)));
    return out;
  }

  /* ---------- الذاكرة ---------- */
  function memoryView() {
    var all = kindOf('mem'), CN = {}; X.MEMCATS.forEach(function (c) { CN[c[0]] = c[1]; });
    var pend = all.filter(function (x) { return !x.approved; }), ok = all.filter(function (x) { return x.approved; }), old = O.addDays(today(), -180);
    var ca = A.sel('mca', 'النوع', X.MEMCATS, 'pref'), out = [];
    var li = function (x) {
      var ver = x.verified || O.ymd(new Date(x.created)), stale = x.approved && (x.date ? x.date < today() : ver < old);
      if (S.medit === x.id) return el('li', {}, [mini([{ ph: 'النص المصحّح', flex: '1 1 200px', val: x.title }], 'احفظ التصحيح', function (v) { var t2 = v[0].trim(); if (!t2) throw new Error('اكتب النص'); S.medit = null; set(x, { title: t2.slice(0, 300), verified: today() }, 'صُحّحت معلومة'); }), btn('إلغاء', function () { S.medit = null; render(); })]);
      return card('memory', x.title, [sp(CN[x.cat]), sp('المصدر: ' + x.source), sp('أُكدت ' + fmtDay(ver)), stale ? sp('قديمة، هل ما زالت صحيحة؟', 'warn') : null], [!x.approved ? btn('أوافق على حفظها', function () { set(x, { approved: true, verified: today() }, 'اعتُمدت معلومة'); }, 'small primary') : stale ? btn('ما زالت صحيحة', function () { set(x, { verified: today(), date: null }, 'أُكدت معلومة'); }, 'small primary') : null, btn('صحّحها', function () { S.medit = x.id; render(); }), del(x)]);
    };
    if (pend.length) out.push(h2('تنتظر موافقتك (' + pend.length + ')', 'warn'), ul(pend.map(li)));
    out.push(fold('memory', 'أضف معلومة', [ca, mini([{ ph: 'المعلومة', flex: '1 1 200px' }, { ph: 'أراجعها في (اختياري)', type: 'date', dir: 'ltr', flex: '1 1 130px' }], 'أضف', function (v) { var q = O.normalize(v[0]); if (all.some(function (m) { return O.normalize(m.title) === q; })) throw new Error('هذه المعلومة موجودة'); return add('حُفظت معلومة', [{ kind: 'mem', title: v[0], cat: ca.value, approved: true, verified: today(), date: v[1] || null }]); }), el('p', { class: 'hint', text: 'أو قل: «تذكر أني ما أحب الاجتماعات الصباحية». تنتظر موافقتك هنا قبل ما تُعتمد.' })], !all.length));
    X.MEMCATS.forEach(function (c) { var l = ok.filter(function (x) { return x.cat === c[0]; }); if (l.length) out.push(h2(c[1] + ' (' + l.length + ')'), ul(l.map(li))); });
    if (!all.length) out.push(empty('الذاكرة فارغة.'));
    return out;
  }

  /* ---------- الروتين والأتمتة ---------- */
  function briefLines(kind) {
    var T = today(), from = kind === 'week' ? O.addDays(T, -6) : kind === 'month' ? T.slice(0, 8) + '01' : T, r = X.report(S.items, from, T), L = [];
    if (kind === 'morning') {
      L.push(['event', r.events.length ? r.events.length + ' مواعيد: ' + r.events.slice(0, 3).map(function (e) { return e.title + (e.time ? ' ' + e.time : ''); }).join('، ') : 'لا مواعيد اليوم']);
      L.push(['task', (r.tasks.length ? r.tasks.length + ' مهام لليوم' : 'لا مهام مؤرخة اليوم') + (r.overdue.length ? '، و' + r.overdue.length + ' متأخرة' : '')]);
      var h = X.hifzStats(S.items, T).due.length; if (h) L.push(['worship', h + ' مقاطع للمراجعة']);
      var f = X.followups(S.items, T).filter(function (q) { return q.late; }).length; if (f) L.push(['follow', f + ' أمور تحتاج متابعتك']);
    } else {
      L.push(['task', 'أنجزت ' + r.done.length + ' مهام' + (r.overdue.length ? '، وباقي ' + r.overdue.length + ' متأخرة' : '')]);
      L.push(['money', 'مصروف ' + A.fmtMoney(r.expense) + (r.income ? '، ودخل ' + A.fmtMoney(r.income) : '')]);
      if (r.wird) L.push(['worship', 'سجّلت ' + r.wird + ' عبادة']); if (r.health) L.push(['health', r.health + ' قياسات صحية']);
      if (kind === 'evening') { var tm = X.report(S.items, O.addDays(T, 1), O.addDays(T, 1)); L.push(['event', 'غدًا: ' + (tm.events.length || 'لا') + ' مواعيد و' + (tm.tasks.length || 'لا') + ' مهام']); }
      if (r.inbox) L.push(['inbox', r.inbox + ' في الوارد بانتظار قرارك']);
    }
    return L;
  }
  function briefBox(kind) { return el('ul', { class: 'brief' }, briefLines(kind).map(function (l) { return el('li', {}, [el('button', { type: 'button', class: 'menurow', onclick: function () { A.go(l[0]); } }, [el('span', { class: 'lic t-' + l[0] }, [icon(l[0], 18)]), el('span', { class: 'mt', dir: 'auto', text: l[1] })])]); })); }
  var AUTO = [['morning', 'تقرير الصباح أعلى الرئيسية', 'أول فتحة للتطبيق كل يوم قبل الظهر'], ['evening', 'تقرير المساء أعلى الرئيسية', 'أول فتحة بعد 7 مساءً'], ['week', 'المراجعة الأسبوعية', 'أول فتحة يوم الجمعة'], ['month', 'مراجعة الشهر', 'أول فتحة في آخر يوم من الشهر']];
  function autoDue() {
    var on = ls('auto', {}), seen = ls('autoseen', {}), T = today(), h = new Date().getHours(), d = new Date().getDay(), last = O.addDays(T, 1).slice(8) === '01';
    if (ls('autopause', false)) return null;
    var k = on.month && last && seen.month !== T ? 'month' : on.week && d === 5 && seen.week !== T ? 'week' : on.morning && h >= 4 && h < 12 && seen.morning !== T ? 'morning' : on.evening && h >= 19 && seen.evening !== T ? 'evening' : null; return k;
  }
  function routineView() {
    var T = today(), out = [], rep = S.rep || 'morning', on = ls('auto', {}), paused = ls('autopause', false);
    out.push(chips([['morning', 'الصباح'], ['evening', 'المساء'], ['week', 'الأسبوع'], ['month', 'الشهر']], rep, function (k) { S.rep = k; }, 'التقرير'), briefBox(rep));
    out.push(h2('يظهر تلقائيًا'), box([toggle('إيقاف كل الأتمتة مؤقتًا', paused, function (v) { put('autopause', v); audit(v ? 'أُوقفت الأتمتة' : 'عادت الأتمتة'); render(); })].concat(AUTO.map(function (a) { return toggle(a[1], on[a[0]], function (v) { var o = ls('auto', {}); o[a[0]] = v; put('auto', o); audit((v ? 'فُعّل: ' : 'أُوقف: ') + a[1]); }, a[2]); }), [el('p', { class: 'hint', text: 'تعمل عند فتح التطبيق فقط. تشغيلها والتطبيق مقفل يحتاج خادمًا.' })])));
    var rs = kindOf('routine');
    out.push(h2('روتيناتي'));
    if (rs.length) out.push(ul(rs.map(function (x) {
      var tk = x.ticks && x.ticks.d === T ? x.ticks.i : [], due = !x.paused && X.dueOn(x, T);
      return card('routine', x.title, [sp(x.paused ? 'متوقف' : due ? 'اليوم' : 'ليس اليوم', due ? 'ok' : ''), x.at ? sp(x.at) : null, x.days.length ? sp(x.days.map(function (d) { return WD[d]; }).join('، ')) : sp('كل يوم'), sp('أُكمل ' + x.runs.filter(function (r) { return r.n >= r.of; }).length + ' مرة')], [btn(x.paused ? 'شغّله' : 'أوقفه', function () { set(x, { paused: !x.paused }, (x.paused ? 'عاد: ' : 'أُوقف: ') + x.title); }), del(x)],
        due ? x.steps.map(function (s, i) { var c = el('input', { type: 'checkbox', onchange: function () { var n = c.checked ? tk.concat([i]) : tk.filter(function (q) { return q !== i; }); set(x, { ticks: { d: T, i: n }, runs: x.runs.filter(function (r) { return r.d !== T; }).concat([{ d: T, n: n.length, of: x.steps.length }]).slice(-60) }, n.length === x.steps.length ? 'اكتمل روتين ' + x.title : x.title + ': ' + n.length + ' من ' + x.steps.length); } }); c.checked = tk.indexOf(i) !== -1; return el('label', { class: 'step' }, [c, el('span', { dir: 'auto', text: s })]); }) : null);
    }))); else out.push(empty('لا روتين بعد.'));
    var dd = []; out.push(fold('routine', 'روتين جديد', [mini([{ ph: 'الاسم (روتين النوم)', flex: '1 1 150px' }, { ph: 'الوقت (اختياري)', type: 'time', dir: 'ltr', flex: '1 1 100px' }, { ph: 'الخطوات، كل خطوة في سطر', area: true, flex: '1 1 100%' }], 'أنشئ الروتين', function (v) { return add('روتين جديد: ' + v[0], [{ kind: 'routine', title: v[0], at: v[1], steps: v[2], days: dd }]); }), dayPick(dd), el('p', { class: 'hint', text: 'بدون أيام = كل يوم.' })]));
    return out;
  }

  /* ---------- التقارير والتحليلات ---------- */
  function bars(list, key, label, f) {
    var mx = Math.max.apply(null, list.map(function (w) { return w[key]; })) || 1;
    return el('div', { class: 'bars one', role: 'img', 'aria-label': label }, list.map(function (w) { var i = el('i', { class: 'be' }); i.style.height = Math.round(w[key] * 100 / mx) + '%'; return el('div', { class: 'bcol' }, [el('small', { dir: 'ltr', text: w[key] ? f(w[key]) : '' }), el('div', { class: 'bpair' }, [i]), el('small', { dir: 'ltr', text: +w.to.slice(8) + '/' + +w.to.slice(5, 7) })]); }));
  }
  function reportsView() {
    var T = today(), p = S.rpp || 'week', from = p === 'week' ? O.addDays(T, -6) : p === 'month' ? T.slice(0, 8) + '01' : T.slice(0, 5) + '01-01', r = X.report(S.items, from, T), wk = X.weekly(S.items, T, 8), dm = X.byDomain(S.items);
    var out = [chips([['week', 'آخر 7 أيام'], ['month', 'هذا الشهر'], ['year', 'هذه السنة']], p, function (k) { S.rpp = k; }, 'الفترة')];
    out.push(el('div', { class: 'h3' }, [['مهام أُنجزت', fmtNum(r.done.length)], ['مهام أُضيفت', fmtNum(r.added)], ['متأخرة الآن', fmtNum(r.overdue.length)], ['مواعيد', fmtNum(r.events.length)], ['مصروف (' + A.cur() + ')', fmtNum(r.expense)], ['عبادات', fmtNum(r.wird)]].map(function (q) { return el('div', { class: 'hbox' }, [el('b', { text: q[1] }), el('small', { text: q[0] })]); })));
    if (wk.some(function (w) { return w.done; })) out.push(h2('المهام المنجزة كل أسبوع'), bars(wk, 'done', 'المهام المنجزة في آخر 8 أسابيع', fmtNum));
    if (wk.some(function (w) { return w.expense; })) out.push(h2('المصروف كل أسبوع'), bars(wk, 'expense', 'المصروف في آخر 8 أسابيع', fmtNum));
    if (dm.length) out.push(h2('أين تذهب مهامك'), ul(dm.map(function (d) { return card(d.k === 'home' ? 'home' : d.k === 'money' ? 'money' : d.k === 'health' ? 'health' : 'task', A.DOMN[d.k] || 'أخرى', [sp(d.done + ' منجزة'), sp(d.open + ' مفتوحة')], null, [el('progress', { max: String(d.open + d.done), value: String(d.done), 'aria-label': 'نسبة الإنجاز' })]); })));
    var text = function () { return 'تقرير OSAI من ' + from + ' إلى ' + T + '\nمهام أُنجزت: ' + r.done.length + '\nمتأخرة: ' + r.overdue.length + '\nمواعيد: ' + r.events.length + '\n' + r.done.map(function (x) { return '- ' + x.title; }).join('\n'); };
    out.push(el('div', { class: 'row', style: 'margin-top:14px' }, [btn('انسخ التقرير', function () { copy(text(), 'نُسخ التقرير بدون المبالغ'); })]), el('p', { class: 'hint', text: 'الأرقام من تسجيلاتك فقط، والإنجاز محسوب بآخر تعديل على المهمة.' }));
    return out;
  }

  /* ---------- التركيز والنوم ---------- */
  function focusState() { var f = ls('focus', null); if (f && f.until && f.until <= Date.now()) { if (f.k === 'focus') { var l = ls('focuslog', []); l.push({ d: today(), m: f.mins, t: f.t || '' }); put('focuslog', l.slice(-300)); } put('focus', null); audit('انتهى وضع ' + (f.k === 'sleep' ? 'النوم' : 'التركيز')); setTimeout(function () { toast(f.k === 'sleep' ? 'انتهى وضع النوم' : 'انتهت جلسة التركيز. أحسنت.'); }, 0); return null; } return f; }
  function applyFocus() { var f = focusState(); document.body.classList.toggle('quiet', !!f); document.body.classList.toggle('sleep', !!f && f.k === 'sleep'); return f; }
  function left(f) { var s = Math.max(0, Math.round((f.until - Date.now()) / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s % 60).padStart(2, '0'); }
  function focusCard(f) { var b = el('b', { class: 'clock', id: 'fclock', dir: 'ltr', text: left(f) }); return el('div', { class: 'card fcard' }, [el('small', { text: f.k === 'sleep' ? 'وضع النوم' : 'جلسة تركيز' }), b, f.t ? el('p', { dir: 'auto', text: f.t }) : null, btn('أنهِ الآن', function () { put('focus', null); audit('أُنهي الوضع مبكرًا'); applyFocus(); render(); })]); }
  setInterval(function () { var f = ls('focus', null); if (!f) return; if (f.until <= Date.now()) { applyFocus(); render(); return; } var c = document.getElementById('fclock'); if (c) c.textContent = left(f); }, 1000);
  function startFocus(k, mins, t) { put('focus', { k: k, until: Date.now() + mins * 6e4, mins: mins, t: t || '' }); audit(k === 'sleep' ? 'بدأ وضع النوم' : 'بدأت جلسة تركيز ' + mins + ' دقيقة'); applyFocus(); render(); }
  function focusView() {
    var f = focusState(), out = []; if (f) out.push(focusCard(f));
    else {
      var ts = A.sel('fts', 'المهمة', [['', 'بدون مهمة محددة']].concat(kindOf('task').filter(function (x) { return x.status !== 'done'; }).slice(0, 60).map(function (x) { return [x.title, x.title]; })), '');
      out.push(box([h2('جلسة تركيز'), ts, el('div', { class: 'row', style: 'margin-top:10px' }, [25, 50, 90].map(function (m) { return btn(m + ' دقيقة', function () { startFocus('focus', m, ts.value); }, m === 25 ? 'primary' : ''); }))]));
      out.push(box([h2('وضع النوم'), el('p', { class: 'hint', text: 'يخفّت الشاشة ويخفي الأرقام والأخبار حتى الصباح.' }), btn('ابدأ حتى 7 صباحًا', function () { var d = new Date(); d.setHours(7, 0, 0, 0); if (d <= new Date()) d.setDate(d.getDate() + 1); startFocus('sleep', Math.round((d - Date.now()) / 6e4)); })]));
    }
    var lg = ls('focuslog', []), wk = lg.filter(function (l) { return l.d > O.addDays(today(), -7); });
    out.push(el('div', { class: 'h3' }, [['دقائق اليوم', lg.filter(function (l) { return l.d === today(); }).reduce(function (a, l) { return a + l.m; }, 0)], ['دقائق الأسبوع', wk.reduce(function (a, l) { return a + l.m; }, 0)], ['جلسات الأسبوع', wk.length]].map(function (r) { return el('div', { class: 'hbox' }, [el('b', { text: fmtNum(r[1]) }), el('small', { text: r[0] })]); })));
    out.push(note('هذا يهدّي OSAI فقط. ما يقدر أي تطبيق ويب يوقف إشعارات واتساب وغيره؛ لهذا فعّل Focus من Control Center في الآيفون.'));
    return out;
  }

  /* ---------- الملفات: على هذا الجهاز فقط ---------- */
  var FDB = null, FL = null, fq = '', ff = 'all';
  function fdb() { return FDB || (FDB = new Promise(function (ok, no) { var r = indexedDB.open('osai-files', 1); r.onupgradeneeded = function () { r.result.createObjectStore('f', { keyPath: 'id' }); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { FDB = null; no(r.error); }; })); }
  function fop(mode, fn) { return fdb().then(function (d) { return new Promise(function (ok, no) { var t = d.transaction('f', mode), q = fn(t.objectStore('f')); t.oncomplete = function () { ok(q && q.result); }; t.onerror = t.onabort = function () { no(t.error); }; }); }); }
  function fload() { return fop('readonly', function (s) { return s.getAll(); }).then(function (l) { FL = l || []; }).catch(function (e) { FL = []; logErr('الملفات', e && e.message, 'المتصفح لا يسمح بتخزين الملفات هنا.'); }); }
  function script(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { no(new Error('تعذّر تحميل قارئ الملفات')); }; document.head.appendChild(s); }); }
  function xmlText(x) { return x.replace(/<\/(?:w:p|a:p|row|si)>/g, '\n').replace(/<(?:w:tab|w:br)[^>]*>/g, ' ').replace(/<\/(?:c|t|w:tc)>/g, ' ').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&'); }
  function extract(file) {
    var n = file.name.toLowerCase(), cap = function (t) { return String(t).replace(/[ \t]+/g, ' ').slice(0, 400000); };
    if (/\.(txt|md|csv|json|log|ics|html?)$/.test(n) || /^text\//.test(file.type)) return file.text().then(cap);
    if (/\.pdf$/.test(n)) return (window.pdfjsLib ? Promise.resolve() : script('lib/pdf.min.js')).then(function () {
      pdfjsLib.GlobalWorkerOptions.workerSrc = 'lib/pdf.worker.min.js'; return file.arrayBuffer();
    }).then(function (b) { return pdfjsLib.getDocument({ data: b, isEvalSupported: false }).promise; }).then(function (doc) {
      var out = [], i = 1, nx = function () { if (i > Math.min(doc.numPages, 200)) return cap(out.join('\n')); return doc.getPage(i++).then(function (p) { return p.getTextContent(); }).then(function (c) { out.push(c.items.map(function (t) { return t.str; }).join(' ')); return nx(); }); }; return nx();
    });
    if (/\.(docx|xlsx|pptx)$/.test(n)) return (window.JSZip ? Promise.resolve() : script('lib/jszip.min.js')).then(function () { return JSZip.loadAsync(file); }).then(function (z) {
      var want = Object.keys(z.files).filter(function (k) { return /^(word\/(document|header\d*|footer\d*)|xl\/(sharedStrings|worksheets\/sheet\d+)|ppt\/slides\/slide\d+)\.xml$/.test(k); }).slice(0, 80);
      return Promise.all(want.map(function (k) { return z.files[k].async('string'); }));
    }).then(function (a) { return cap(a.map(xmlText).join('\n')); });
    return Promise.resolve('');
  }
  function hashOf(b) { return crypto.subtle.digest('SHA-256', b).then(function (h) { return Array.prototype.map.call(new Uint8Array(h), function (x) { return x.toString(16).padStart(2, '0'); }).join(''); }).catch(function () { return 'n' + Math.random(); }); }
  function addFiles(files, item) {
    var list = Array.prototype.slice.call(files), okN = 0, dup = 0; if (!list.length) return Promise.resolve();
    toast('جارٍ قراءة الملفات…');
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
    return list.reduce(function (p, file) {
      return p.then(function () {
        if (file.size > 30 * 1048576) { toast('أكبر من 30 ميجا: ' + file.name); return; }
        return file.arrayBuffer().then(hashOf).then(function (h) {
          if ((FL || []).some(function (q) { return q.hash === h; })) dup++;
          return extract(file).catch(function (e) { logErr('قراءة ملف', file.name + ': ' + (e && e.message), 'الملف محفوظ، لكن البحث داخله غير متاح.'); return ''; }).then(function (tx) {
            var r = { id: A.newId(), name: file.name.slice(0, 160), type: file.type || '', size: file.size, hash: h, added: now(), item: item || null, folder: '', text: tx, blob: file };
            return fop('readwrite', function (s) { return s.put(r); }).then(function () { FL = (FL || []).concat([r]); okN++; });
          });
        });
      }).catch(function (e) { logErr('حفظ ملف', file.name + ': ' + (e && e.message), 'قد تكون مساحة الجهاز ممتلئة.'); toast('لم يُحفظ ' + file.name); });
    }, Promise.resolve()).then(function () { if (okN) { audit('أُضيف ' + okN + ' ملف'); toast('حُفظ ' + okN + ' ملف' + (dup ? '، منها ' + dup + ' مكرر' : '')); } render(); });
  }
  function fsave(r, patch) { Object.assign(r, patch); return fop('readwrite', function (s) { return s.put(r); }).then(render, function () { toast('لم يُحفظ التعديل'); }); }
  var size = function (n) { return n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; };
  function openFile(r) { var safe = /^(image\/(png|jpe?g|gif|webp|heic)|application\/pdf|text\/plain)/.test(r.type), u = URL.createObjectURL(safe ? r.blob : new Blob([r.blob], { type: 'application/octet-stream' })), a = el('a', safe ? { href: u, target: '_blank', rel: 'noopener' } : { href: u, download: r.name }); document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 120000); }
  function picker(item, label, cls) { var i = el('input', { type: 'file', multiple: 'multiple', 'aria-label': label, style: 'display:none', onchange: function () { addFiles(i.files, item); } }); return el('span', { class: 'pick' }, [i, btn(label, function () { i.click(); }, cls)]); }
  function fileLi(r) {
    var it = r.item && S.items[r.item] && !S.items[r.item].deleted ? S.items[r.item] : null, sn = fq && O.normalize(r.name).indexOf(O.normalize(fq)) === -1 ? X.snippet(r.text, fq) : '', nn = X.cleanName(r.name, O.ymd(new Date(r.added)));
    var ac = [btn('افتح', function () { openFile(r); }, 'small primary'), btn('تفاصيل', function () { S.fo = S.fo === r.id ? null : r.id; render(); })];
    var ex = sn ? [el('p', { class: 'hint', dir: 'auto', text: sn })] : [];
    if (S.fo === r.id) {
      var ln = A.sel('fl' + r.id, 'اربطه بعنصر', [['', 'بلا ربط']].concat(O.live(S.items).filter(function (x) { return ['home', 'project', 'task', 'learn', 'bill', 'need', 'event', 'goal'].indexOf(x.kind) !== -1; }).slice(0, 200).map(function (x) { return [x.id, A.KIND[x.kind] + ': ' + x.title]; })), r.item || '');
      ln.addEventListener('change', function () { fsave(r, { item: ln.value || null }); });
      ex.push(el('div', { class: 'row' }, [ln]), mini([{ ph: 'اسم الملف', val: r.name, flex: '1 1 160px' }, { ph: 'المجلد', val: r.folder, flex: '1 1 90px' }], 'احفظ', function (v) { if (v[0].trim()) fsave(r, { name: v[0].trim().slice(0, 160), folder: v[1].trim().slice(0, 40) }); return false; }));
      if (nn !== r.name) ex.push(el('div', { class: 'row' }, [el('span', { class: 'hint', dir: 'auto', text: 'اسم مقترح: ' + nn }), btn('استخدمه', function () { fsave(r, { name: nn }); })]));
      if (r.text) ex.push(btn('انسخ نصه لأسأل مساعدًا عنه', function () { copy('لخّص المستند التالي بالعربية واذكر أهم الأرقام والتواريخ كما وردت دون إضافة:\n\n' + r.text.slice(0, 60000), 'نُسخ. ألصقه في Claude أو ChatGPT'); }));
      ex.push(confirmBtn('f' + r.id, 'احذف الملف', 'يُحذف نهائيًا من هذا الجهاز ولا يمكن التراجع. متأكد؟', function () { fop('readwrite', function (s) { return s.delete(r.id); }).then(function () { FL = FL.filter(function (q) { return q.id !== r.id; }); audit('حُذف ملف: ' + r.name); render(); }); }));
    }
    return card('files', r.name, [sp(size(r.size)), sp(fmtDay(O.ymd(new Date(r.added)))), r.folder ? sp(r.folder) : null, it ? sp('↳ ' + it.title) : null, r.text ? null : sp('بلا نص للبحث')], ac, ex);
  }
  function filesView() {
    if (!FL) { fload().then(render); return [empty('جارٍ فتح الملفات…')]; }
    var tot = FL.reduce(function (a, r) { return a + r.size; }, 0), d = X.dupes(FL), folders = FL.map(function (r) { return r.folder; }).filter(function (f, i, a) { return f && a.indexOf(f) === i; }), qn = O.normalize(fq);
    var qi = el('input', { type: 'search', dir: 'auto', value: fq, 'aria-label': 'بحث داخل الملفات', placeholder: 'ابحث في الأسماء وداخل الملفات', onchange: function () { fq = qi.value.trim(); render(); } });
    var out = [el('div', { class: 'row', style: 'flex-wrap:nowrap;margin-bottom:10px' }, [el('span', { class: 'spacer' }, [qi]), btn('ابحث', function () { fq = qi.value.trim(); render(); })]), picker(null, '+ أضف ملفات أو صورًا', 'big')];
    out.push(el('div', { class: 'meta', style: 'margin:12px 2px' }, [sp(FL.length + ' ملف'), sp(size(tot)), sp('على هذا الجهاز فقط')]));
    if (folders.length || d.length) out.push(chips([['all', 'الكل']].concat(d.length ? [['dup', 'المكررة (' + d.length + ')']] : [], [['big', 'الأكبر حجمًا']], folders.map(function (f) { return ['d:' + f, f]; })), ff, function (k) { ff = k; }, 'تصفية الملفات'));
    var list = FL.slice().sort(function (a, b) { return a.added < b.added ? 1 : -1; });
    if (ff === 'dup') list = [].concat.apply([], d); if (ff === 'big') list = list.sort(function (a, b) { return b.size - a.size; }).slice(0, 10); if (ff.slice(0, 2) === 'd:') list = list.filter(function (r) { return r.folder === ff.slice(2); });
    if (qn) list = list.filter(function (r) { var h = O.normalize(r.name + ' ' + r.text); return qn.split(' ').every(function (k) { return h.indexOf(k) !== -1; }); });
    out.push(list.length ? ul(list.map(fileLi)) : empty(fq ? 'لا نتائج.' : 'لا ملفات بعد.'), note('البحث يعمل داخل PDF وWord وExcel وPowerPoint والنصوص. الصور تُحفظ لكن لا يُقرأ ما فيها. الملفات لا تنتقل لأجهزتك الأخرى ولا تدخل في النسخة الاحتياطية، فأبقِ الأصل عندك.'));
    return out;
  }
  fload();

  /* ---------- مركز الذكاء ---------- */
  var PROV = { claude: ['Claude', 'https://claude.ai/new'], chatgpt: ['ChatGPT', 'https://chatgpt.com/'], gemini: ['Gemini', 'https://gemini.google.com/app'] };
  var JOBS = [['plan', 'رتّب يومي وأولوياتي', 'رتّب لي أولويات اليوم واقترح ترتيبًا دون فرض أوقات.'], ['write', 'اكتب لي رسالة أو مستندًا', 'ساعدني في كتابة: '], ['research', 'ابحث لي عن موضوع', 'ابحث في الموضوع التالي واذكر المصادر وتواريخها: '], ['analyze', 'حلّل وضع مشاريعي وأهدافي', 'حلّل وضع مشاريعي وأهدافي: ما العالق، وما الخطوة التالية لكل واحد؟']];
  var CTX = [['tasks', 'المهام'], ['events', 'المواعيد'], ['goals', 'الأهداف'], ['projects', 'المشاريع'], ['learn', 'التعلم'], ['memory', 'الذاكرة المعتمدة'], ['health', 'الصحة']];
  /* أزرار تنسخ السؤال مع السياق المسموح (بلا مال) وتفتح المساعد الخارجي */
  function handoff(t, job) {
    var first = ls('airoute', {})[job], keys = Object.keys(PROV).sort(function (a, b) { return (b === first) - (a === first); });
    return keys.map(function (k) { return el('a', { href: PROV[k][1], target: '_blank', rel: 'noopener noreferrer', onclick: function () { copy(t + '\n\nقواعد: لا تخترع معلومات عني.\n\n' + X.context(S.items, today(), ls('aictx', { tasks: 1, events: 1, goals: 1, projects: 1 })), 'نُسخ السؤال. ألصقه في ' + PROV[k][0]); audit('نُسخ سؤال لاستخدامه في ' + PROV[k][0], 'المساعد'); }, text: PROV[k][0] }); });
  }
  function aiView() {
    var rt = ls('airoute', {}), on = ls('aictx', { tasks: 1, events: 1, goals: 1, projects: 1 }), j = S.aj || 'plan', J = JOBS.filter(function (q) { return q[0] === j; })[0], pv = rt[j] || 'claude';
    var q = el('textarea', { rows: '3', dir: 'auto', 'aria-label': 'طلبك' }); q.value = S.aq && S.aq.j === j ? S.aq.t : J[2]; q.addEventListener('input', function () { S.aq = { j: j, t: q.value }; });
    var ps = A.sel('aip', 'المساعد', Object.keys(PROV).map(function (k) { return [k, PROV[k][0]]; }), pv); ps.addEventListener('change', function () { var r = ls('airoute', {}); r[j] = ps.value; put('airoute', r); render(); });
    var build = function () { return q.value.trim() + '\n\nقواعد: لا تخترع معلومات. اكتب كل إجراء مقترح في سطر يبدأ بـ «- » ويبدأ بفعل أو كلمة (مهمة، موعد، هدف) مع التاريخ إن وُجد.\n\n' + X.context(S.items, today(), ls('aictx', on)); };
    var a = el('a', { href: PROV[pv][1], target: '_blank', rel: 'noopener noreferrer', class: 'golink', onclick: function () { copy(build(), 'نُسخ الطلب. ألصقه في ' + PROV[pv][0]); audit('نُسخ سياق لاستخدامه في ' + PROV[pv][0], 'مركز الذكاء'); }, text: 'انسخ وافتح ' + PROV[pv][0] });
    var out = [chips(JOBS.map(function (q2) { return [q2[0], q2[1]]; }), j, function (k) { S.aj = k; }, 'نوع الطلب'), box([q, el('div', { class: 'row', style: 'margin:10px 0' }, [el('label', {}, [document.createTextNode('أرسله إلى '), ps])]), a, el('p', { class: 'hint', text: 'يتذكر اختيارك لكل نوع طلب. يعمل باشتراكك الحالي بدون تكلفة إضافية.' })])];
    out.push(fold('perms', 'وش يُنسخ مع الطلب', CTX.map(function (c) { return toggle(c[1], on[c[0]], function (v) { var o = ls('aictx', on); o[c[0]] = v ? 1 : 0; put('aictx', o); }); }).concat([el('p', { class: 'hint', text: 'المال لا يُنسخ أبدًا.' }), el('details', {}, [el('summary', { text: 'اعرض النص قبل نسخه' }), el('pre', { class: 'body', dir: 'auto', text: build() })])])));
    var rp = el('textarea', { rows: '3', dir: 'auto', placeholder: 'ألصق رد المساعد هنا', 'aria-label': 'رد المساعد' });
    out.push(h2('حوّل الرد إلى خطوات'), box([rp, el('div', { class: 'row', style: 'margin-top:8px' }, [btn('استخرج الاقتراحات', function () { S.prop = X.proposals(rp.value).map(function (l) { var f = X.command(l, today()) || O.parseCommand(l, today()) || { kind: 'task', title: l }; if (['expense', 'income', 'bill', 'budget'].indexOf(f.kind) !== -1) f = { kind: 'inbox', title: l }; f.raw = l; return f; }); if (!S.prop.length) toast('ما لقيت سطورًا تبدأ بـ «-» أو رقم'); render(); }, 'primary')]), el('p', { class: 'hint', text: 'لا يُضاف شيء إلا الذي توافق عليه.' })]));
    if (S.prop && S.prop.length) out.push(h2('اقتراحات تنتظرك (' + S.prop.length + ')', 'warn'), ul(S.prop.map(function (f, i) { var drop = function () { S.prop = S.prop.filter(function (z, k) { return k !== i; }); }; return card('ai', f.title, [sp(A.KIND[f.kind]), f.date ? sp(fmtDay(f.date)) : null], [btn('أوافق', function () { drop(); S.src = 'اقتراح مساعد وافقت عليه'; if (!add('أُضيف إلى ' + A.KIND[f.kind] + ': ' + f.title, [f])) render(); S.src = null; }, 'small primary'), btn('تجاهل', function () { drop(); render(); })]); })));
    out.push(note('المساعد الداخلي يجاوب من بياناتك فقط. الأسئلة المفتوحة تحتاج مساعدًا خارجيًا، وربطه مباشرة داخل التطبيق يحتاج مفتاح API مدفوعًا على خادم.'));
    return out;
  }

  /* ---------- الصلاحيات ---------- */
  function permsView() {
    var out = [h2('ما يفعله OSAI بدون سؤالك')], dl = ls('del', {});
    out.push(box(DEL.map(function (d) {
      var on = allowed(d[0]), c = dl[d[0]], sl = A.sel('dl' + d[0], 'المدة', [['0', 'دائمًا'], ['30', '30 يومًا'], ['90', '90 يومًا']], c && c.span || '0');
      sl.addEventListener('change', function () { var o = ls('del', {}); o[d[0]] = { span: sl.value, until: sl.value === '0' ? null : O.addDays(today(), +sl.value) }; put('del', o); audit('تفويض «' + d[1] + '»: ' + sl.options[sl.selectedIndex].text); render(); });
      return el('div', { class: 'delrow' }, [toggle(d[1], on, function (v) { var o = ls('del', {}); o[d[0]] = v ? { span: '0', until: null } : false; put('del', o); audit((v ? 'فُوّض: ' : 'أُلغي تفويض: ') + d[1]); render(); }, d[2]), on ? el('div', { class: 'row' }, [sl, c && c.until ? el('span', { class: 'hint', text: 'ينتهي ' + fmtDay(c.until) }) : null]) : null]);
    })));
    var R = [['بيانات الأقسام', 'يقرأ ويضيف ويعدّل', 'بأمرك، مع زر تراجع'], ['المال', 'يسجّل فقط', 'لا تحويلات ولا دفع إطلاقًا'], ['Gmail', 'يقرأ ويبحث ويجهّز مسودات', 'لا يرسل ولا يحذف ولا يؤرشف'], ['التقديم على الوظائف', 'يجهّز ويتابع', 'التقديم بيدك أنت'], ['الملفات', 'ما تختاره أنت فقط', 'الحذف بعد تأكيد'], ['الصحة', 'يعرض تسجيلاتك', 'لا تشخيص ولا تغيير علاج'], ['الذاكرة', 'يقترح', 'لا تُعتمد إلا بموافقتك'], ['مساعد خارجي', 'ينسخ ما اخترته', 'المال مستثنى دائمًا'], ['الميكروفون', 'بعد ضغطك فقط', 'لا استماع دائم']];
    out.push(h2('حدود كل خدمة'), ul(R.map(function (r) { return card('perms', r[0], [sp(r[1]), sp(r[2], 'ok')]); })));
    return out;
  }

  /* ---------- التكاملات ---------- */
  function icsImport() { var i = el('input', { type: 'file', accept: '.ics,text/calendar', 'aria-label': 'ملف تقويم', style: 'display:none', onchange: function () { if (!i.files[0]) return; i.files[0].text().then(function (t) { var r = X.parseIcs(t), have = {}; kindOf('event').forEach(function (e) { have[O.normalize(e.title) + e.date + (e.time || '')] = 1; }); var n = r.events.filter(function (e) { return e.date >= O.addDays(today(), -30) && !have[O.normalize(e.title) + e.date + (e.time || '')]; }).slice(0, 300); if (!n.length) { toast('لا مواعيد جديدة في الملف'); return; } add('استُورد ' + n.length + ' موعد' + (r.recurring ? ' (المتكررة أُخذ أول موعد منها)' : ''), n.map(function (e) { return { kind: 'event', title: e.title, date: e.date, time: e.time }; })); }); } }); return el('span', {}, [i, btn('استورد ملف ICS', function () { i.click(); })]); }
  function toIcs(list) { var al = ls('alarms', [1440, 60]); return X.ics(list.map(function (x) { return { id: x.id, title: x.title, date: x.date, time: x.time, alarms: x.time ? al : al.length ? [-480] : [], note: x.note || '' }; }), now()); }
  function calExport(list, name) { if (!list.length) { toast('لا مواعيد قادمة'); return; } shareFile(name, toIcs(list), 'text/calendar'); audit('جُهّز ' + list.length + ' موعد لتقويم الجوال'); }
  function alarmPick() { var al = ls('alarms', [1440, 60]); return el('div', { class: 'chips' }, [[1440, 'قبل يوم'], [180, 'قبل 3 ساعات'], [60, 'قبل ساعة'], [15, 'قبل ربع ساعة'], [0, 'في وقته']].map(function (a) { return el('button', { type: 'button', 'aria-pressed': String(al.indexOf(a[0]) !== -1), text: a[1], onclick: function () { var n = ls('alarms', [1440, 60]), k = n.indexOf(a[0]); if (k === -1) n.push(a[0]); else n.splice(k, 1); put('alarms', n.sort(function (p, q) { return q - p; })); render(); } }); })); }
  function calTools() {
    return fold('event', 'تنبيهات عبر تقويم الجوال', [el('p', { class: 'hint', text: 'يرسل مواعيدك لتقويم جوالك، وهو الذي ينبّهك. اختر متى:' }), alarmPick(), el('div', { class: 'row' }, [btn('أرسل المواعيد القادمة', function () { calExport(O.live(S.items).filter(function (x) { return x.kind === 'event' && x.date >= today() && x.status !== 'done'; }).sort(O.byWhen), 'osai-calendar.ics'); }, 'small primary'), icsImport()]), el('p', { class: 'hint', text: 'الآيفون يعرض تنبيهين كحد أقصى لكل موعد في الغالب. لو عدّلت الموعد هنا أرسله من جديد.' })]);
  }
  function linksView() {
    var signed = !A.$('acctH').hidden && !A.$('acctIn').hidden, gm = !!A.gmTok(), nw = A.newsUrl(), ns = ls('news:top', null) || ls('news:world', null), sy = ls('sync', null), ago = function (t) { return t ? 'آخر مرة ' + new Intl.DateTimeFormat('ar-EG-u-nu-latn', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(t)) : 'لا يوجد وقت مسجّل'; };
    var out = [h2('المتصلة'), ul([
      card('cloud', 'المزامنة (Google Firebase)', [sp(signed ? 'متصل: ' + A.$('acctWho').textContent : 'غير متصل', signed ? 'ok' : 'warn'), signed ? sp(ago(sy)) : null, sp('يُرسل: كل عناصرك ما عدا الملفات')], [btn(signed ? 'إدارة الحساب' : 'سجّل الدخول', function () { A.go('settings'); A.$('acctH').open = true; })]),
      card('mail', 'Gmail', [sp(gm ? 'متصل لهذه الجلسة' : 'غير متصل', gm ? 'ok' : ''), sp('قراءة ومسودات فقط، ولا تُحفظ الرسائل')], [btn(gm ? 'افتح البريد' : 'اربطه', function () { A.go('mail'); }), gm ? btn('افصله', function () { try { sessionStorage.removeItem('osai:gm'); } catch (e) {} audit('فُصل Gmail'); toast('فُصل Gmail من هذا الجهاز'); render(); }) : null]),
      card('news', 'الأخبار (Cloudflare)', [sp(nw ? 'مفعّل' : 'غير مفعّل', nw ? 'ok' : ''), nw && ns ? sp(ago(ns.at)) : null, sp('يُرسل: اسم القسم فقط')], [btn('افتح الأخبار', function () { A.go('news'); }), nw ? btn('افصلها', function () { A.lsSet('osai:newsurl', ''); A.$('newsUrl').value = ''; audit('فُصلت الأخبار'); render(); }) : null]),
      card('files', 'الملفات', [sp('على هذا الجهاز', 'ok'), sp((FL || []).length + ' ملف')], [btn('افتح', function () { A.go('files'); })])])];
    out.push(h2('التقويم'), calTools());
    out.push(h2('غير متاحة بعد، والسبب'), ul([['health', 'Apple Health', 'يحتاج تطبيق آيفون حقيقي، والمواقع لا تصل إليه'], ['event', 'مزامنة تقويم Google وOutlook مباشرة', 'تحتاج إعداد صلاحية إضافية في حسابك. البديل ملف التقويم فوق'], ['mail', 'Outlook / Hotmail', 'يحتاج تسجيل التطبيق لدى Microsoft'], ['jobs', 'LinkedIn', 'لا يسمح بالبحث أو التقديم الآلي'], ['alert', 'إشعارات والتطبيق مقفل', 'تحتاج خادمًا يعمل دائمًا'], ['follow', 'Apple Watch', 'لا تشغّل تطبيقات الويب. تنبيهات التقويم تصلها من الجوال']].map(function (r) { return card(r[0], r[1], [sp(r[2])]); })));
    return out;
  }

  /* ---------- الأمان: قفل التطبيق ---------- */
  var b64 = function (b) { return btoa(String.fromCharCode.apply(null, new Uint8Array(b))); }, unb = function (s) { return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); };
  function pinHash(pin, salt) { return crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits']).then(function (k) { return crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: salt, iterations: 200000 }, k, 256); }).then(b64); }
  var L = null, hidAt = 0;
  function bio() { var k = ls('lock', null); if (!k || !k.cred) return Promise.reject(new Error('none')); return navigator.credentials.get({ publicKey: { challenge: crypto.getRandomValues(new Uint8Array(32)), allowCredentials: [{ type: 'public-key', id: unb(k.cred), transports: ['internal'] }], userVerification: 'required', timeout: 60000 } }); }
  function unlock() { if (L) { L.remove(); L = null; } document.body.classList.remove('locked'); }
  function lock() {
    var k = ls('lock', null); if (!k || L) return; document.body.classList.add('locked');
    var i = el('input', { type: 'password', inputmode: 'numeric', autocomplete: 'off', dir: 'ltr', 'aria-label': 'الرمز', placeholder: 'الرمز' }), m = el('p', { class: 'hint', 'aria-live': 'polite' });
    var go = function () { var kk = ls('lock', k); if (kk.wait > Date.now()) { m.textContent = 'محاولات كثيرة. انتظر ' + Math.ceil((kk.wait - Date.now()) / 1000) + ' ثانية.'; return; } pinHash(i.value, unb(kk.salt)).then(function (h) { if (h === kk.hash) { kk.bad = 0; put('lock', kk); unlock(); } else { kk.bad = (kk.bad || 0) + 1; if (kk.bad >= 5) { kk.wait = Date.now() + 30000 * (kk.bad - 4); } put('lock', kk); i.value = ''; m.textContent = 'الرمز غير صحيح'; } }); };
    i.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); go(); } });
    var bb = k.cred ? btn('افتح بالوجه أو البصمة', function () { bio().then(unlock, function () { m.textContent = 'لم يتم التحقق. استخدم الرمز.'; }); }, 'big') : null;
    L = el('div', { class: 'lockscr', role: 'dialog', 'aria-label': 'التطبيق مقفل', dir: 'rtl' }, [el('span', { class: 'lic' }, [icon('perms', 26)]), el('b', { text: 'OSAI مقفل' }), i, btn('افتح', go, 'primary'), bb, m]);
    document.body.appendChild(L); setTimeout(function () { try { i.focus(); } catch (e) {} }, 50);
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) { hidAt = Date.now(); return; } var k = ls('lock', null); if (k && hidAt && Date.now() - hidAt >= (k.after || 0) * 6e4) lock(); if (applyFocus()) return; });
  function securityView() {
    var k = ls('lock', null), out = [];
    if (!k) out.push(box([h2('قفل التطبيق'), mini([{ ph: 'رمز من 4 أرقام أو أكثر', type: 'password', dir: 'ltr', mode: 'numeric', flex: '1 1 150px' }, { ph: 'أعد الرمز', type: 'password', dir: 'ltr', mode: 'numeric', flex: '1 1 100px' }], 'فعّل القفل', function (v) { if (!/^\d{4,12}$/.test(v[0])) throw new Error('الرمز من 4 إلى 12 رقمًا'); if (v[0] !== v[1]) throw new Error('الرمزان غير متطابقين'); var s = crypto.getRandomValues(new Uint8Array(16)); pinHash(v[0], s).then(function (h) { put('lock', { salt: b64(s), hash: h, after: 1 }); audit('فُعّل قفل التطبيق'); toast('فُعّل القفل'); render(); }, function () { toast('القفل غير مدعوم في هذا المتصفح'); }); }), el('p', { class: 'hint', text: 'لا يمكن استرجاع الرمز. لو نسيته تمسح بيانات الموقع من الجهاز وتدخل بحسابك من جديد.' })]));
    else {
      var af = A.sel('lka', 'يقفل بعد', [['0', 'فورًا'], ['1', 'دقيقة'], ['5', '5 دقائق'], ['30', 'نصف ساعة']], String(k.after)); af.addEventListener('change', function () { var q = ls('lock', k); q.after = +af.value; put('lock', q); });
      out.push(box([h2('القفل مفعّل', 'ok'), el('div', { class: 'row' }, [el('label', {}, [document.createTextNode('يقفل عند الخروج بعد '), af]), btn('اقفل الآن', lock)]),
        k.cred ? el('p', { class: 'hint', text: 'الفتح بالوجه أو البصمة مفعّل على هذا الجهاز.' }) : window.PublicKeyCredential ? btn('فعّل Face ID / Windows Hello', function () {
          navigator.credentials.create({ publicKey: { challenge: crypto.getRandomValues(new Uint8Array(32)), rp: { name: 'OSAI' }, user: { id: crypto.getRandomValues(new Uint8Array(16)), name: 'osai', displayName: 'OSAI' }, pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }], authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required' }, timeout: 60000 } }).then(function (c) { var q = ls('lock', k); q.cred = b64(c.rawId); put('lock', q); audit('فُعّل الفتح بالوجه أو البصمة'); toast('تم التفعيل'); render(); }, function () { toast('لم يكتمل التفعيل على هذا الجهاز'); });
        }) : null, confirmBtn('unlock', 'ألغِ القفل', 'تلغي قفل التطبيق على هذا الجهاز؟', function () { put('lock', null); audit('أُلغي قفل التطبيق'); render(); })]));
    }
    out.push(note('القفل يمنع من يمسك جهازك من فتح التطبيق، لكنه لا يشفّر البيانات المخزنة داخله. الحماية الأقوى هي قفل الجهاز نفسه وحسابك في Google مع التحقق بخطوتين.'));
    out.push(h2('بياناتك'), ul([card('cloud', 'أين تُحفظ', [sp('على جهازك'), sp('وفي حسابك على Firebase إذا سجّلت الدخول')]), card('perms', 'ما لا يُحفظ', [sp('كلمات مرور البنوك'), sp('رسائل بريدك')])]));
    var a = ls('audit', []); out.push(fold('log', 'سجل التدقيق (' + a.length + ')', [el('div', { class: 'aud' }, a.slice(-60).reverse().map(function (r) { return el('p', { dir: 'auto' }, [el('small', { text: new Intl.DateTimeFormat('ar-EG-u-nu-latn', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(r.at)) + ' · ' + r.s }), el('span', { text: ' ' + r.l })]); })), btn('صدّر السجل', function () { shareFile('osai-audit.csv', '\ufeffالوقت,المصدر,الإجراء\r\n' + a.map(function (r) { return [r.at, r.s, r.l].map(function (c) { c = String(c); if (/^[=+\-@]/.test(c)) c = "'" + c; return '"' + c.replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n'), 'text/csv'); })]));
    out.push(confirmBtn('wipe', 'امسح بيانات هذا الجهاز', 'يمسح كل ما على هذا الجهاز بما فيه الملفات. ما في حسابك السحابي يبقى. متأكد؟', function () {
      Object.keys(localStorage).filter(function (q) { return q.indexOf('osai:') === 0; }).forEach(function (q) { localStorage.removeItem(q); });
      var fin = function () { location.reload(); }; var one = function (n) { return new Promise(function (ok) { var r = indexedDB.deleteDatabase(n); r.onsuccess = r.onerror = r.onblocked = ok; }); };
      (FDB ? FDB.then(function (d) { d.close(); }).catch(function () {}) : Promise.resolve()).then(function () { return indexedDB.databases ? indexedDB.databases() : [{ name: 'osai-files' }]; }).then(function (l) { return Promise.all(l.map(function (d) { return one(d.name); })); }).then(fin, fin);
    }));
    return out;
  }

  /* ---------- مركز الأخطاء ---------- */
  function errorsView() {
    var a = ls('errs', []), out = [];
    out.push(ul([card(navigator.onLine === false ? 'alert' : 'ok', navigator.onLine === false ? 'لا يوجد اتصال' : 'متصل بالإنترنت', [sp(navigator.onLine === false ? 'تقدر تضيف، والمزامنة تكمل عند رجوع الشبكة إذا كنت مسجّل دخول' : 'المزامنة والأخبار متاحة')], [btn('أعد تحميل التطبيق', function () { location.reload(); })])]));
    if (!a.length) return out.concat([empty('لا أخطاء مسجّلة.')]);
    out.push(h2('آخر الأخطاء (' + a.length + ')'), ul(a.slice().reverse().slice(0, 30).map(function (e) { return card('errors', e.w, [sp(new Intl.DateTimeFormat('ar-EG-u-nu-latn', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(e.at))), e.n ? sp('تكرر ' + e.n + ' مرات') : null], null, [el('p', { class: 'hint', dir: 'auto', text: e.m }), e.f ? el('p', { class: 'hint ok', text: 'الحل: ' + e.f }) : null].filter(Boolean)); })));
    out.push(el('div', { class: 'row' }, [btn('انسخ التقرير', function () { copy(a.map(function (e) { return e.at + ' | ' + e.w + ' | ' + e.m; }).join('\n'), 'نُسخ التقرير'); }), confirmBtn('errs', 'امسح القائمة', 'تمسح سجل الأخطاء؟', function () { put('errs', []); render(); })]));
    return out;
  }

  /* ---------- البحث الشامل ---------- */
  function search(q) {
    var r = X.search(S.items, q), g = S.sg || 'all', out = [], lg = S.log.filter(function (e) { return O.normalize(e.label).indexOf(O.normalize(q)) !== -1; }).slice(-10).reverse(), qn = O.normalize(q).split(' ');
    var fl = (FL || []).filter(function (f) { var h = O.normalize(f.name + ' ' + f.text); return qn.every(function (k) { return h.indexOf(k) !== -1; }); });
    var tabs = r.map(function (x) { return KTAB[x.item.kind]; }).filter(function (t, i, a) { return a.indexOf(t) === i; });
    var opts = [['all', 'الكل']].concat(tabs.map(function (t) { return [t, A.TITLES[t]]; }), fl.length ? [['files', 'الملفات']] : [], lg.length ? [['log', 'السجل']] : []);
    if (!opts.some(function (o) { return o[0] === g; })) g = S.sg = 'all';
    if (opts.length > 2) out.push(chips(opts, g, function (k) { S.sg = k; }, 'مصدر النتائج'));
    var it = r.filter(function (x) { return g === 'all' || KTAB[x.item.kind] === g; }).slice(0, 80);
    if (it.length && g !== 'files' && g !== 'log') out.push(h2('النتائج (' + it.length + ')'), ul(it.map(function (x) {
      var li = X.KINDS2.indexOf(x.item.kind) !== -1 || x.item.kind === 'home' || x.item.kind === 'need' || x.item.kind === 'cand' ? card(KTAB[x.item.kind], x.item.title, [sp(A.KIND[x.item.kind])]) : A.row(x.item), mn = li.querySelector('.main');
      if (mn && x.snip) mn.appendChild(el('p', { class: 'hint', dir: 'auto', text: x.snip }));
      li.appendChild(btn('المصدر: ' + A.TITLES[KTAB[x.item.kind]], function () { var k = x.item; A.go(KTAB[k.kind]); if (k.kind === 'project') S.proj = k.id; if (k.kind === 'need') S.need = k.id; if (k.kind === 'cand') S.need = k.parent; if (k.kind === 'event') { S.cal.view = 'month'; S.cal.sel = k.date; } render(); }, 'small src'));
      return li;
    })));
    if (fl.length && (g === 'all' || g === 'files')) { fq = q; out.push(h2('الملفات (' + fl.length + ')'), ul(fl.slice(0, 20).map(fileLi))); fq = ''; }
    if (lg.length && (g === 'all' || g === 'log')) out.push(h2('السجل'), ul(lg.map(function (e) { return card('log', e.label, [sp(fmtDay(O.ymd(new Date(e.at))))]); })));
    if (!out.length || (!it.length && !fl.length && !lg.length)) out.push(empty('لا توجد نتائج'));
    return out;
  }

  /* ---------- إضافات على العناصر الموجودة ---------- */
  function actions(x, a) {
    if (x.deleted) return;
    if ((x.kind === 'event' || x.kind === 'task') && x.date && x.status !== 'done') a.appendChild(btn('نبّهني عبر التقويم', function () { calExport([x], 'osai-' + x.date + '.ics'); }));
    if (['task', 'event', 'project', 'goal', 'bill'].indexOf(x.kind) !== -1) a.appendChild(attach(x));
    if (x.kind === 'inbox') {
      if (x.raw && x.raw !== x.title) a.appendChild(el('p', { class: 'hint', dir: 'auto', text: 'كما قلتها: ' + x.raw }));
      var to = A.sel('to' + x.id, 'انقله إلى', [['', 'انقله إلى…'], ['home', 'المنزل'], ['money', 'مهمة مالية'], ['need', 'المشتريات'], ['follow', 'المتابعة'], ['learn', 'التعلم'], ['mem', 'الذاكرة'], ['wird', 'عبادة يومية']], '');
      to.addEventListener('change', function () { var k = to.value; if (!k) return; try { var f = k === 'home' || k === 'money' ? { kind: 'task', domain: k } : { kind: k }, it = O.makeItem(Object.assign({}, x, f, k === 'mem' ? { approved: true, verified: today(), source: 'من الوارد' } : {}), x.id, x.created); it.updated = now(); A.commit('نُقل إلى ' + to.options[to.selectedIndex].text + ': ' + x.title, [{ id: x.id, before: x, after: it }]); } catch (e) { toast(e.message); } });
      a.appendChild(to);
    }
  }
  function attach(x) { var n = (FL || []).filter(function (f) { return f.item === x.id; }); return el('span', { class: 'att' }, [picker(x.id, n.length ? 'أرفق ملفًا آخر' : 'أرفق ملفًا أو صورة')].concat(n.map(function (f) { return btn('📎 ' + f.name.slice(0, 24), function () { openFile(f); }); }))); }
  function quick(f, raw) {
    if (f.kind !== 'hifz' || !f.reviewed) return false;
    var ex = kindOf('hifz').filter(function (h) { return h.surah === f.surah && (!f.to || (h.from <= +f.from && h.to >= +f.to)); })[0]; if (!ex) return false;
    set(ex, X.hifzReview(ex, Math.max(2, ex.level), today()), 'سُجّلت مراجعة ' + X.SURAHS[f.surah - 1].name); return true;
  }
  function home(out) {
    var f = applyFocus(); if (f) return [focusCard(f)].concat(f.k === 'sleep' ? [] : out);
    var k = autoDue(); if (!k) return out;
    return [el('div', { class: 'card bcard' }, [el('div', { class: 'calnav' }, [el('b', { style: 'text-align:start', text: { morning: 'تقرير الصباح', evening: 'تقرير المساء', week: 'مراجعة الأسبوع', month: 'مراجعة الشهر' }[k] }), btn('تم', function () { var s = ls('autoseen', {}); s[k] = today(); put('autoseen', s); audit('عُرض ' + k, 'أتمتة'); render(); })]), briefBox(k)])].concat(out);
  }
  function ctx(tab, t) { return tab === 'learn' ? { kind: 'learn', title: t } : tab === 'follow' ? { kind: 'follow', title: t } : tab === 'memory' ? { kind: 'mem', title: t } : tab === 'worship' ? { kind: 'wird', title: t } : tab === 'insp' ? { kind: 'insp', title: t } : null; }
  var HINT = { learn: 'اكتب اسم دورة أو كتاب…', follow: 'اكتب ما تنتظره…', memory: 'اكتب معلومة أتذكرها…', worship: 'حفظت سورة… أو اكتب عبادة', insp: 'اكتب آية أو دعاء أو اقتباسًا…' };
  function prefs() { var l = A.sel('vlang', 'لغة الإملاء', [['ar-SA', 'العربية'], ['en-US', 'English']], A.lsGet('osai:vlang') || 'ar-SA'); l.addEventListener('change', function () { A.lsSet('osai:vlang', l.value); }); return l; }

  applyFocus(); lock();
  return { views: { worship: worshipView, learn: learnView, follow: followView, memory: memoryView, routine: routineView, reports: reportsView, focus: focusView, files: filesView, ai: aiView, perms: permsView, links: linksView, security: securityView, errors: errorsView },
    times: times, city: function () { return where().name; }, handoff: handoff,
    search: search, actions: actions, attach: attach, quick: quick, home: home, ctx: ctx, HINT: HINT, audit: audit, logErr: logErr, allowed: allowed, calTools: calTools, prefs: prefs, shareFile: shareFile, quiet: function () { return !!ls('focus', null); },
    counts: function () { var T = today(); return { worship: X.hifzStats(S.items, T).due.length, learn: kindOf('learn').filter(function (x) { return x.status !== 'done'; }).length, follow: X.followups(S.items, T).filter(function (f) { return f.late || f.item.kind === 'follow'; }).length, files: (FL || []).length }; } };
};
