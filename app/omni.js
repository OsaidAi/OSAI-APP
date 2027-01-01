/* OSAI omni: مدخل واحد لكل شيء. تتكلم أو تكتب، فيسجّل أو يجاوب أو يبحث أو يفتح. المساعد يجاوب من بياناتك فقط، وما يغيّر عنصرًا موجودًا ينتظر موافقتك. */
(function () {
  'use strict';
  const U = window.OS, O = window.OSAI, X = window.OSAI2, P = window.OSAI3, B = window.OSAI_BRAIN, S = U.S, h = U.h, ic = U.ic, T = () => U.today(), ls = U.ls, put = U.put;

  /* ---------- الحفظ من نص ---------- */
  const ctxKind = t => {
    const v = U.at.v, a = U.at.a, M = { tasks: { kind: 'task' }, home: { kind: 'task', domain: 'home' }, money: { kind: 'task', domain: 'money' }, jobs: { kind: 'task', domain: 'work' }, goals: { kind: 'goal' }, projects: { kind: 'project' }, buy: { kind: 'need' }, learn: { kind: 'learn' }, follow: { kind: 'follow' }, memory: { kind: 'mem', approved: true, verified: T(), source: 'أدخلتها أنت' }, worship: { kind: 'wird' }, insp: { kind: 'insp' }, inbox: { kind: 'inbox' } };
    if (v === 'project' && a) return { kind: 'task', parent: a, title: t }; if (v === 'goal' && a) return { kind: 'task', parent: a, title: t }; if (v === 'sec' && a) return { kind: 'rec', parent: a, title: t }; if (v === 'health') return { kind: 'health', metric: 'symptom', note: t, date: T(), title: 'ملاحظة صحية' };
    return M[v] ? Object.assign({ title: t }, M[v]) : null;
  };
  /* يرجع قائمة ما سيُحفظ، بنفس منطق الحفظ تمامًا، فالمعاينة صادقة */
  U.plan = t => {
    t = String(t || '').trim(); if (!t) return []; let l = P.read(t, T(), { hm: U.hm(), pray: U.times });
    if (!l.length) { const c = ctxKind(t); if (c) l = [c]; else { const d = (U.pref('del', {}).route !== false) && O.guessDomain(t); l = [d ? { kind: 'task', title: t, domain: d } : { kind: 'inbox', title: t }]; } l[0].raw = t; }
    const v = U.at.v, a = U.at.a; l.forEach(f => { if (f.kind === 'task') { if ((v === 'home' || v === 'money') && !f.domain) f.domain = v; if (v === 'project' && a && !f.parent) f.parent = a; } if (/^(expense|income|need)$/.test(f.kind) && v === 'project' && a) f.parent = a; if (f.kind === 'mem' && f.source === 'قلتها للتطبيق') { f.approved = true; f.verified = T(); } if (f.kind === 'need' && v === 'home') f.home = true;
      /* نفس المصروف سجّلته قبل؟ نأخذ فئتك أنت لا تخمينًا */
      if (f.kind === 'expense') { const k = O.normalize(f.title), e = U.live(x => x.kind === 'expense' && x.category && O.normalize(x.title) === k).sort((p, q) => p.created < q.created ? 1 : -1)[0]; if (e) f.category = e.category; else if (!f.category) f.category = O.catOf(f.title); } }); return l;
  };
  /* تسجيل صلاة أو أكثر في سجل الشهر كتعديل واحد */
  const salah = l => { let its = S.items; const by = {}; l.forEach(f => [...f.ks].forEach(k => { if (P.prayed(its, f.date).includes(k)) return; const c = P.salahSet(its, f.date, k, U.now()); by[c.id] = { id: c.id, before: by[c.id] ? by[c.id].before : c.before, after: c.after }; its = O.apply(its, [c]); })); return Object.values(by); };
  U.capture = (text, src) => {
    const l = U.plan(text); if (!l.length) return null; S.src = src || null;
    try {
      /* مراجعة سورة محفوظة أصلًا: تُحدَّث بدل أن تتكرر */
      if (l.length === 1 && l[0].kind === 'hifz' && l[0].reviewed) { const f = l[0], e = U.live('hifz').find(q => q.surah === f.surah && (!f.to || (q.from <= +f.from && q.to >= +f.to))); if (e) { U.change(e, X.hifzReview(e, Math.max(2, e.level), T()), 'سُجّلت مراجعة ' + X.SURAHS[f.surah - 1].name); return { made: [e], amb: [] }; } }
      const pr = l.filter(f => f.kind === 'salah'), rest = l.filter(f => f.kind !== 'salah'), pc = salah(pr);
      if (!rest.length) { if (!pc.length) { U.toast('مسجّلة من قبل'); return { made: [], amb: [] }; } U.commit('سُجّلت ' + pr.map(f => f.title).join('، '), pc); return { made: pc.map(c => c.after), amb: [] }; }
      /* ما تنقصه معلومة يُحفظ كما قلته أولًا، ثم أسألك عنها: لا يضيع شيء ولا يُخترع شيء */
      const ch = U.make(rest.map(f => f.miss ? { kind: 'inbox', title: f.raw || f.title } : f)), made = ch.map(c => c.after), full = rest.filter(f => !f.miss).length; if (!U.commit(full ? U.addedText(made) : 'حفظتها، وباقي معلومة واحدة', ch.concat(pc))) return null;
      return { made, amb: made.map((x, i) => rest[i].amb || rest[i].miss ? { x, f: rest[i] } : null).filter(Boolean) };
    } catch (e) { U.toast(e.message); return null; } finally { S.src = null; }
  };

  /* ---------- الموافقات ---------- */
  const VERB = { complete: 'إكمال', delete: 'حذف', reschedule: 'تغيير موعد' };
  U.queue = () => ls('appr', []).filter(a => { const x = S.items[P.base(a.id)]; return x && !x.deleted && !(a.op === 'complete' && x.status === 'done'); });
  U.approvals = () => U.queue().length + U.live(x => x.kind === 'mem' && !x.approved).length;
  U.opText = a => { const x = S.items[P.base(a.id)] || {}; return VERB[a.op] + ': ' + (x.title || '') + (a.op === 'reschedule' ? '، من ' + (x.date ? U.day(x.date) : 'بلا تاريخ') + ' إلى ' + U.day(a.patch.date) + (a.patch.time ? ' ' + U.time(a.patch.time) : '') : ''); };
  U.settle = (a, yes) => {
    put('appr', ls('appr', []).filter(q => q.q !== a.q)); chat.forEach(m => (m.ops || []).forEach(o => { if (o.q === a.q) o.st = yes ? 'ok' : 'no'; })); save(); const x = U.get(a.id);
    if (!yes) { U.audit('رفضت ' + VERB[a.op] + ': ' + (x ? x.title : ''), 'الموافقات'); U.render(); return; } if (!x) { U.toast('العنصر لم يعد موجودًا'); return; }
    S.src = 'المساعد، بموافقتك'; try { if (a.op === 'complete') U.finish(x); else U.change(x, a.op === 'delete' ? { deleted: true } : { date: a.patch.date, time: a.patch.time || x.time || null }, (a.op === 'delete' ? 'حُذف: ' : 'نُقل إلى ' + U.day(a.patch.date) + ': ') + x.title); } finally { S.src = null; }
  };
  U.opRow = a => h('div.row', U.ico(a.op === 'delete' ? 'trash' : a.op === 'complete' ? 'check' : 'cal', a.op === 'delete' ? 350 : 258), h('span.tx', h('span.tt', { u: U.opText(a) })), a.st ? h('span.sm', a.st === 'ok' ? 'تم' : 'أُلغي') : h('span.end', U.btn('لا', () => U.settle(a, false), 'sl'), U.btn('وافق', () => U.settle(a, true), 'sl pri')));

  /* ---------- المحادثة ---------- */
  let chat = ls('chat', []); const save = () => { chat = chat.slice(-120); put('chat', chat); }, say = m => { m.at = U.now(); chat.push(m); save(); return m; };
  U.chatClear = () => { chat = []; save(); U.render(); }; U.chatAll = () => chat;
  const state = () => ({ items: P.expand(S.items, T(), O.addDays(T(), 31)), today: T(), time: U.hm(), money: U.money, day: U.day, prayers: d => { const t = U.times(d), o = {}; Object.keys(t).forEach(k => { o[k] = U.time(t[k]); }); return o; }, city: U.where().name, approvals: U.approvals() });
  U.isQ = t => B.isQuery(t) || /^(?:موجز|الموجز|موجز اليوم|لخص يومي|تقرير الصباح|تقرير المساء)$/.test(O.normalize(t));
  U.answer = text => {
    text = String(text || '').trim(); if (!text) return null; if (!S.ready && !S.mirror) { U.toast('لم يكتمل التحميل بعد'); return null; }
    say({ r: 'u', t: text }); let r;
    if (/^(?:موجز|الموجز|موجز اليوم|لخص يومي|تقرير الصباح|تقرير المساء)$/.test(O.normalize(text))) r = { text: U.brief().join('\n'), ids: [], src: 'تسجيلاتك', say: 1 }; else r = B.answer(text, state());
    if (r.ops) r.ops = r.ops.map(o => ({ q: U.id(), op: o.op, id: P.base(o.id), patch: o.patch, at: U.now() }));
    if (r.ops && r.ops.length === 1) put('appr', U.queue().filter(a => !(a.id === r.ops[0].id && a.op === r.ops[0].op)).concat(r.ops).slice(-40));
    const m = say({ r: 'a', t: r.text, ids: (r.ids || []).map(P.base).filter((x, i, a) => a.indexOf(x) === i), ops: r.ops, src: r.src, tab: r.tab, q: r.q, ask: r.ask ? text : null, say: r.say }); m.go = r.go; return m;
  };
  U.brief = () => P.brief(S.items, { today: T(), evening: new Date().getHours() >= 17, money: U.money, time: U.time });
  const TN = { task: 'المهام', event: 'التقويم', money: 'المال', goals: 'الأهداف', buy: 'المشتريات', home: 'المنزل', projects: 'المشاريع', health: 'الصحة', jobs: 'الوظائف', worship: 'العبادات', learn: 'التعلم', memory: 'الذاكرة', reports: 'التقارير', follow: 'المتابعة', inbox: 'الوارد', approve: 'الموافقات', routine: 'الروتين' };
  U.msg = (m, last) => {
    if (m.r === 'u') return h('div.msg.me', { u: m.t }); const its = (m.ids || []).map(i => U.get(i)).filter(Boolean);
    const foot = [m.say && U.btn('اسمعه', () => U.say(m.t), 'sl', 'speak'), m.tab && U.btn('افتح ' + (TN[m.tab] || 'القسم'), () => U.go(m.tab), 'sl'), m.q && U.btn('كل النتائج', () => U.go('search', m.q), 'sl')].filter(Boolean);
    return h('div.msg.ai', h('div', { css: 'white-space:pre-line', u: m.t }), its.length ? U.items(its.slice(0, last ? 6 : 3)) : null, m.ops && m.ops.length ? U.list(m.ops.filter(o => S.items[o.id]).map(U.opRow)) : null, m.src && h('span.src', 'المصدر: ' + m.src), foot.length ? h('div.brow.st', foot) : null, m.ask && last ? [h('p.sm', { css: 'margin:12px 0 6px' }, 'أو اسأل مساعدًا خارجيًا. أنسخ له سؤالك مع سياقك بدون المال:'), U.handoff(m.ask)] : null);
  };
  const ST = ['لخّص يومي', 'وش الأهم الحين؟', 'كم صرفت هذا الشهر؟', 'وش يحتاج انتباهي؟', 'متى المغرب؟'];
  U.starters = fn => h('div.chips', ST.map(t => h('button.chip', { onclick: () => fn(t) }, t)));
  U.chatBox = (n, fn) => chat.length ? h('div.chat', { 'aria-live': 'polite' }, chat.slice(-n).map((m, i, a) => U.msg(m, i === a.length - 1))) : h('div.zero', h('span.orb', { 'aria-hidden': 'true', css: 'margin:0 auto 12px' }, ic('assistant', 28)), h('h3', 'وش أقدر أسوي لك؟'), h('p', 'اسألني عن أي شيء سجلته، أو قل لي وش أسجّل.'), h('div.chips.wrap', { css: 'justify-content:center;margin-top:12px' }, ST.map(t => h('button.chip', { onclick: () => fn(t) }, t))));
  /* حقل المحادثة في صفحة المساعد واللوحة الجانبية */
  U.askBar = (ph, fn) => { const i = h('input', { type: 'text', dir: 'auto', ph: ph || 'اسأل أو اطلب…', label: 'اسأل أو اطلب', enterkeyhint: 'send', id: 'askin' }); const f = h('form.qa', { onsubmit: e => { e.preventDefault(); const t = i.value.trim(); if (t) { i.value = ''; fn(t); } } }, i, h('button.go.q', { label: 'تحدث', onclick: () => U.omni('voice') }, ic('mic', 21)), h('button.go', { type: 'submit', label: 'أرسل' }, ic('send', 20))); return f; };
  U.talk = t => { if (U.isQ(t)) { const m = U.answer(t); if (m && m.go) { U.go(m.go); return; } U.render(); return; } const r = U.capture(t, 'المساعد'); if (r && r.made.length) { say({ r: 'u', t }); say({ r: 'a', t: r.made.length > 1 ? 'سجّلت ' + P.count(r.made.length, 'عنصرًا واحدًا', 'عنصرين', 'عناصر') + '.' : 'سجّلتها في ' + U.place(r.made[0]) + '.', ids: r.made.map(x => x.id) }); U.render(); if (r.amb.length) U.omniAmb(r.amb); } };

  /* ---------- الاستعانة بمساعد خارجي: أنت تنسخ وتلصق، والمال مستثنى دائمًا ---------- */
  const PR = { claude: ['Claude', 'https://claude.ai/new'], chatgpt: ['ChatGPT', 'https://chatgpt.com/'], gemini: ['Gemini', 'https://gemini.google.com/app'] }; U.PROV = PR;
  U.ctx = () => X.context(S.items, T(), U.pref('aictx', { tasks: 1, events: 1, goals: 1, projects: 1 }));
  U.handoff = (t, job) => { const first = U.pref('airoute', {})[job || B.job(t)], ks = Object.keys(PR).sort((a, b) => (b === first) - (a === first)); return h('div.brow.st', ks.map(k => h('a.btn.sl', { href: PR[k][1], target: '_blank', rel: 'noopener noreferrer', onclick: () => { U.copy(t + '\n\nقواعد: لا تخترع معلومات عني. اكتب كل إجراء مقترح في سطر يبدأ بـ «- ».\n\n' + U.ctx(), 'نُسخ السؤال. ألصقه في ' + PR[k][0]); U.audit('نُسخ سؤال لاستخدامه في ' + PR[k][0], 'المساعد'); } }, PR[k][0]))); };
  U.external = () => {
    const JOBS = [['plan', 'رتّب أولوياتي', 'رتّب لي أولويات اليوم واقترح ترتيبًا دون فرض أوقات.'], ['write', 'اكتب لي', 'ساعدني في كتابة: '], ['research', 'ابحث لي', 'ابحث في الموضوع التالي واذكر المصادر وتواريخها: '], ['analyze', 'حلّل مشاريعي', 'حلّل وضع مشاريعي وأهدافي: ما العالق، وما الخطوة التالية لكل واحد؟']], CT = [['tasks', 'المهام'], ['events', 'المواعيد'], ['goals', 'الأهداف'], ['projects', 'المشاريع'], ['learn', 'التعلم'], ['memory', 'الذاكرة المعتمدة'], ['health', 'الصحة']];
    let j = 'plan', s; const q = h('textarea.in', { rows: 3, dir: 'auto', val: JOBS[0][2], label: 'طلبك' }), rp = h('textarea.in', { rows: 3, dir: 'auto', ph: 'ألصق رد المساعد هنا', label: 'رد المساعد' }), out = h('div'), links = h('div', { css: 'margin-top:12px' }), pnt = () => { links.replaceChildren(U.handoff(q.value, j)); };
    const ch = h('div'), pc = () => ch.replaceChildren(U.chips(JOBS.map(x => [x[0], x[1]]), j, k => { j = k; q.value = JOBS.find(x => x[0] === k)[2]; pc(); pnt(); }, 'نوع الطلب', 1)); pc(); pnt(); q.addEventListener('input', pnt);
    const cx = h('div'), px = () => { const on = U.pref('aictx', { tasks: 1, events: 1, goals: 1, projects: 1 }); cx.replaceChildren(U.chips(CT, CT.map(c => c[0]).filter(k => on[k]), k => { const o = Object.assign({}, on); o[k] = o[k] ? 0 : 1; U.setPref('aictx', o, 1); px(); pnt(); }, 'السياق', 1)); }; px();
    const props = () => { const l = X.proposals(rp.value).map(t => { const f = P.read(t, T())[0] || { kind: 'task', title: t }; return /^(expense|income|bill|budget)$/.test(f.kind) ? { kind: 'inbox', title: t } : Object.assign(f, { raw: t }); }); if (!l.length) { U.toast('ما لقيت سطورًا تبدأ بـ «-» أو رقم'); return; } const d = () => out.replaceChildren(h('p.lbl', { css: 'margin-top:14px' }, 'وافق على اللي يناسبك فقط:'), U.list(l.map((f, i) => h('div.row', U.ico(U.K[f.kind][2], U.K[f.kind][3]), h('span.tx', h('span.tt', { u: f.title }), h('span.ss', U.sp(U.kn(f.kind)), f.date && U.sp(U.day(f.date)))), h('span.end', U.btn('لا', () => { l.splice(i, 1); d(); }, 'sl'), U.btn('أضفه', () => { S.src = 'اقتراح مساعد وافقت عليه'; if (U.add(f)) l.splice(i, 1); S.src = null; d(); }, 'sl pri'))))) || U.sp('')); d(); };
    s = U.sheet({ title: 'مساعد خارجي', icon: 'assistant', hue: 262, body: [ch, h('div', { css: 'margin-top:12px' }, q), h('p.lbl', { css: 'margin-top:14px' }, 'وش ينسخ مع الطلب'), cx, links, h('p.hint', 'يشتغل باشتراكك الحالي بدون تكلفة. المال لا يُنسخ أبدًا.'), h('p.lbl', { css: 'margin-top:20px' }, 'حوّل الرد إلى خطوات'), rp, h('div', { css: 'margin-top:10px' }, U.btn('استخرج الاقتراحات', props, 'sl')), out] }); return s;
  };

  /* ---------- الورقة: صوت أو كتابة ---------- */
  let W = null;
  const pvRow = f => h('div.pv', U.ico(U.K[f.kind][2], U.K[f.kind][3]), h('span.tx', h('b', { u: (f.amb ? f.title.replace(f.amb.s, ' ').trim() : f.title) || '…' }), h('span.ss', U.sp(f.kind === 'task' && f.domain ? 'مهمة · ' + U.DOM[f.domain] : U.kn(f.kind)), f.date && f.kind !== 'hifz' ? U.sp(U.day(f.date)) : null, f.time ? U.sp(U.time(f.time) + (f.end ? ' – ' + U.time(f.end) : '')) : null, f.repeat && f.repeat !== 'none' ? U.sp(U.name(P.REPEATS, f.repeat)) : null, f.amount ? U.sp(U.money(f.amount)) : null, f.value ? U.sp(f.value) : null, f.category ? U.sp(f.category) : null, f.kcal ? U.sp(U.num(f.kcal) + ' سعرة') : null, f.budget ? U.sp('حتى ' + U.money(f.budget)) : null, f.amb ? h('span.c-warn', 'الساعة ' + f.amb.t.replace(/^0/, '') + ' صباحًا أو مساءً؟') : null, f.miss ? h('span.c-warn', f.miss.map(k => k === 'date' ? 'متى؟' : 'كم المبلغ؟').join(' ')) : null)));
  /* أسئلة قصيرة عن الناقص فقط: متى؟ كم؟ صباحًا أو مساءً؟ */
  const askMiss = (a, next) => {
    const f = a.f, m = f.miss, bill = f.kind === 'bill', defs = [m.includes('amount') && { k: 'amount', y: 'num', l: 'كم المبلغ؟' }, m.includes('date') && { k: 'date', y: 'date', l: bill ? 'متى يستحق؟' : 'أي يوم؟', req: 1, opts: bill ? [[T(), 'اليوم'], [O.addMonths(T().slice(0, 8) + '01', 1), 'أول الشهر'], [O.addDays(T(), 7), 'بعد أسبوع']] : undefined }, f.kind === 'event' && !f.time && { k: 'time', y: 'time', l: 'الساعة (اختياري)' }].filter(Boolean);
    U.ask(f.title, defs, { time: '' }, 'احفظ', v => { const o = Object.assign({}, f, v); delete o.miss; delete o.amb; if (m.includes('amount') && !O.parseAmount(o.amount)) throw new Error('اكتب المبلغ'); if (m.includes('date') && !o.date) throw new Error(bill ? 'اختر تاريخ الاستحقاق' : 'اختر اليوم'); const x = U.get(a.x.id); if (!x) return true; if (!U.turn(x, o, 'حُفظ في ' + U.t(U.K[f.kind][1]) + ': ' + f.title)) return false; next(1); return true; }, { icon: U.K[f.kind][2], hue: U.K[f.kind][3], nofocus: !m.includes('amount'), onclose: () => { const x = U.get(a.x.id); if (x && x.kind === 'inbox') { U.toast('بقيت في الوارد حتى تكملها'); next(); } } });
  };
  U.omniAmb = l => { const a = l[0]; if (!a) return; if (a.f.miss) { let once = 0; askMiss(a, () => { if (once++) return; setTimeout(() => U.omniAmb(l.slice(1)), 320); }); return; } const st = pm => { const g = P.settle(a.f, pm), x = U.get(a.x.id); if (x) U.change(x, Object.assign({ time: g.time, title: g.title }, g.end ? { end: g.end } : {}), 'ضُبط الوقت: ' + g.title + ' ' + U.time(g.time)); s.close(1); U.omniAmb(l.slice(1)); }, hh = a.f.amb.t.replace(/^0/, ''); const s = U.sheet({ title: 'الساعة ' + hh + '؟', icon: 'follow', hue: 30, body: [h('p', { css: 'margin:2px 4px 14px', u: a.x.title }), h('div.two', U.btn(hh + ' صباحًا', () => st(false), 'w', 'day'), U.btn(hh + ' مساءً', () => st(true), 'w', 'moon'))], foot: [U.btn('بدون وقت', () => { s.close(1); U.omniAmb(l.slice(1)); })] }); };
  const finish = (t, src) => {
    t = t.trim(); if (!t) return false; if (U.isQ(t)) { const m = U.answer(t); if (!m) return false; if (m.go) { W.s.close(1); U.go(m.go); return true; } W.show(m); U.render(); return true; }
    const r = U.capture(t, src); if (!r) return false; W.s.close(1); if (r.amb.length) setTimeout(() => U.omniAmb(r.amb), 320); return true;
  };
  const SECS = () => U.sections().filter(s => !s.off);
  U.omni = (mode, text) => {
    if (W) { if (mode === 'voice') W.voice(); return; }
    const inp = h('textarea', { rows: 1, dir: 'auto', id: 'omni', ph: 'اكتب أي شيء: مهمة، مصروف، سؤال…', label: 'اكتب أو اسأل', enterkeyhint: 'send', val: text || '' }), area = h('div'), foot = h('div'); let s, live = false;
    const send = () => { const t = inp.value.trim(); if (!t) return; if (finish(t, 'كتابة')) { inp.value = ''; } };
    const bar = h('form.qa', { css: 'margin:0;width:100%;background:var(--card2)', onsubmit: e => { e.preventDefault(); send(); } }, inp, h('button.go.q', { label: 'تحدث', onclick: () => W.voice() }, ic('mic', 21)), h('button.go', { type: 'submit', label: 'تم' }, ic('send', 20)));
    inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(); } }); U.grow(inp);
    const idle = () => [h('p.lbl', { css: 'margin-top:4px' }, 'اسأل'), U.starters(t => { inp.value = ''; finish(t); }), h('p.lbl', { css: 'margin-top:16px' }, 'أو أضف بنموذج'), h('div.grid', { css: 'margin-top:4px' }, [['task', 'مهمة'], ['event', 'موعد'], ['expense', 'مصروف'], ['meal', 'وجبة'], ['health', 'قياس'], ['bill', 'التزام'], ['need', 'مشتريات'], ['inbox', 'فكرة']].map(k => h('button.app', { onclick: () => { s.close(1); k[0] === 'meal' && U.mealAdd ? U.mealAdd() : U.new(k[0]); } }, U.ico(U.K[k[0]][2], U.K[k[0]][3], 'lg'), h('span.nm', k[1]))))];
    const typed = () => {
      const t = inp.value.trim(); if (!t) { area.replaceChildren(...idle()); return; } const n = O.normalize(t), q = U.isQ(t), out = [], secs = n.length > 1 ? SECS().filter(x => O.normalize(x.n).replace(/^ال/, '').startsWith(n.replace(/^(?:افتح\s+)?(?:ال)?/, ''))).slice(0, 3) : [];
      if (!q) out.push(h('p.lbl', { css: 'margin:2px 4px 0' }, 'يُحفظ هكذا'), ...U.plan(t).map(pvRow)); else out.push(h('button.pv', { css: 'width:100%', onclick: send }, U.ico('assistant', 262), h('span.tx', h('b', 'اضغط إرسال وأجاوبك من بياناتك'))));
      const hit = n.length > 2 ? P.search(S.items, t.replace(/[؟?]$/, '')).slice(0, 4) : []; if (secs.length || hit.length) out.push(h('p.lbl', { css: 'margin:16px 4px 6px' }, 'موجود عندك'), U.list(secs.map(x => U.row({ ic: x.ic, hue: x.hue, u: x.n, on: () => { s.close(1); U.go(x.v, x.a); } })), hit.map(r => U.item(r.item, { kind: 1 }))));
      if (hit.length > 3) out.push(U.btn('كل نتائج البحث', () => { s.close(1); U.go('search', t); }, 'ln')); area.replaceChildren(...out);
    };
    let tm; inp.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(typed, 110); });
    const typeMode = () => { live = false; s.foot.style.display = ''; s.foot.replaceChildren(bar); s.foot.hidden = false; typed(); };
    const vt = h('div.vtx.ph', 'تكلّم، أنا أسمعك…'), pv = h('div'), wv = h('div.waves', [1, 2, 3, 4, 5].map(() => h('i')));
    W = {
      voice() {
        if (live) { U.voice.stop(); wv.style.opacity = .25; return; }
        vt.className = 'vtx ph'; vt.textContent = 'تكلّم، أنا أسمعك…'; pv.replaceChildren(); wv.style.opacity = 1; try { inp.blur(); } catch (e) {}
        const orb = h('button.orb.live', { label: 'احفظ', onclick: () => W.voice() }, ic('check', 30));
        const ok = U.voice.start({ text: inp.value.trim(), onState: on => { if (on && !live) { live = true; } }, onText: t => { vt.className = 'vtx'; vt.textContent = t; vt.dir = 'auto'; clearTimeout(tm); tm = setTimeout(() => pv.replaceChildren(...(U.isQ(t) ? [] : U.plan(t).map(pvRow))), 160); },
          onEnd: t => { live = false; if (!t) { inp.value = ''; typeMode(); U.toast(U.voice.heard ? 'سمعت صوتًا لكن ما وصلني نص. جرّب مرة ثانية، أو استخدم مايك لوحة المفاتيح.' : 'ما سمعت شيئًا. جرّب مرة ثانية.'); return; } inp.value = t; if (U.pref('del', {}).voice === false && !U.isQ(t)) { typeMode(); U.toast('راجع النص ثم أرسله'); return; } if (finish(t, 'صوت')) inp.value = ''; else typeMode(); },
          onFail: m => { live = false; typeMode(); U.toast(m); if (navigator.onLine === false || /غير مدعوم|تعذّر|يحتاج إنترنت/.test(m)) area.prepend(h('button.pv', { css: 'width:100%;margin-bottom:12px', onclick: () => { s.close(1); U.recAudio(); } }, U.ico('mic', 350), h('span.tx', h('b', 'سجّل صوتك واحفظه'), h('span.ss', 'يبقى في الوارد حتى تكتبه، ويعمل بلا إنترنت')))); else try { inp.focus(); } catch (e) {} } });
        if (!ok) return; live = true; s.body.replaceChildren(vt, wv, pv); s.foot.hidden = false; s.foot.replaceChildren(h('div.vbar', { css: 'width:100%;padding:0 6px' }, h('button.ib', { label: 'اكتب بدلًا من ذلك', onclick: () => { const t = U.voice.text; U.voice.abort(); live = false; inp.value = t || ''; s.body.replaceChildren(area); typeMode(); inp.focus(); } }, ic('kb', 21)), orb, h('span.sm', 'اضغط لتحفظ')));
      },
      show(m) { s.body.replaceChildren(h('div.chat', h('div.msg.me', { u: (chat[chat.length - 2] || {}).t || '' }), U.msg(m, true))); s.foot.hidden = false; s.foot.replaceChildren(bar); inp.value = ''; inp.placeholder = U.t('اسأل سؤالًا ثاني…'); inp.addEventListener('input', () => { if (!area.isConnected) s.body.replaceChildren(area); }, { once: true }); }
    };
    s = W.s = U.sheet({ title: 'OSAI', label: 'تكلّم أو اكتب', cls: 'omni', body: area, foot: bar, onclose: () => { U.voice.abort(); W = null; } });
    if (mode === 'voice') W.voice(); else { typed(); setTimeout(() => inp.focus(), 30); }
  };
  U.omniOpen = () => !!W;
})();
