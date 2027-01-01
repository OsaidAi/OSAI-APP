/* OSAI shell: هيكل النظام. الرئيسية، المساعد، الوارد، المساحات، الذكاء، النشاط، التحكم، ومركز الأوامر.
   لا يخزن بيانات المستخدم بنفسه: كل تعديل يمر عبر commit/change في app.js. */
window.OSAI_SHELL = function (A) {
  'use strict';
  var S = A.S, O = A.O, X = window.OSAI2, B = window.OSAI_BRAIN, SEC = A.SEC, el = A.el, btn = A.btn, empty = A.empty, icon = A.icon, toast = A.toast, today = A.today, now = A.now, fmtDay = A.fmtDay, go = A.go, $ = A.$;
  var render = function () { A.render(true); };
  var ls = function (k, d) { try { var v = JSON.parse(A.lsGet('osai:' + k)); return v == null ? d : v; } catch (e) { return d; } }, put = function (k, v) { return A.lsSet('osai:' + k, JSON.stringify(v)); };
  var live = function () { return O.live(S.items); };
  var wide = function () { return innerWidth >= 1240; };
  var sp = function (t, c) { return t ? el('span', { class: c || '', dir: 'auto', text: t }) : null; };
  var h2 = function (t, more, fn) { return el('div', { class: 'sech' }, [el('h2', { text: t }), more ? el('button', { type: 'button', class: 'more', text: more, onclick: fn }) : null]); };
  var N = B.count;

  /* ---------- خريطة النظام: مصدر واحد للتنقل كله ---------- */
  var NAV = [['today', 'الرئيسية'], ['assistant', 'المساعد'], ['inbox', 'الوارد'], ['ws', 'المساحات'], ['intel', 'الذكاء'], ['activity', 'النشاط'], ['control', 'التحكم']];
  Object.assign(A.TITLES, { today: 'الرئيسية', assistant: 'المساعد', ws: 'المساحات', intel: 'الذكاء', activity: 'النشاط', control: 'التحكم', approve: 'الموافقات', insights: 'استنتاجات', graph: 'الترابط', insp: 'إلهام اليوم', more: 'كل الأقسام', log: 'سجل الإجراءات' });
  Object.assign(A.KIND, { insp: 'إلهام' });
  Object.assign(A.ICONS, {
    assistant: '<path d="M12 3l1.9 5.1L19 10l-5.100 1.900L12 17l-1.900-5.100L5 10l5.100-1.900z"/><path d="M19 15.500l.8 2.200 2.200.8-2.200.8-.8 2.200-.8-2.200-2.200-.8 2.200-.8z"/>'.replace(/(\.\d)00/g, '$1'),
    ws: '<rect x="3.500" y="3.500" width="7" height="7" rx="2"/><rect x="13.500" y="3.500" width="7" height="7" rx="2"/><rect x="3.500" y="13.500" width="7" height="7" rx="2"/><rect x="13.500" y="13.500" width="7" height="7" rx="2"/>'.replace(/(\.\d)00/g, '$1'),
    intel: '<circle cx="12" cy="5" r="2.200"/><circle cx="5" cy="17" r="2.200"/><circle cx="19" cy="17" r="2.200"/><circle cx="12" cy="13" r="2.200"/><path d="M12 7.200v3.600M10.200 14.200L7 16M13.800 14.200L17 16"/>'.replace(/(\.\d)00/g, '$1'),
    activity: '<path d="M3 12h4l3-8 4 16 3-8h4"/>', control: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.200"/><circle cx="9" cy="17" r="2.200"/>'.replace(/(\.\d)00/g, '$1'),
    approve: '<path d="M12 3l7 3v6c0 4.500-3 7.500-7 9-4-1.500-7-4.500-7-9V6z"/><path d="M9 12l2.200 2.200L15.500 10"/>'.replace(/(\.\d)00/g, '$1'), insights: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 10.900c.6.500 1 1.200 1 2.100h5c0-.9.4-1.600 1-2.100A6 6 0 0 0 12 3z"/>'.replace(/(\.\d)00/g, '$1'),
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>', plus: '<path d="M12 5v14M5 12h14"/>', insp: '<path d="M12 20s-7-4.500-7-10a4 4 0 0 1 7-2.600A4 4 0 0 1 19 10c0 5.500-7 10-7 10z"/>'.replace(/(\.\d)00/g, '$1'),
    person: A.ICONS.user, send: '<path d="M12 19V5M5 12l7-7 7 7"/>', wsheart: A.ICONS.health
  });
  A.ICONS.graph = A.ICONS.intel;
  var SPACES = [
    { k: 'work', n: 'العمل والمسار', ic: 'jobs', d: 'وظائف وبريد ومتابعة', mods: ['jobs', 'mail', 'follow'], dom: ['work'] },
    { k: 'personal', n: 'حياتي', ic: 'user', d: 'مهام ومواعيد وأهداف', mods: ['task', 'event', 'goals', 'routine', 'insp'], dom: ['growth', 'other'] },
    { k: 'health', n: 'الصحة', ic: 'health', d: 'وزن ونوم وتمرين', mods: ['health'], dom: ['health'] },
    { k: 'money', n: 'المال', ic: 'money', d: 'مصروف والتزامات ومشتريات', mods: ['money', 'buy'], dom: ['money'] },
    { k: 'biz', n: 'المشاريع والأعمال', ic: 'projects', d: 'مشاريعك وملفاتها', mods: ['projects', 'files'], dom: ['projects'] },
    { k: 'know', n: 'المعرفة والعبادات', ic: 'worship', d: 'قرآن وتعلم وأخبار', mods: ['worship', 'learn', 'news', 'files'], dom: ['learning', 'religion'] },
    { k: 'home', n: 'المنزل', ic: 'home', d: 'صيانة واحتياجات', mods: ['home', 'buy'], dom: ['home'] }
  ];
  var GROUPS = { inbox: ['inbox', 'follow', 'approve'], intel: ['intel', 'insights', 'graph', 'memory', 'ai', 'routine', 'reports'], activity: ['activity', 'approve', 'log', 'errors', 'trash'], control: ['control', 'settings', 'links', 'perms', 'security', 'focus'] };
  var space = function (k) { return SPACES.filter(function (s) { return s.k === k; })[0]; };
  function spaceOf(tab) { var cur = space(S.ws); return cur && cur.mods.indexOf(tab) !== -1 ? cur : SPACES.filter(function (s) { return s.mods[0] === tab; })[0] || SPACES.filter(function (s) { return s.mods.indexOf(tab) !== -1; })[0] || null; }
  function navOf(tab) {
    if (tab === 'more' || NAV.some(function (n) { return n[0] === tab; })) return tab;
    if (tab === 'follow' || tab === 'approve') return tab === 'approve' ? 'activity' : S.ws === 'work' ? 'ws' : 'inbox';
    var g = Object.keys(GROUPS).filter(function (k) { return GROUPS[k].indexOf(tab) !== -1; })[0]; return g && !(tab === 'routine' && S.ws === 'personal') ? g : 'ws';
  }
  function goMod(tab, ws) { S.ws = ws || null; go(tab); }

  /* قائمة كل الأقسام: للقائمة الجانبية على الجوال وصفحة «كل الأقسام» */
  var DRAWER = [['', NAV.map(function (n) { return n.slice(); })]].concat(SPACES.map(function (s) { return [s.n, s.mods.map(function (m) { return [m, A.TITLES[m]]; }), s.k]; }))
    .concat([['الذكاء', ['insights', 'graph', 'memory', 'ai', 'routine', 'reports'].map(function (m) { return [m, A.TITLES[m]]; })], ['النظام', ['approve', 'log', 'trash', 'errors', 'settings', 'links', 'perms', 'security', 'focus'].map(function (m) { return [m, A.TITLES[m]]; })]]);
  DRAWER.forEach(function (g, i) { var seen = {}; DRAWER.slice(0, i).forEach(function (p) { p[1].forEach(function (r) { seen[r[0]] = 1; }); }); g[1] = g[1].filter(function (r) { return !seen[r[0]]; }); });
  DRAWER = DRAWER.filter(function (g) { return g[1].length; });

  /* شريط الأقسام المجاورة: يظهر فوق أي قسم فتنتقل بين أخواته بضغطة */
  function strip(tab) {
    if (tab === 'inbox' || (tab === 'ws' && !S.ws)) return null;
    var sp0 = navOf(tab) === 'ws' ? (tab === 'ws' ? space(S.ws) : spaceOf(tab)) : null, list = sp0 ? sp0.mods : GROUPS[navOf(tab)];
    if (tab === 'follow' && S.ws !== 'work') { sp0 = null; list = GROUPS.inbox; }
    if (!list || (sp0 && list.length < 2 && tab !== 'ws' && !sp0)) return null;
    var rows = sp0 ? [['ws', sp0.n]].concat(list.map(function (m) { return [m, A.TITLES[m]]; })) : list.map(function (m) { return [m, NAV.some(function (n) { return n[0] === m; }) && m !== 'inbox' ? 'نظرة عامة' : A.TITLES[m]]; });
    return el('nav', { class: 'strip', 'aria-label': 'أقسام مجاورة' }, rows.map(function (r) {
      return el('button', { type: 'button', 'aria-current': String(tab === r[0]), onclick: function () { S.ws = sp0 ? sp0.k : S.ws; go(r[0]); } }, [document.createTextNode(r[1])]);
    }));
  }

  /* ---------- فتح أي عنصر في مكانه الأصلي ---------- */
  var KTAB = { task: 'task', event: 'event', goal: 'goals', project: 'projects', expense: 'money', income: 'money', bill: 'money', budget: 'money', job: 'jobs', cv: 'jobs', health: 'health', need: 'buy', cand: 'buy', home: 'home', inbox: 'inbox', hifz: 'worship', plan: 'worship', wird: 'worship', learn: 'learn', mem: 'memory', follow: 'follow', routine: 'routine', insp: 'insp' };
  function openItem(x) {
    if (!x) return;
    if (x.kind === 'job') { A.openJob(x); return; }
    if (x.kind === 'event' && x.date) { S.cal.view = 'month'; S.cal.sel = x.date; }
    if (x.kind === 'task') { S.tf = x.status === 'done' ? 'done' : 'all'; S.td = ''; }
    go(KTAB[x.kind] || 'inbox');
    if (x.kind === 'project') S.proj = x.id; if (x.kind === 'need') S.need = x.id; if (x.kind === 'cand') S.need = x.parent;
    S.open = x.id; render();
    var n = document.querySelector('#view [aria-expanded="true"]'); if (n && n.scrollIntoView) n.scrollIntoView({ block: 'center' });
  }
  function itemBtn(x, sub, warn) {
    var late = (x.kind === 'task' || x.kind === 'bill') && x.date && x.date < today() && x.status !== 'done';
    return el('button', { type: 'button', class: 'line', onclick: function () { openItem(x); } }, [el('span', { class: 'lic k-' + x.kind }, [icon(KTAB[x.kind] || 'inbox', 18)]), el('span', { class: 'ltx' }, [el('b', { dir: 'auto', text: x.title }), el('small', { class: warn || late ? 'warn' : '', dir: 'auto', text: sub || [A.KIND[x.kind], x.amount ? A.fmtMoney(x.amount) : '', x.date ? fmtDay(x.date) + (x.time ? ' ' + x.time : '') : ''].filter(Boolean).join(' · ') })]), icon('chev', 16)]);
  }

  /* ---------- الموافقات: مكان واحد لكل ما ينتظر قرارك ---------- */
  var VERB = { complete: 'إكمال', delete: 'حذف', reschedule: 'تغيير موعد' };
  function queue() { return ls('appr', []).filter(function (a) { var x = S.items[a.id]; return x && !x.deleted && !(a.op === 'complete' && x.status === 'done'); }); }
  function approvals() { return queue().length + live().filter(function (x) { return x.kind === 'mem' && !x.approved; }).length + (S.prop || []).length; }
  function exec(a, from) {
    var x = S.items[a.id]; if (!x) { toast('العنصر لم يعد موجودًا'); return false; }
    var patch = a.op === 'complete' ? { status: 'done' } : a.op === 'delete' ? { deleted: true } : { date: a.patch.date, time: a.patch.time || x.time || null };
    S.src = from || 'وافقت عليه'; try { A.change(x, patch, (a.op === 'complete' ? 'اكتملت: ' : a.op === 'delete' ? 'حُذف: ' : 'نُقل إلى ' + fmtDay(patch.date) + ': ') + x.title); } finally { S.src = null; }
    return true;
  }
  function settle(a, yes) { put('appr', ls('appr', []).filter(function (q) { return q.q !== a.q; })); chatMark(a.q, yes ? 'ok' : 'no'); if (yes) exec(a, 'المساعد، بموافقتك'); else { SEC.audit('رفضت ' + VERB[a.op] + ': ' + ((S.items[a.id] || {}).title || ''), 'الموافقات'); render(); } }
  function opText(a) { var x = S.items[a.id] || {}; return VERB[a.op] + ': ' + (x.title || '') + (a.op === 'reschedule' ? '، من ' + (x.date ? fmtDay(x.date) : 'بلا تاريخ') + ' إلى ' + fmtDay(a.patch.date) + (a.patch.time ? ' ' + a.patch.time : '') : ''); }
  function approveView() {
    var q = queue(), mem = live().filter(function (x) { return x.kind === 'mem' && !x.approved; }), pr = S.prop || [], out = [];
    if (q.length) out.push(h2('إجراءات جهّزها المساعد'), el('div', { class: 'stack' }, q.map(function (a) { return el('div', { class: 'appr' }, [el('span', { class: 'lic' }, [icon(a.op === 'delete' ? 'trash' : a.op === 'complete' ? 'task' : 'event', 18)]), el('span', { class: 'ltx' }, [el('b', { dir: 'auto', text: opText(a) }), el('small', { text: 'طلبتها ' + fmtDay(O.ymd(new Date(a.at))) })]), el('span', { class: 'yn' }, [btn('أوافق', function () { settle(a, true); }, 'small primary'), btn('لا', function () { settle(a, false); })])]); })));
    if (mem.length) out.push(h2('معلومات تنتظر الحفظ في الذاكرة'), el('div', { class: 'stack' }, mem.map(function (x) { return el('div', { class: 'appr' }, [el('span', { class: 'lic' }, [icon('memory', 18)]), el('span', { class: 'ltx' }, [el('b', { dir: 'auto', text: x.title }), el('small', { text: 'المصدر: ' + x.source })]), el('span', { class: 'yn' }, [btn('أوافق', function () { A.change(x, { approved: true, verified: today() }, 'اعتُمدت معلومة'); }, 'small primary'), btn('لا', function () { A.change(x, { deleted: true }, 'رُفضت معلومة'); })])]); })));
    if (pr.length) out.push(h2('اقتراحات من مساعد خارجي'), el('div', { class: 'stack' }, [el('button', { type: 'button', class: 'line', onclick: function () { go('ai'); } }, [el('span', { class: 'lic' }, [icon('ai', 18)]), el('span', { class: 'ltx' }, [el('b', { text: N(pr.length, 'اقتراح واحد', 'اقتراحان', 'اقتراحات') + ' بانتظار مراجعتك' })]), icon('chev', 16)])]));
    if (!out.length) out.push(empty('لا شيء ينتظر موافقتك.'));
    out.push(el('p', { class: 'hint', text: 'الحذف والإكمال والتأجيل من المساعد لا تُنفّذ إلا بعد موافقتك. وكل ما توافق عليه تقدر تتراجع عنه من السجل.' }));
    return out;
  }

  /* ---------- المساعد ---------- */
  var chat = ls('chat', []);
  function saveChat() { chat = chat.slice(-120); put('chat', chat); }
  function chatMark(q, v) { chat.forEach(function (m) { (m.ops || []).forEach(function (o) { if (o.q === q) o.st = v; }); }); saveChat(); }
  function say(m) { m.at = now(); chat.push(m); saveChat(); }
  function state() { return { items: S.items, today: today(), time: new Date().toTimeString().slice(0, 5), money: A.fmtMoney, day: fmtDay, prayers: SEC.times, city: SEC.city(), approvals: approvals() }; }
  function ask(text, stay) {
    text = String(text || '').trim(); if (!text) return;
    if (!S.ready) { toast('لم يكتمل التحميل بعد'); return; }
    say({ r: 'u', t: text });
    var r = null, known = !B.isQuery(text) && A.understand(text);
    if (known) {
      var made = A.addText(text, known);
      r = made ? { text: 'سجّلتها في ' + A.TITLES[KTAB[made.kind] || 'inbox'] + (made.kind === 'mem' ? '، وتنتظر موافقتك.' : '.'), ids: made.id ? [made.id] : [], tab: made.kind === 'mem' ? 'approve' : null } : { text: S.err || 'ما قدرت أسجّلها.' };
    } else {
      r = B.answer(text, state());
      if (!B.isQuery(text) && (r.unknown || r.ask)) { r = { text: 'ما فهمت وش أسوي بها. أحفظها لك؟', save: text, ask: true }; }
    }
    if (r.ops) r.ops = r.ops.map(function (o) { var q = A.newId(); return { q: q, op: o.op, id: o.id, patch: o.patch, at: now() }; });
    if (r.ops && r.ops.length === 1) put('appr', queue().filter(function (a) { return !(a.id === r.ops[0].id && a.op === r.ops[0].op); }).concat(r.ops).slice(-40));
    say({ r: 'a', t: r.text, ids: r.ids, ops: r.ops, src: r.src, tab: r.tab, graph: r.graph, q: r.q, save: r.save, ask: r.ask ? text : null });
    if (r.go) { go(r.go); return; }
    if (!stay && !wide() && S.tab !== 'assistant') { go('assistant'); return; }
    render();
  }
  var STARTERS = ['لخّص يومي', 'وش الأهم الحين؟', 'وش يحتاج انتباهي؟', 'كم صرفت هذا الشهر؟'];
  function starters(list) { return el('div', { class: 'starters' }, (list || STARTERS).map(function (t) { return el('button', { type: 'button', onclick: function () { ask(t); } }, [document.createTextNode(t)]); })); }
  function msg(m, last) {
    if (m.r === 'u') return el('div', { class: 'msg me', dir: 'auto', text: m.t });
    var kids = [el('p', { dir: 'rtl', text: m.t })];
    var its = (m.ids || []).map(function (i) { return S.items[i]; }).filter(function (x) { return x && !x.deleted; });
    if (its.length) kids.push(el('div', { class: 'stack' }, its.slice(0, last ? 6 : 3).map(function (x) { return itemBtn(x); })));
    (m.ops || []).forEach(function (o) {
      if (!S.items[o.id]) return;
      kids.push(el('div', { class: 'appr' }, [el('span', { class: 'ltx' }, [el('b', { dir: 'auto', text: opText(o) })]), o.st ? el('small', { class: o.st === 'ok' ? 'ok' : '', text: o.st === 'ok' ? 'تم' : 'أُلغي' }) : el('span', { class: 'yn' }, [btn('أوافق', function () { settle(o, true); }, 'small primary'), btn('لا', function () { settle(o, false); })])]));
    });
    if (m.save && !m.saved) kids.push(el('div', { class: 'starters' }, [['task', 'مهمة'], ['inbox', 'ملاحظة في الوارد'], ['follow', 'متابعة'], ['mem', 'ذاكرة']].map(function (k) { return el('button', { type: 'button', onclick: function () { try { m.saved = 1; saveChat(); A.commit('أُضيف إلى ' + A.KIND[k[0]] + ': ' + m.save, A.additions([{ kind: k[0], title: m.save }])); } catch (e) { toast(e.message); } } }, [document.createTextNode(k[1])]); })));
    var foot = [m.src ? el('small', { text: 'المصدر: ' + m.src }) : null, m.graph && S.items[m.graph] ? btn('شوف الترابط', function () { S.gid = m.graph; go('graph'); }) : null, m.tab ? btn('افتح ' + A.TITLES[m.tab], function () { go(m.tab); }) : null, m.q ? btn('كل النتائج', function () { fullSearch(m.q); }) : null].filter(Boolean);
    if (foot.length) kids.push(el('div', { class: 'mfoot' }, foot));
    if (m.ask && last) kids.push(el('div', { class: 'ext' }, [el('small', { text: 'أو اسأل مساعدًا خارجيًا. أنسخ له سؤالك مع سياقك بدون المال:' }), el('div', { class: 'starters' }, SEC.handoff(m.ask, B.job(m.ask)))]));
    return el('div', { class: 'msg ai' }, kids);
  }
  function chatNodes() {
    if (!chat.length) return [el('div', { class: 'chatzero' }, [orb(64), el('b', { text: 'وش أقدر أسوي لك؟' }), el('p', { text: 'اسأل عن أي شي في بياناتك، أو قل لي وش أسجّل.' }), starters()])];
    return chat.slice(-40).map(function (m, i, a) { return msg(m, i === a.length - 1); });
  }
  function assistantView() {
    return [el('div', { class: 'chat', id: 'chat', 'aria-live': 'polite' }, chatNodes()), chat.length ? starters(STARTERS) : null,
      el('p', { class: 'hint chatnote' }, [document.createTextNode('يجاوب من بياناتك على هذا الجهاز بدون إنترنت. '), chat.length ? btn('امسح المحادثة', function () { chat = []; saveChat(); render(); }, 'link') : null])].filter(Boolean);
  }
  /* لوحة المساعد الثابتة على الشاشات الواسعة */
  function panel() {
    var on = wide() && S.tab !== 'assistant'; $('panel').hidden = !on; document.body.classList.toggle('haspanel', on); if (!on) return;
    var bx = $('pchat'); bx.replaceChildren.apply(bx, chatNodes()); bx.scrollTop = bx.scrollHeight;
  }
  function orb(size) { var t = document.createElement('template'); t.innerHTML = '<svg class="osorb" viewBox="0 0 64 64" width="' + size + '" height="' + size + '" aria-hidden="true"><defs><linearGradient id="og" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b9a6ff"/><stop offset=".5" stop-color="#7d5cf2"/><stop offset="1" stop-color="#33208c"/></linearGradient></defs><circle cx="32" cy="32" r="30" fill="url(#og)"/><circle cx="32" cy="32" r="15" fill="none" stroke="#fff" stroke-width="4.5"/><path d="M32 23l8.500 17h-17z" fill="#fff"/></svg>'.replace(/(\.\d)00/g, '$1'); return t.content.firstChild; }

  /* ---------- الاستمرارية: أين توقفت ---------- */
  function touch() {
    var id = S.tab === 'projects' ? S.proj : S.tab === 'buy' ? S.need : S.tab === 'graph' ? S.gid : null, x = id && S.items[id]; if (!x || x.deleted) return;
    var r = ls('recent', []); if (r[0] && r[0].id === id) return; put('recent', [{ id: id, at: now() }].concat(r.filter(function (q) { return q.id !== id; })).slice(0, 12));
  }
  function resume() {
    var seen = {}, out = [];
    ls('recent', []).forEach(function (r) { var x = S.items[r.id]; if (x && !x.deleted && x.status !== 'done') { seen[x.id] = 1; out.push({ x: x, at: r.at }); } });
    live().forEach(function (x) { if (!seen[x.id] && ((x.kind === 'task' && x.status === 'doing') || (x.kind === 'project' && x.status !== 'done' && x.next) || (x.kind === 'learn' && x.status !== 'done' && x.current))) out.push({ x: x, at: x.updated }); });
    return out.sort(function (a, b) { return a.at < b.at ? 1 : -1; }).slice(0, 3).map(function (r) {
      var x = r.x, s = x.kind === 'project' ? O.projectSummary(S.items, x.id, today()) : null;
      return itemBtn(x, s ? (s.next ? 'التالي: ' + s.next : N(s.open, 'مهمة مفتوحة', 'مهمتان مفتوحتان', 'مهام مفتوحة')) : x.kind === 'learn' ? 'وصلت ' + x.current + (x.total ? ' من ' + x.total : '') : x.kind === 'need' ? 'مقارنة مفتوحة' : 'بدأتها ولم تكتمل');
    });
  }

  /* ---------- الرئيسية ---------- */
  function stat(ic, n, label, tab, cls) { return el('button', { type: 'button', class: 'kpi c-' + (cls || tab), 'aria-label': label + ': ' + n, onclick: function () { go(tab); } }, [el('span', { class: 'kic' }, [icon(ic, 20)]), el('b', { text: String(n) }), el('span', { text: label })]); }
  function weekDone() { var T = today(), o = []; for (var i = 6; i >= 0; i--) { var d = O.addDays(T, -i); o.push({ d: d, n: live().filter(function (x) { return x.kind === 'task' && x.status === 'done' && O.ymd(new Date(x.updated)) === d; }).length }); } return o; }
  function weekChart() {
    var w = weekDone(), max = Math.max.apply(null, w.map(function (q) { return q.n; }).concat([1])), W = 300, H = 96, px = function (i) { return W - 16 - i * (W - 32) / 6; }, py = function (n) { return H - 24 - n * (H - 42) / max; }, pts = w.map(function (q, i) { return px(i) + ',' + py(q.n); }).join(' ');
    var t = document.createElement('template');
    t.innerHTML = '<svg class="wchart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="المهام المكتملة آخر 7 أيام: ' + w.map(function (q) { return q.n; }).join('، ') + '"><path d="M' + px(0) + ',' + (H - 24) + ' L' + pts.split(' ').join(' L') + ' L' + px(6) + ',' + (H - 24) + ' Z" class="ar"/><polyline points="' + pts + '" class="ln"/>' + w.map(function (q, i) { return '<circle cx="' + px(i) + '" cy="' + py(q.n) + '" r="3.5"/>' + (q.n ? '<text x="' + px(i) + '" y="' + (py(q.n) - 8) + '">' + q.n + '</text>' : '') + '<text class="ax" x="' + px(i) + '" y="' + (H - 6) + '">' + ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'][new Date(q.d + 'T12:00:00').getDay()] + '</text>'; }).join('') + '</svg>';
    return t.content.firstChild;
  }
  var card = function (cls, kids) { return el('section', { class: 'wcardx ' + cls }, kids.filter(Boolean)); };
  var W = {
    kpis: function (d) {
      var ev = d.today.concat(d.upcoming).filter(function (x) { return x.kind === 'event'; }).length, tk = live().filter(function (x) { return x.kind === 'task' && x.status !== 'done'; }).length;
      return el('div', { class: 'kpis' }, [stat('event', ev, 'مواعيد قادمة', 'event'), stat('task', tk, 'مهام مفتوحة', 'task'), stat('inbox', d.inbox, 'في الوارد', 'inbox'), stat('approve', approvals(), 'تنتظر موافقتك', 'approve')]);
    },
    day: function (d) {
      var T = today(), hm = new Date().toTimeString().slice(0, 5), timed = d.today.filter(function (x) { return x.time; }), loose = d.today.filter(function (x) { return !x.time; }), nx = timed.filter(function (x) { return x.time >= hm; })[0];
      var rt = live().filter(function (x) { return x.kind === 'routine' && !x.paused && X.dueOn(x, T) && !(x.ticks && x.ticks.d === T && x.ticks.i.length >= x.steps.length); });
      var tick = function (x) { var b = btn('', function () { A.change(x, { status: 'done' }, 'اكتملت: ' + x.title); }, 'check'); b.setAttribute('aria-label', 'أنجزت ' + x.title); return b; };
      var li = function (x) { return el('div', { class: 'tline' + (x === nx ? ' nx' : '') + (x.time && x.time < hm ? ' past' : '') }, [el('time', { text: x.time || '' }), x.kind === 'task' ? tick(x) : el('i', { class: 'tdot' }), el('button', { type: 'button', class: 'ttx', dir: 'auto', text: x.title, onclick: function () { openItem(x); } }), x === nx ? el('small', { class: 'soon', text: 'التالي' }) : null]); };
      var kids = [h2('يومي', 'التقويم', function () { S.cal.view = 'day'; S.cal.sel = T; go('event'); })];
      if (!d.today.length && !rt.length) { kids.push(el('p', { class: 'calm', text: 'يومك فاضي. ما فيه مواعيد ولا مهام مؤرخة اليوم.' }), btn('أضف شي ليومك', function () { A.cmpOpen(true); })); }
      timed.forEach(function (x) { kids.push(li(x)); });
      if (loose.length) { if (timed.length) kids.push(el('p', { class: 'sub', text: 'بدون وقت محدد' })); loose.forEach(function (x) { kids.push(li(x)); }); }
      rt.forEach(function (x) { kids.push(el('div', { class: 'tline' }, [el('time', { text: x.at || '' }), el('i', { class: 'tdot r' }), el('button', { type: 'button', class: 'ttx', dir: 'auto', text: 'روتين: ' + x.title, onclick: function () { go('routine'); } })])); });
      return card('w-day', kids);
    },
    attention: function () { var f = X.followups(S.items, today()); if (!f.length) return null; return card('w-att', [h2('يحتاج انتباهك', f.length > 4 ? 'الكل (' + f.length + ')' : '', function () { go('follow'); }), el('div', { class: 'stack' }, f.slice(0, 4).map(function (q) { return itemBtn(q.item, q.why, q.late); }))]); },
    resume: function () { var r = resume(); return r.length ? card('w-res', [h2('كمّل من حيث وقفت'), el('div', { class: 'stack' }, r)]) : null; },
    spaces: function () { return card('w-sp', [h2('المساحات', 'الكل', function () { S.ws = null; go('ws'); }), el('div', { class: 'mods' }, SPACES.map(function (s) { var n = spaceDue(s); var b = el('button', { type: 'button', class: 'mod t-' + s.k, onclick: function () { S.ws = s.k; go('ws'); } }, [el('span', { class: 'modic' }, [icon(s.ic, 24), n ? el('b', { text: String(n) }) : null]), el('span', { class: 'modn', text: s.n })]); b.setAttribute('aria-label', s.n + (n ? ': ' + n + ' مطلوبة' : '')); return b; }))]); },
    week: function () {
      var T = today(), r = X.report(S.items, O.addDays(T, -6), T), hm = {}; live().forEach(function (x) { if (x.kind === 'health' && x.value != null && x.date >= O.addDays(T, -6)) (hm[x.metric] = hm[x.metric] || []).push(x.value); });
      var av = function (k) { var l = hm[k]; return l ? A.fmtNum(Math.round(l.reduce(function (a, b) { return a + b; }, 0) / l.length * 10) / 10) : null; };
      var rows = [['task', 'أنجزت', N(r.done.length, 'مهمة واحدة', 'مهمتين', 'مهام')], r.expense ? ['money', 'صرفت', A.fmtMoney(r.expense)] : null, av('steps') ? ['steps', 'متوسط الخطوات', av('steps')] : null, av('sleep') ? ['sleep', 'متوسط النوم', av('sleep') + ' ساعة'] : null].filter(Boolean);
      return card('w-week', [h2('أسبوعك', 'التقارير', function () { go('reports'); }), r.done.length ? weekChart() : null, el('div', { class: 'figs' }, rows.map(function (q) { return el('div', {}, [el('span', { class: 'k-' + q[0] }, [icon(q[0], 16)]), el('span', { text: q[1] }), el('b', { text: r.done.length || q[0] !== 'task' ? q[2] : 'لا شيء بعد' })]); }))]);
    },
    insights: function () { var l = B.insights(S.items, today(), A.fmtMoney).slice(0, 2); return l.length ? card('w-ins', [h2('لاحظت', 'الكل', function () { go('insights'); }), el('div', { class: 'stack' }, l.map(insLine))]) : null; },
    insp: function () { var x = X.inspire(S.items, today()); return x ? card('w-insp', [el('button', { type: 'button', class: 'quote', onclick: function () { go('insp'); } }, [el('p', { dir: 'auto', text: x.title }), x.by ? el('small', { dir: 'auto', text: x.by }) : null])]) : null; },
    apps: function () {
      var l = ls('apps', APPS), ed = S.appEd;
      return card('w-app', [h2('وصول سريع', ed ? 'تم' : 'عدّل', function () { S.appEd = !ed; render(); }), el('div', { class: 'apps' }, l.map(function (a, i) {
        var in1 = [el('span', { class: 'apl', text: (a[0].trim()[0] || '?').toUpperCase() }), el('span', { dir: 'auto', text: a[0] })];
        return ed ? el('button', { type: 'button', 'aria-label': 'احذف ' + a[0], onclick: function () { put('apps', l.filter(function (q, j) { return j !== i; })); render(); } }, in1.concat([el('i', { text: '×' })])) : el('a', { href: a[1], target: '_blank', rel: 'noopener noreferrer' }, in1);
      })), ed ? A.mini([{ ph: 'الاسم', flex: '1 1 90px' }, { ph: 'https://…', dir: 'ltr', flex: '1 1 150px' }], 'أضف', function (v) { if (!v[0].trim() || !O.validLink(v[1].trim())) throw new Error('اكتب الاسم ورابطًا يبدأ بـ https://'); put('apps', l.concat([[v[0].trim().slice(0, 20), v[1].trim()]]).slice(0, 16)); render(); }) : null]);
    },
    goals: function () { var g = live().filter(function (x) { return x.kind === 'goal' && x.status !== 'done'; }).sort(O.byWhen).slice(0, 4); return g.length ? card('w-goal', [h2('الأهداف', 'الكل', function () { go('goals'); }), el('div', { class: 'stack' }, g.map(function (x) { var p = O.goalProgress(S.items, x, today()), b = itemBtn(x, p.text); if (p.total) b.children[1].appendChild(el('progress', { max: String(p.total), value: String(p.done), 'aria-label': 'التقدم' })); return b; }))]) : null; },
    news: function () { var n = A.newsHome(); return n && n.length ? card('w-news', n) : null; },
    jobs: function () { var n = A.jobsHome(); return n && n.length ? card('w-jobs', n) : null; }
  };
  var APPS = [['Gmail', 'https://mail.google.com/'], ['Calendar', 'https://calendar.google.com/'], ['Maps', 'https://maps.google.com/'], ['WhatsApp', 'https://web.whatsapp.com/'], ['YouTube', 'https://www.youtube.com/'], ['LinkedIn', 'https://www.linkedin.com/'], ['Claude', 'https://claude.ai/'], ['ChatGPT', 'https://chatgpt.com/']];
  var HOME_W = [['kpis', 'أرقام اليوم'], ['day', 'يومي'], ['attention', 'يحتاج انتباهك'], ['resume', 'كمّل من حيث وقفت'], ['spaces', 'المساحات'], ['week', 'أسبوعك'], ['insights', 'لاحظت'], ['insp', 'إلهام اليوم'], ['apps', 'وصول سريع'], ['goals', 'الأهداف'], ['news', 'الأخبار'], ['jobs', 'الوظائف']];
  function home(cfg) {
    var d = O.dashboard(S.items, today()), h = new Date().getHours(), out = [], late = d.overdue.length, hm = new Date().toTimeString().slice(0, 5), nx = d.today.concat(d.upcoming).filter(function (x) { return x.kind === 'event' && !(x.date === today() && x.time && x.time < hm); })[0];
    var line = late ? 'عندك ' + N(late, 'مهمة متأخرة', 'مهمتان متأخرتان', 'مهام متأخرة') + '.' : d.today.length ? 'عندك ' + N(d.today.length, 'شي واحد', 'شيئان', 'أشياء') + ' اليوم.' : 'ما عليك شي مستعجل اليوم.';
    if (nx) line += ' أقرب موعد: ' + nx.title + '، ' + fmtDay(nx.date) + (nx.time ? ' ' + nx.time : '') + '.';
    out.push(el('section', { class: 'hello2' }, [el('div', {}, [el('h1', { id: 'hello', text: (h >= 4 && h < 12 ? 'صباح الخير' : 'مساء الخير') + (S.name ? ' يا ' + S.name : '') }), el('p', { dir: 'auto', text: line })]), el('div', { class: 'hq' }, ['لخّص يومي', 'وش الأهم الحين؟', 'كم صرفت هذا الشهر؟'].map(function (t) { return el('button', { type: 'button', onclick: function () { ask(t); } }, [document.createTextNode(t)]); }))]));
    var g = []; cfg.order.forEach(function (k) { if (cfg.hidden.indexOf(k) === -1 && W[k]) { var n = W[k](d); if (n) (k === 'kpis' ? out : g).push(n); } });
    out.push(el('div', { class: 'grid' }, g));
    return SEC.home(out);
  }

  /* ---------- المساحات ---------- */
  function modCount(m) {
    var a = live(), T = today(), c = SEC.counts(), k = function (f) { return a.filter(f).length; };
    return { task: k(function (x) { return x.kind === 'task' && x.status !== 'done'; }), event: k(function (x) { return x.kind === 'event' && x.date >= T && x.date <= O.addDays(T, 7); }), goals: k(function (x) { return x.kind === 'goal' && x.status !== 'done'; }), money: A.moneyDue(a).length, home: A.homeTasks(a).length + O.homeDue(S.items, T, 30).length, projects: k(function (x) { return x.kind === 'project' && x.status !== 'done'; }), buy: k(function (x) { return x.kind === 'need' && !x.bought; }), health: k(function (x) { return x.kind === 'health' && x.date === T; }), jobs: k(function (x) { return x.kind === 'job' && x.stage !== 'rejected'; }), worship: c.worship, learn: c.learn, follow: c.follow, files: c.files, inbox: A.inboxCount(), routine: k(function (x) { return x.kind === 'routine' && !x.paused; }), insp: k(function (x) { return x.kind === 'insp'; }), memory: k(function (x) { return x.kind === 'mem'; }) }[m];
  }
  var CAP = { task: 'مفتوحة', event: 'خلال 7 أيام', goals: 'نشطة', money: 'مطلوب منك', home: 'يحتاج انتباه', projects: 'نشطة', buy: 'قيد القرار', health: 'سجلات اليوم', jobs: 'قيد المتابعة', worship: 'للمراجعة', learn: 'جارية', follow: 'تنتظرك', files: 'على هذا الجهاز', routine: 'مفعّلة', insp: 'في قائمتك', news: 'آخر العناوين', mail: 'Gmail' };
  function domTasks(s) { return live().filter(function (x) { return x.kind === 'task' && x.status !== 'done' && (s.dom.indexOf(x.domain || 'other') !== -1); }).sort(O.byWhen); }
  function spaceDue(s) {
    var T = today(), n = domTasks(s).filter(function (x) { return x.date && x.date <= T; }).length;
    if (s.k === 'money') n = A.moneyDue(live()).length; if (s.k === 'home') n = modCount('home'); if (s.k === 'work') n += X.followups(S.items, T).filter(function (f) { return f.tab === 'jobs' || f.item.kind === 'follow'; }).length; if (s.k === 'know') n += modCount('worship');
    return n;
  }
  function tile(m, ws) { var n = modCount(m); return el('button', { type: 'button', class: 'tile t-' + m, onclick: function () { goMod(m, ws); } }, [el('span', { class: 'lic' }, [icon(m, 20)]), el('span', { class: 'ltx' }, [el('b', { text: A.TITLES[m] }), el('small', { text: n ? CAP[m] + ': ' + n : n === 0 ? 'لا شيء بعد' : CAP[m] || '' })]), icon('chev', 16)]); }
  function wsView() {
    var s = space(S.ws);
    if (!s) return [el('div', { class: 'spaces' }, SPACES.map(function (q) { var n = spaceDue(q); return el('button', { type: 'button', class: 'space t-' + q.k, onclick: function () { S.ws = q.k; go('ws'); } }, [el('span', { class: 'lic' }, [icon(q.ic, 24)]), el('b', { text: q.n }), el('small', { text: n ? N(n, 'شي واحد', 'شيئان', 'أشياء') + ' تحتاجك' : q.d }), n ? el('i', { class: 'badge', text: String(n) }) : null]); }))];
    var T = today(), a = live(), out = [el('div', { class: 'tiles' }, s.mods.map(function (m) { return tile(m, s.k); }))];
    if (s.k === 'money') { var sm = O.summary(S.items, T.slice(0, 7)); out.push(el('div', { class: 'stats' }, [['دخل هذا الشهر', sm.income], ['صرف هذا الشهر', sm.expense], ['الصافي', sm.net]].map(function (r) { return el('div', { class: 'stat' + (r[1] < 0 ? ' warn' : '') }, [el('b', { text: A.fmtMoney(r[1]) }), el('span', { text: r[0] })]); }))); }
    var att = X.followups(S.items, T).filter(function (f) { return s.mods.indexOf(f.tab) !== -1 && f.item.kind !== 'task'; }).slice(0, 6); if (att.length) out.push(h2('يحتاج انتباهك'), el('div', { class: 'stack' }, att.map(function (q) { return itemBtn(q.item, q.why, q.late); })));
    if (s.k === 'personal') { var e = a.filter(function (x) { return x.kind === 'event' && x.date >= T; }).sort(O.byWhen).slice(0, 4); if (e.length) out = out.concat(A.section('المواعيد القادمة', e)); }
    if (s.k === 'biz') { var p = a.filter(function (x) { return x.kind === 'project' && x.status !== 'done'; }); if (p.length) out.push(h2('المشاريع النشطة'), el('div', { class: 'stack' }, p.slice(0, 8).map(function (x) { var q = O.projectSummary(S.items, x.id, T); return itemBtn(x, q.pct + '%' + (q.next ? '، التالي: ' + q.next : '') + (q.overdue ? '، متأخر ' + q.overdue : ''), q.overdue); }))); }
    var t = domTasks(s); out = out.concat(A.section('مهام ' + s.n, t.slice(0, 20)));
    var g = a.filter(function (x) { return x.kind === 'goal' && x.status !== 'done' && s.dom.indexOf(x.domain || 'other') !== -1; }); out = out.concat(A.section('أهداف هذه المساحة', g));
    if (out.length === 1) out.push(empty('لا مهام ولا أهداف في هذه المساحة. اكتب أو تحدث لإضافة أول شي.'));
    return out;
  }

  /* ---------- الوارد: كل ما يحتاج قرارك، بلا إخفاء ولا أرشفة تلقائية ---------- */
  function inboxView() {
    var T = today(), raw = live().filter(function (x) { return x.kind === 'inbox'; }).sort(O.byWhen), fu = X.followups(S.items, T).filter(function (f) { return f.item.kind !== 'mem'; }), ap = approvals(), ev = live().filter(function (x) { return x.kind === 'event' && x.date >= T && x.date <= O.addDays(T, 2); }).sort(O.byWhen), f = S.inf || 'all', out = [];
    var opts = [['all', 'الكل', raw.length + fu.length + ap + ev.length], ['raw', 'غير مصنّف', raw.length], ['fu', 'متابعات', fu.length], ['ev', 'مواعيد قريبة', ev.length], ['ap', 'موافقات', ap]];
    out.push(el('div', { class: 'chips scroll', role: 'group', 'aria-label': 'تصفية الوارد' }, opts.map(function (o) { return el('button', { type: 'button', 'aria-pressed': String(f === o[0]), onclick: function () { S.inf = o[0]; render(); } }, [document.createTextNode(o[1]), o[2] ? el('i', { text: String(o[2]) }) : null]); })));
    var on = function (k) { return f === 'all' || f === k; };
    if (on('ap') && ap) { if (f === 'ap') out = out.concat(approveView()); else out.push(el('button', { type: 'button', class: 'line hot', onclick: function () { S.inf = 'ap'; render(); } }, [el('span', { class: 'lic' }, [icon('approve', 18)]), el('span', { class: 'ltx' }, [el('b', { text: N(ap, 'شي واحد ينتظر', 'شيئان ينتظران', 'أشياء تنتظر') + ' موافقتك' })]), icon('chev', 16)])); }
    if (on('raw')) out = out.concat(A.section('بانتظار قرارك', raw));
    if (on('raw') && !raw.length) out.push(empty('الوارد فارغ'));
    if (on('ev') && ev.length) out.push(h2('مواعيد قريبة'), el('div', { class: 'stack' }, ev.map(function (x) { return itemBtn(x); })));
    if (on('fu') && fu.length) out.push(h2('متابعات'), el('div', { class: 'stack' }, fu.slice(0, f === 'fu' ? 60 : 8).map(function (q) { return itemBtn(q.item, q.why, q.late); })));
    if (f === 'all') out.push(h2('البريد'), el('div', { class: 'stack' }, [el('button', { type: 'button', class: 'line', onclick: function () { go('mail'); } }, [el('span', { class: 'lic' }, [icon('mail', 18)]), el('span', { class: 'ltx' }, [el('b', { text: A.gmTok() ? 'افتح رسائل Gmail' : 'اربط Gmail' }), el('small', { text: 'رسائلك تظهر كاملة كما هي، بدون تصنيف ولا إخفاء' })]), icon('chev', 16)])]));
    if ((f === 'ev' && !ev.length) || (f === 'fu' && !fu.length) || (f === 'ap' && !ap)) out.push(empty('لا شيء هنا.'));
    return out;
  }

  /* ---------- الذكاء ---------- */
  function insLine(i) { return el('button', { type: 'button', class: 'line', onclick: function () { go(i.tab); } }, [el('span', { class: 'lic' + (i.warn ? ' k-expense' : '') }, [icon(i.warn ? 'alert' : 'insights', 18)]), el('span', { class: 'ltx' }, [el('b', { class: 'wrapt', dir: 'auto', text: i.t }), el('small', { text: 'المصدر: ' + i.src })]), icon('chev', 16)]); }
  function insightsView() { var l = B.insights(S.items, today(), A.fmtMoney); return [l.length ? el('div', { class: 'stack' }, l.map(insLine)) : empty('ما فيه بيانات كافية بعد. كل ما سجّلت أكثر تظهر هنا أنماطك.'), el('p', { class: 'hint', text: 'حساب مباشر من تسجيلاتك. لا يوجد تخمين، ومصدر كل سطر مكتوب تحته.' })]; }
  function intelView() {
    var l = B.insights(S.items, today(), A.fmtMoney), pm = live().filter(function (x) { return x.kind === 'mem'; }), au = ls('auto', {}), nAuto = Object.keys(au).filter(function (k) { return au[k]; }).length;
    var T = [['insights', l.length ? N(l.length, 'ملاحظة واحدة', 'ملاحظتان', 'ملاحظات') : 'تظهر مع زيادة التسجيل'], ['graph', 'وش مرتبط بوش'], ['memory', !pm.length ? 'فارغة' : pm.some(function (x) { return !x.approved; }) ? 'فيها ما ينتظر موافقتك' : N(pm.length, 'معلومة معتمدة', 'معلومتان معتمدتان', 'معلومات معتمدة')], ['ai', 'Claude وChatGPT وGemini'], ['routine', nAuto ? N(nAuto, 'تقرير تلقائي', 'تقريران تلقائيان', 'تقارير تلقائية') : 'لا أتمتة مفعّلة'], ['reports', 'أسبوع وشهر']];
    return [el('div', { class: 'tiles' }, T.map(function (t) { return el('button', { type: 'button', class: 'tile', onclick: function () { go(t[0]); } }, [el('span', { class: 'lic' }, [icon(t[0], 20)]), el('span', { class: 'ltx' }, [el('b', { text: A.TITLES[t[0]] }), el('small', { text: t[1] })]), icon('chev', 16)]); })), l.length ? h2('آخر ما لاحظته') : null, l.length ? el('div', { class: 'stack' }, l.slice(0, 4).map(insLine)) : null].filter(Boolean);
  }
  function graphView() {
    var a = live().filter(function (x) { return x.kind === 'project' || x.kind === 'goal' || x.kind === 'job' || x.kind === 'learn'; }).sort(function (p, q) { return p.updated < q.updated ? 1 : -1; });
    if (!a.length) return [empty('أضف مشروعًا أو هدفًا، وتظهر هنا كل المهام والمواعيد والمصاريف المرتبطة به.')];
    var c = S.items[S.gid] && !S.items[S.gid].deleted ? S.items[S.gid] : a.map(function (x) { return { x: x, n: B.linked(S.items, x.id).length }; }).sort(function (p, q) { return q.n - p.n; })[0].x, L = B.linked(S.items, c.id), sh = L.slice(0, 10), out = [];
    var s = el('select', { 'aria-label': 'اختر العنصر', id: 'gsel', onchange: function () { S.gid = s.value; render(); } }, (a.indexOf(c) === -1 ? [c].concat(a) : a).map(function (x) { return el('option', { value: x.id, text: A.KIND[x.kind] + ': ' + x.title }); })); s.value = c.id; out.push(s);
    var NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), mk = function (t, at, tx) { var n = document.createElementNS(NS, t); Object.keys(at).forEach(function (k) { n.setAttribute(k, at[k]); }); if (tx) n.textContent = tx; return n; }, cut = function (t, n) { return t.length > n ? t.slice(0, n - 1) + '…' : t; };
    svg.setAttribute('viewBox', '0 0 360 320'); svg.setAttribute('class', 'graph'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'العناصر المرتبطة بـ ' + c.title);
    sh.forEach(function (l, i) { var an = -Math.PI / 2 + i * 2 * Math.PI / sh.length, x = 180 + Math.cos(an) * 128, y = 152 + Math.sin(an) * 116; l.p = [x, y]; svg.appendChild(mk('line', { x1: 180, y1: 152, x2: x, y2: y })); });
    sh.forEach(function (l) { var g = mk('g', { class: 'gn k-' + l.item.kind, tabindex: '0', role: 'button', 'aria-label': l.item.title }); g.appendChild(mk('circle', { cx: l.p[0], cy: l.p[1], r: 15 })); g.appendChild(mk('text', { x: l.p[0], y: l.p[1] + 28 }, cut(l.item.title, 15))); g.addEventListener('click', function () { openItem(l.item); }); g.addEventListener('keydown', function (e) { if (e.key === 'Enter') openItem(l.item); }); svg.appendChild(g); });
    svg.appendChild(mk('circle', { cx: 180, cy: 152, r: 30, class: 'gc' })); svg.appendChild(mk('text', { x: 180, y: 156, class: 'gt' }, cut(c.title, 10)));
    out.push(el('div', { class: 'gbox' }, [svg]));
    out.push(L.length ? h2('مرتبط به (' + L.length + ')') : empty('لا شيء مرتبط به بعد.'));
    if (L.length) out.push(el('div', { class: 'stack' }, L.slice(0, 40).map(function (l) { return itemBtn(l.item, A.KIND[l.item.kind] + ' · ' + l.why); })));
    return out;
  }

  /* ---------- إلهام اليوم ---------- */
  function inspView() {
    var l = live().filter(function (x) { return x.kind === 'insp'; }).sort(function (a, b) { return a.created < b.created ? -1 : 1; }), t = X.inspire(S.items, today()), out = [];
    if (t) out.push(el('div', { class: 'quote big' }, [el('p', { dir: 'auto', text: t.title }), t.by ? el('small', { dir: 'auto', text: t.by }) : null]));
    out.push(el('div', { class: 'card' }, [A.mini([{ ph: 'آية أو دعاء أو اقتباس', area: true, flex: '1 1 100%' }, { ph: 'المصدر (اختياري)', flex: '1 1 140px' }], 'أضف للقائمة', function (v) { if (!v[0].trim()) throw new Error('اكتب النص'); return A.commit('أُضيف إلهام', A.additions([{ kind: 'insp', title: v[0], by: v[1] }])); }), el('p', { class: 'hint', text: 'يظهر واحد كل يوم في الرئيسية، ولا يتكرر حتى تنتهي القائمة.' })]));
    if (l.length) out.push(h2('قائمتك (' + l.length + ')'), el('ul', {}, l.map(function (x) { return el('li', {}, [el('div', { class: 'main', style: 'cursor:default' }, [el('span', { class: 'title', dir: 'auto', text: x.title }), el('div', { class: 'meta' }, [sp(x.by), x.pinned ? sp('مثبّت', 'ok') : null])]), el('div', { class: 'actions' }, [btn(x.pinned ? 'ألغِ التثبيت' : 'ثبّته', function () { var ch = [{ id: x.id, before: x, after: Object.assign({}, x, { pinned: !x.pinned, updated: now() }) }]; if (!x.pinned) l.forEach(function (q) { if (q.pinned) ch.push({ id: q.id, before: q, after: Object.assign({}, q, { pinned: false, updated: now() }) }); }); A.commit(x.pinned ? 'أُلغي التثبيت' : 'ثُبّت إلهام', ch); }), btn('احذف', function () { A.change(x, { deleted: true }, 'حُذف: ' + x.title.slice(0, 40)); })])]); })));
    return out;
  }

  /* ---------- النشاط والتحكم ---------- */
  function rowNav(ic, t, sub, tab, warn) { return el('button', { type: 'button', class: 'line' + (warn ? ' hot' : ''), onclick: function () { go(tab); } }, [el('span', { class: 'lic' }, [icon(ic, 18)]), el('span', { class: 'ltx' }, [el('b', { text: t }), sub ? el('small', { dir: 'auto', text: sub }) : null]), icon('chev', 16)]); }
  function activityView() {
    var er = ls('errs', []).length, ap = approvals(), del = Object.keys(S.items).filter(function (k) { return S.items[k].deleted; }).length;
    return [el('div', { class: 'stack' }, [rowNav('approve', 'الموافقات', ap ? ap + ' تنتظر قرارك' : 'لا شيء ينتظر', 'approve', ap), rowNav('errors', 'مركز الأخطاء', er ? er + ' مسجّلة' : 'لا أخطاء', 'errors', er), rowNav('trash', 'المحذوفات', del ? del + ' تقدر تستعيدها' : 'فارغة', 'trash')])].concat([h2('آخر الإجراءات', 'السجل كامل', function () { go('log'); })], A.logView(6));
  }
  function controlView() {
    var on = navigator.onLine !== false, signed = A.signed(), sy = ls('sync', null), nw = A.newsUrl();
    var st = function (ok, t, sub, tab) { return el('button', { type: 'button', class: 'line', onclick: function () { go(tab); } }, [el('i', { class: 'led' + (ok ? ' on' : '') }), el('span', { class: 'ltx' }, [el('b', { text: t }), el('small', { dir: 'auto', text: sub })]), icon('chev', 16)]); };
    return [h2('حالة النظام'), el('div', { class: 'stack' }, [st(on, 'الاتصال', on ? 'متصل بالإنترنت' : 'بلا اتصال. تقدر تضيف، والمزامنة تكمل لاحقًا', 'errors'), st(signed, 'المزامنة', signed ? 'حسابك مربوط' + (sy ? '، آخر حفظ ' + new Intl.DateTimeFormat('ar-EG-u-nu-latn', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(sy)) : '') : 'بياناتك على هذا الجهاز فقط. سجّل الدخول من الإعدادات', 'settings'), st(!!A.gmTok(), 'Gmail', A.gmTok() ? 'مربوط الآن' : 'غير مربوط', 'mail'), st(!!nw, 'الأخبار', nw ? 'الوسيط مضبوط' : 'لم يُضبط الوسيط', 'news'), st(!!ls('lock', null), 'قفل التطبيق', ls('lock', null) ? 'مفعّل' : 'غير مفعّل', 'security')]),
      h2('الإدارة'), el('div', { class: 'tiles' }, [['settings', 'الحساب والمظهر والنسخ'], ['links', 'الخدمات المرتبطة'], ['perms', 'وش مسموح للتطبيق'], ['security', 'القفل وسجل التدقيق'], ['focus', 'قلّل المقاطعات']].map(function (t) { return el('button', { type: 'button', class: 'tile', onclick: function () { go(t[0]); } }, [el('span', { class: 'lic' }, [icon(t[0], 20)]), el('span', { class: 'ltx' }, [el('b', { text: A.TITLES[t[0]] }), el('small', { text: t[1] })]), icon('chev', 16)]); }))];
  }

  /* ---------- القائمة الجانبية على اللابتوب ---------- */
  function side() {
    var act = navOf(S.tab), nI = A.inboxCount(), nA = approvals();
    $('snav').replaceChildren.apply($('snav'), NAV.reduce(function (o, n) {
      var c = n[0] === 'inbox' ? nI : n[0] === 'activity' ? nA : 0;
      o.push(el('button', { type: 'button', class: 'sitem', 'aria-current': String(act === n[0]), onclick: function () { S.ws = null; S.inf = null; go(n[0]); } }, [icon(n[0], 20), el('span', { text: n[1] }), c ? el('i', { class: 'badge', text: String(c) }) : null]));
      if (n[0] === 'ws' && act === 'ws') SPACES.forEach(function (s) { var cu = S.tab === 'ws' ? S.ws === s.k : spaceOf(S.tab) === s; o.push(el('button', { type: 'button', class: 'ssub', 'aria-current': String(cu), text: s.n, onclick: function () { S.ws = s.k; go('ws'); } })); });
      return o;
    }, []));
    var cur = $('snav').querySelector('.sitem[aria-current="true"]'), si = $('sind'); si.hidden = !cur; if (cur) { si.style.height = cur.offsetHeight + 'px'; si.style.transform = 'translateY(' + cur.offsetTop + 'px)'; }
    $('sprof').replaceChildren(el('span', { class: 'dav' }, [S.name ? el('b', { text: S.name.slice(0, 1) }) : icon('user', 20)]), el('span', { class: 'ltx' }, [el('b', { dir: 'auto', text: S.name || 'حسابك' }), el('small', { text: A.signed() ? 'المزامنة مفعّلة' : 'على هذا الجهاز' })]));
  }

  /* ---------- مركز الأوامر: بحث وتنفيذ وسؤال من مكان واحد ---------- */
  var pal = $('pal'), pin = $('palin'), pl = $('pallist'), rows = [], at = 0;
  function palOpen(q) { pal.hidden = false; document.body.classList.add('palon'); pin.value = q || ''; at = 0; palDraw(); setTimeout(function () { pin.focus(); }, 0); }
  function palClose() { pal.hidden = true; document.body.classList.remove('palon'); }
  function fullSearch(q) { palClose(); go('today'); S.q = q; $('search').value = q; render(); }
  function palRows(q) {
    var r = [], P = function (g, ic, t, sub, fn) { r.push({ g: g, ic: ic, t: t, sub: sub, fn: fn }); };
    if (!q) {
      P('أوامر', 'plus', 'أضف شي', 'اكتب جملة عادية', function () { A.cmpOpen(true); }); P('أوامر', 'mic', 'تحدث', 'اضغط مرة ثانية ليحفظ', function () { A.speak(); });
      P('أوامر', 'assistant', 'لخّص يومي', 'المساعد', function () { ask('لخّص يومي'); }); P('أوامر', 'focus', 'وضع التركيز', '', function () { go('focus'); });
      ls('recent', []).slice(0, 3).forEach(function (o) { var x = S.items[o.id]; if (x && !x.deleted) P('آخر ما فتحته', KTAB[x.kind], x.title, A.KIND[x.kind], function () { openItem(x); }); });
      SPACES.forEach(function (s) { P('المساحات', s.ic, s.n, s.d, function () { S.ws = s.k; go('ws'); }); });
      return r;
    }
    var n = O.normalize(q), isQ = B.isQuery(q), f = !isQ && A.understand(q), hits = isQ ? [] : X.search(S.items, q).slice(0, 7);
    var addRow = function () { P('نفّذ', KTAB[f.kind] || 'plus', 'أضف: ' + (f.title || q), A.KIND[f.kind] + (f.date ? ' · ' + fmtDay(f.date) : '') + (f.time ? ' ' + f.time : '') + (f.amount ? ' · ' + f.amount : ''), function () { A.addText(q, f); }); }, askRow = function () { P('المساعد', 'assistant', 'اسأل: ' + q, isQ ? 'يجاوبك من بياناتك' : '', function () { ask(q); }); };
    if (isQ) askRow(); if (f) addRow();
    Object.keys(A.TITLES).forEach(function (k) { if (r.length < 9 && O.normalize(A.TITLES[k]).indexOf(n) !== -1) P('افتح', k, A.TITLES[k], 'قسم', function () { go(k); }); });
    SPACES.forEach(function (s) { if (O.normalize(s.n).indexOf(n) !== -1) P('افتح', s.ic, s.n, 'مساحة', function () { S.ws = s.k; go('ws'); }); });
    hits.forEach(function (h) { P('في بياناتك', KTAB[h.item.kind] || 'inbox', h.item.title, h.snip || A.KIND[h.item.kind] + (h.item.date ? ' · ' + fmtDay(h.item.date) : ''), function () { openItem(h.item); }); });
    if (!isQ) { if (hits.length) P('في بياناتك', 'search', 'كل النتائج عن «' + q + '»', 'مع الملفات والسجل', function () { fullSearch(q); }); if (!f) { P('نفّذ', 'task', 'أضفها مهمة', q, function () { A.commit('أُضيف إلى مهمة: ' + q, A.additions([{ kind: 'task', title: q }])); }); askRow(); } if (!hits.length) P('في بياناتك', 'search', 'ابحث في الملفات والسجل', q, function () { fullSearch(q); }); }
    return r;
  }
  function palDraw() {
    rows = palRows(pin.value.trim()); at = Math.min(at, Math.max(0, rows.length - 1)); var g = '', o = [];
    rows.forEach(function (r, i) { if (r.g !== g) { g = r.g; o.push(el('li', { class: 'pg', role: 'presentation', text: g })); } o.push(el('li', { role: 'option', id: 'po' + i, class: 'po', 'aria-selected': String(i === at), onclick: function () { palRun(i); }, onmousemove: function () { if (at !== i) { at = i; palSel(); } } }, [el('span', { class: 'lic' }, [icon(r.ic, 18)]), el('span', { class: 'ltx' }, [el('b', { dir: 'auto', text: r.t }), r.sub ? el('small', { dir: 'auto', text: r.sub }) : null])])); });
    pl.replaceChildren.apply(pl, o); pin.setAttribute('aria-activedescendant', 'po' + at);
  }
  function palSel() { Array.prototype.forEach.call(pl.querySelectorAll('.po'), function (n, i) { n.setAttribute('aria-selected', String(i === at)); if (i === at && n.scrollIntoView) n.scrollIntoView({ block: 'nearest' }); }); pin.setAttribute('aria-activedescendant', 'po' + at); }
  function palRun(i) { var r = rows[i]; if (!r) return; palClose(); try { r.fn(); } catch (e) { toast(e.message); } }
  pin.addEventListener('input', function () { at = 0; palDraw(); });
  pin.addEventListener('keydown', function (e) { if (e.isComposing) return; if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); at = (at + (e.key === 'ArrowDown' ? 1 : -1) + rows.length) % Math.max(1, rows.length); palSel(); } else if (e.key === 'Enter') { e.preventDefault(); palRun(at); } });
  pal.addEventListener('pointerdown', function (e) { if (e.target === pal) palClose(); });
  $('palx').addEventListener('click', palClose);
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K' || e.code === 'KeyK')) { if (document.body.classList.contains('locked')) return; e.preventDefault(); if (pal.hidden) palOpen(); else palClose(); }
    else if (e.key === 'Escape' && !pal.hidden) { e.stopPropagation(); palClose(); }
  });
  $('searchBtn').addEventListener('click', function () { palOpen(); });
  $('askForm').addEventListener('submit', function (e) { e.preventDefault(); var v = $('askin').value; $('askin').value = ''; ask(v, true); });
  $('sprof').addEventListener('click', function () { go('settings'); });
  $('sadd').addEventListener('click', function () { A.cmpOpen(true); });
  var wasWide = wide(); window.addEventListener('resize', function () { if (wide() !== wasWide) { wasWide = wide(); render(); } });
  ['slogo', 'plogo'].forEach(function (i) { $(i).prepend(orb(i === 'slogo' ? 34 : 38)); });

  return {
    NAV: NAV, DRAWER: DRAWER, HOME_W: HOME_W, HOME_HIDDEN: ['goals', 'news', 'jobs'], navOf: navOf, strip: strip, home: home, ask: ask, isQuery: B.isQuery, approvals: approvals, orb: orb,
    title: function () { return S.tab === 'ws' && space(S.ws) ? space(S.ws).n : A.TITLES[S.tab] || ''; },
    views: { assistant: assistantView, inbox: inboxView, ws: wsView, intel: intelView, insights: insightsView, graph: graphView, activity: activityView, approve: approveView, control: controlView, insp: inspView },
    after: function () { touch(); side(); panel(); if (S.tab === 'assistant' && chat.length) { var l = document.querySelector('#chat .msg:last-child'), k = chat.length + ':' + chat[chat.length - 1].at; if (l && S.lastMsg !== k) { S.lastMsg = k; setTimeout(function () { window.scrollTo(0, document.documentElement.scrollHeight); }, 0); } } }
  };
};
