/* OSAI app: التنقل، الهيكل، الإيماءات، الخلفية، والتشغيل. */
(function () {
  'use strict';
  const U = window.OS, O = window.OSAI, X = window.OSAI2, P = window.OSAI3, S = U.S, h = U.h, ic = U.ic, $ = U.$, D = document, T = () => U.today();
  const LTR = () => D.documentElement.dir === 'ltr', wide = U.wide = () => innerWidth >= 1000;

  /* ---------- الأقسام: مصدر واحد للتنقل، وتخصيصك يتزامن ---------- */
  const SEC = [
    ['health', 'الصحة', 'health', 350, 'حياتي'], ['worship', 'العبادات', 'worship', 160, 'حياتي'], ['goals', 'الأهداف', 'goals', 340, 'حياتي'], ['learn', 'التعلم', 'learn', 38, 'حياتي'], ['home', 'المنزل', 'home', 24, 'حياتي'], ['routine', 'الروتين', 'routine', 95, 'حياتي'],
    ['money', 'المال', 'money', 146, 'فلوسي'], ['buy', 'المشتريات', 'buy', 318, 'فلوسي'],
    ['projects', 'المشاريع', 'projects', 232, 'شغلي'], ['jobs', 'الوظائف', 'jobs', 200, 'شغلي'], ['mail', 'البريد', 'mail', 8, 'شغلي'], ['files', 'الملفات', 'files', 45, 'شغلي'],
    ['news', 'الأخبار', 'news', 190, 'أعرف'], ['memory', 'الذاكرة', 'memory', 280, 'أعرف'], ['reports', 'التقارير', 'reports', 175, 'أعرف'], ['insp', 'الإلهام', 'star', 45, 'أعرف'],
    ['inbox', 'الوارد', 'inbox', 45, 'متابعة'], ['follow', 'ينتظر رد', 'follow', 30, 'متابعة'], ['focus', 'التركيز', 'focus', 262, 'متابعة'], ['log', 'السجل', 'log', 220, 'متابعة']
  ];
  const CT = {
    inbox: () => U.live('inbox').length, follow: () => X.followups(S.items, T()).filter(f => f.item.kind === 'follow' && f.late).length, worship: () => X.hifzStats(S.items, T()).due.length, money: () => O.upcomingBills(S.items, T(), 3).length,
    home: () => O.homeDue(S.items, T(), 7).length, buy: () => U.live('need').filter(x => P.needState(x) === 'decide').length, jobs: () => U.live('job').filter(x => x.date && x.date <= T() && /saved|applied|interview/.test(x.stage)).length, log: () => U.approvals(), learn: () => U.live('learn').filter(x => x.status !== 'done' && x.date && x.date <= O.addDays(T(), 3)).length,
    tasks: () => { const t = P.tasks(S.items, T()); return t.late.length + t.today.length; }, cal: () => P.day(S.items, T(), T()).events.length
  };
  U.count = v => { try { return CT[v] ? CT[v]() : 0; } catch (e) { return 0; } };
  U.sections = () => {
    const c = U.pref('secs', {}), off = c.off || {}, nm = c.names || {}, l = SEC.map(s => ({ id: s[0], v: s[0], n: nm[s[0]] || U.t(s[1]), ic: s[2], hue: s[3], g: s[4], off: !!off[s[0]] })).concat(U.live('sec').filter(x => x.status !== 'done').map(x => ({ id: 's:' + x.id, v: 'sec', a: x.id, n: x.title, ic: x.icon, hue: x.hue, g: 'أقسامي', off: !!off['s:' + x.id], own: x })));
    const o = c.order || []; return l.map((s, i) => [o.indexOf(s.id) < 0 ? 500 + i : o.indexOf(s.id), s]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
  };
  const OLD = { today: 'day', task: 'tasks', event: 'cal', approve: 'log', activity: 'log', control: 'settings', ws: 'all', more: 'all', intel: 'reports', insights: 'reports', graph: 'reports', ai: 'assistant', trash: 'log', errors: 'log', links: 'settings', perms: 'settings', security: 'settings' };
  const TABS = [['day', 'اليوم', 'day'], ['tasks', 'المهام', 'tasks'], null, ['cal', 'التقويم', 'cal'], ['all', 'الأقسام', 'all']], ROOT = { day: 1, tasks: 1, cal: 1, all: 1 };

  /* ---------- التنقل ---------- */
  U.at = { v: 'day', a: null }; const hist = []; U.M = {}; /* U.M: حالة كل شاشة (تبويب، فلتر…) */
  /* شاشة داخلها مستوى أعمق (رسالة داخل البريد، يوم آخر) ترجع خطوة داخلها أولًا */
  const inner = () => { const V = U.V[U.at.v]; return V && V.inner && V.inner(); }, canBack = () => hist.length > 0 || !!inner();
  U.go = (v, a) => { v = OLD[v] || v; if (!U.V[v]) v = 'all'; if (U.at.v === v && (U.at.a || null) === (a || null)) { scrollTo({ top: 0, behavior: 'smooth' }); U.render(); return; } while (U.sheets.length) U.sheets[U.sheets.length - 1].close(1); menu(false); if (ROOT[v] && !a) hist.length = 0; else { hist.push({ v: U.at.v, a: U.at.a, y: scrollY }); if (hist.length > 30) hist.shift(); } U.at = { v, a: a || null }; if (U.V[v].enter) U.V[v].enter(a); U.render(1); scrollTo(0, 0); anim(); };
  U.back = () => { const i = inner(); if (i) { i(); return; } const p = hist.pop(); if (!p) { if (!ROOT[U.at.v]) U.go('day'); return; } U.at = { v: p.v, a: p.a }; U.render(1); scrollTo(0, p.y); anim(1); };
  const anim = b => { const v = $('view'); v.classList.remove('enter', 'bk'); void v.offsetWidth; v.classList.add('enter'); if (b) v.classList.add('bk'); };

  /* ---------- الرسم ---------- */
  let late = false; const typing = () => { const a = D.activeElement; return a && /^(INPUT|TEXTAREA)$/.test(a.tagName) && a.closest('#view') && a.value && !/^(date|time|checkbox|file)$/.test(a.type); };
  U.render = force => {
    if (!force && U.at._t !== 1 && typing() && !U._c) { late = true; return; } late = false; U._c = 0;
    const a = D.activeElement, keep = a && a.id && a.closest('#view') && /^(INPUT|TEXTAREA)$/.test(a.tagName) ? { id: a.id, v: a.value, s: a.selectionStart } : null, V = U.V[U.at.v] || U.V.day; let n;
    try { n = !S.ready && !S.mirror ? [wait()] : V.r(U.at.a); } catch (e) { U.err('عرض ' + U.at.v, e.message + ' ' + String(e.stack || '').split('\n')[1], 'انسخ التقرير من «السجل» وأرسله للمطوّر.'); n = [U.empty('alert', 350, 'صار خلل في عرض هذه الشاشة. بياناتك سليمة.', U.btn('ارجع لليوم', () => U.go('day')))]; console.error(e); }
    const pu = (S.items.prefs || {}).updated; if (pu !== U._pu) { U._pu = pu; if (S.ready) U.look(); }
    const y = scrollY, view = $('view'); view.replaceChildren(h('div', n)); while (view.firstChild && view.firstChild.firstChild) view.append(view.firstChild.firstChild); if (view.firstChild && !view.firstChild.childNodes.length && view.firstChild.tagName === 'DIV' && !view.firstChild.className) view.firstChild.remove();
    head(V); nav(); side(); dock(); D.body.classList.toggle('sub', U.at.v !== 'day'); if (scrollY !== y) scrollTo(0, y);
    if (keep) { const q = $(keep.id); if (q && /^(INPUT|TEXTAREA)$/.test(q.tagName)) { if (!q.value && !U._clr) q.value = keep.v; q.focus({ preventScroll: true }); try { q.setSelectionRange(keep.s, keep.s); } catch (e) {} } } U._clr = 0;
    U.mirror();
  };
  /* تعديل من المستخدم يُرسم فورًا، أما تحديث المزامنة فينتظر حتى يفرغ من الكتابة */
  const c0 = U.commit; U.commit = (...a) => { U._c = 1; const r = c0(...a); U._c = 0; return r; };
  D.addEventListener('focusout', () => setTimeout(() => { if (late && !typing()) U.render(); }, 250));
  const wait = () => U.empty('cloud', 218, S.cloud === 'error' ? 'تعذّر الوصول لبياناتك. تحقق من الاتصال ثم أعد فتح التطبيق.' : S.cloud === 'slow' ? 'الاتصال بطيء. ننتظر بياناتك…' : 'أجهّز بياناتك…', S.cloud === 'error' ? U.btn('أعد المحاولة', () => location.reload(), 'pri') : null);
  const ava = () => h('button.ib.av', { label: 'القائمة', onclick: () => menu(true) }, S.name ? S.name.slice(0, 1) : ic('user', 20));
  function head(V) {
    const t = $('top'), sub = !ROOT[U.at.v] && !wide(), ttl = typeof V.t === 'function' ? V.t(U.at.a) : V.t, tl = (V.tools ? V.tools(U.at.a) : []).filter(Boolean);
    t.replaceChildren(); t.append(sub || (wide() && hist.length && !ROOT[U.at.v]) ? h('button.ib', { label: 'رجوع', onclick: U.back }, U.ic(LTR() ? 'next' : 'back', 21)) : ava());
    if (U.at.v === 'day') t.append(h('span.logo', U.svg(U.LOGO))); else t.append(h('h1', { u: ttl }));
    tl.forEach(x => t.append(x)); if (!wide() && U.at.v !== 'search') t.append(h('button.ib', { label: 'ابحث أو اكتب', onclick: () => U.omni('type') }, ic('search', 20))); if (wide()) { const on = U.pref('dock', true); t.append(h('button.ib', { label: on ? 'أخفِ المساعد' : 'أظهر المساعد', onclick: () => U.setPref('dock', !on) }, ic('assistant', 20))); }
    t.classList.toggle('scrolled', scrollY > 12);
  }
  addEventListener('scroll', () => $('top').classList.toggle('scrolled', scrollY > 12), { passive: true });
  U.tool = (i, l, fn) => h('button.ib', { label: l, onclick: fn }, ic(i, 20));

  /* الشريط يُبنى مرة واحدة، والمؤشر ينزلق بين الأقسام */
  function nav() {
    const b = $('bar'); if (!b.firstChild) { b.append(h('i.ind', { 'aria-hidden': 'true' })); TABS.forEach(t => b.append(t ? h('button.tab', { 'data-v': t[0], onclick: () => U.go(t[0]) }, ic(t[2], 23), h('span', t[1]), h('span.bdg', { hidden: true })) : h('button.orb', { id: 'orb', label: 'تكلّم', onclick: () => U.omni('voice') }, ic('mic', 28)))); }
    const cur = ROOT[U.at.v] ? U.at.v : 'all', ind = b.firstChild;
    TABS.forEach(t => { if (!t) return; const e = b.querySelector('[data-v="' + t[0] + '"]'); e.setAttribute('aria-current', String(t[0] === cur)); if (t[0] === cur) { const w = Math.min(70, e.offsetWidth - 2); if (w > 0) { ind.style.width = w + 'px'; ind.style.left = e.offsetLeft + (e.offsetWidth - w) / 2 + 'px'; } } });
    const n = S.ready || S.mirror ? U.count('tasks') : 0, q = b.querySelector('[data-v=tasks] .bdg'); q.textContent = n > 99 ? '99' : n; q.hidden = !n;
  }
  addEventListener('resize', () => { nav(); if (U._w !== wide()) { U._w = wide(); U.render(1); } });
  const syncText = () => navigator.onLine === false ? ['بدون إنترنت، تعديلاتك محفوظة هنا', 'c-warn'] : !S.signed ? [S.cloud === 'wait' ? 'جارٍ الاتصال…' : 'على هذا الجهاز فقط', ''] : S.cloud === 'error' ? ['تعذّرت المزامنة', 'c-bad'] : S.pend ? ['تنتظر الإرسال…', 'c-warn'] : S.cloud === 'on' ? ['متزامن', 'c-ok'] : ['جارٍ الاتصال…', '']; U.syncText = syncText;
  const nrow = (v, n, i, a, ct, red) => h('button.nav1', { 'aria-current': String(U.at.v === v && (U.at.a || null) === (a || null)), onclick: () => U.go(v, a) }, ic(i, 20), h('span.tx', { u: n }), ct ? h('span.ct' + (red ? '.r' : ''), ct) : null);
  function links(full) {
    const out = [nrow('day', U.t('اليوم'), 'day'), nrow('tasks', U.t('المهام'), 'tasks', null, U.count('tasks')), nrow('cal', U.t('التقويم'), 'cal', null, U.count('cal')), nrow('assistant', U.t('المساعد'), 'assistant')]; let g = ''; const l = U.sections().filter(s => !s.off), gs = [...new Set(l.map(s => s.g))];
    gs.forEach(k => { out.push(h('div.ngr', k)); l.filter(s => s.g === k).forEach(s => out.push(nrow(s.v, s.n, s.ic, s.a, U.count(s.v)))); }); out.push(h('div.ngr', ' '), nrow('settings', U.t('الإعدادات'), 'settings')); return out;
  }
  const prof = () => { const s = syncText(); return h('button.prof', { onclick: () => U.go('settings', 'account') }, h('span.ib.av', { css: 'pointer-events:none' }, S.name ? S.name.slice(0, 1) : ic('user', 20)), h('span', { css: 'min-width:0;flex:1' }, h('b', { u: S.name || U.t('حسابك') }), h('small', { class: s[1] }, s[0]))); };
  function side() { const s = $('side'); if (!wide()) return; const y = s.scrollTop; s.replaceChildren(h('div.logo', U.svg(U.LOGO)), h('button.btn.pri', { css: 'margin:0 4px 12px', onclick: () => U.omni('type') }, ic('plus', 19), 'أضف أو اسأل', h('small', { css: 'opacity:.75;font-weight:400', dir: 'ltr' }, 'Ctrl K')), h('div', { css: 'flex:1' }, links()), prof()); s.scrollTop = y; }
  function dock() {
    const on = wide() && innerWidth >= 1240 && U.pref('dock', true) && U.at.v !== 'assistant', d = $('dock'); D.body.classList.toggle('dk', on); if (!on) return;
    if (!d.firstChild) d.append(h('div.hdx', U.ico('assistant', 262), h('b', 'المساعد'), h('button.ib', { label: 'كبّر المحادثة', onclick: () => U.go('assistant') }, ic('kb', 19))), h('div.bx', { id: 'dbx' }), U.askBar(null, t => { U.talk(t); }));
    const b = $('dbx'); if (!b) return; b.replaceChildren(U.chatBox(16, t => U.talk(t))); b.scrollTop = b.scrollHeight;
  }

  /* ---------- القائمة الجانبية على الجوال ---------- */
  let mo = false; const build = () => $('menu').replaceChildren(prof(), ...links(1));
  function menu(on) { if (on && !mo) build(); mo = !!on; const m = $('menu'), c = $('scrim'); m.style.transform = c.style.opacity = ''; m.classList.remove('drag'); c.classList.remove('drag'); m.classList.toggle('on', mo); c.classList.toggle('on', mo); m.setAttribute('aria-hidden', String(!mo)); } U.menuOpen = menu;
  $('scrim').addEventListener('click', () => menu(false)); D.addEventListener('keydown', e => { if (e.key === 'Escape' && mo) menu(false); if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); U.omni('type'); } if (e.altKey && /^[1-4]$/.test(e.key) && !U.sheets.length) { e.preventDefault(); U.go(['day', 'tasks', 'cal', 'all'][e.key - 1]); } });
  /* السحب: في العربية لليسار يفتح القائمة، ولليمين يرجع */
  (() => {
    let g = null; const dir = () => LTR() ? -1 : 1;
    const blocked = t => { if (U.sheets.length || wide()) return true; for (let n = t; n && n !== D.body; n = n.parentElement) { if (n.nodeType !== 1) continue; if (/^(INPUT|TEXTAREA|SELECT)$/.test(n.tagName)) return true; if (n.scrollWidth > n.clientWidth + 2) { const o = getComputedStyle(n).overflowX; if (o === 'auto' || o === 'scroll') return true; } } return false; };
    const start = (x, y, t) => { g = blocked(t) ? null : { x, y, t: Date.now(), dx: 0, on: false, open: mo, w: $('menu').offsetWidth || 300 }; };
    const move = (x, y, e) => {
      if (!g) return; const dx = (x - g.x) * dir(), dy = y - g.y;
      if (!g.on) { if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return; if (Math.abs(dx) < Math.abs(dy) * 1.3 || (g.open ? dx < 0 : dx > 0 && !canBack())) { g = null; return; } g.on = true; if (!g.open && dx > 0) g.back = true; if (!g.back) { if (!g.open) build(); $('menu').classList.add('drag'); $('scrim').classList.add('drag'); } }
      if (e.cancelable) e.preventDefault(); g.dx = dx; if (g.back) return; const s = g.open ? Math.max(0, g.w - Math.max(0, dx)) : Math.min(g.w, Math.max(0, -dx)); $('menu').style.transform = 'translate3d(' + (g.w - s) * dir() + 'px,0,0)'; $('scrim').style.opacity = String(s / g.w);
    };
    const end = () => { if (!g || !g.on) { g = null; return; } const v = g.dx / Math.max(1, Date.now() - g.t); if (g.back) { const q = g.dx > 70 || v > .45; g = null; if (q) U.back(); return; } const f = Math.abs(g.dx) / g.w, o = g.open ? !(f > .25 || v > .3) : f > .25 || v < -.3; g = null; const m = $('menu'), c = $('scrim'); m.classList.remove('drag'); c.classList.remove('drag'); mo = o; m.classList.toggle('on', o); c.classList.toggle('on', o); m.setAttribute('aria-hidden', String(!o)); requestAnimationFrame(() => { m.style.transform = c.style.opacity = ''; }); };
    D.addEventListener('touchstart', e => { if (e.touches.length === 1) start(e.touches[0].clientX, e.touches[0].clientY, e.target); else g = null; }, { passive: true }); D.addEventListener('touchmove', e => { if (g) move(e.touches[0].clientX, e.touches[0].clientY, e); }, { passive: false }); D.addEventListener('touchend', end); D.addEventListener('touchcancel', end);
    if (/swipetest/.test(location.search)) { D.addEventListener('mousedown', e => start(e.clientX, e.clientY, e.target)); D.addEventListener('mousemove', e => { if (g && e.buttons) move(e.clientX, e.clientY, e); }); D.addEventListener('mouseup', end); }
  })();

  /* ---------- المظهر ---------- */
  U.BGS = [['silk', 'حرير'], ['aurora', 'شفق'], ['night', 'ليل'], ['dunes', 'كثبان'], ['plain', 'سادة']]; const SKY = { night: 'transparent', dawn: 'hsl(330 80% 62%/.5)', day: 'hsl(210 90% 62%/.42)', gold: 'hsl(36 95% 60%/.46)', dusk: 'hsl(14 90% 60%/.5)' };
  U.look = () => { const bg = U.pref('bg', 'silk'), ah = +U.pref('ah', 258), r = D.documentElement; if (S.ready || S.mirror) { U.raw('bg', bg); U.raw('ah', String(ah)); } window.osaiTheme(); r.style.setProperty('--sky', U.pref('sky', true) ? SKY[U.phase()] : 'transparent'); };
  /* ---------- العمل بلا إنترنت والتحديثات ---------- */
  U.build = (/[?&]v=(\d+)/.exec((D.currentScript || {}).src || '') || [])[1] || '';
  const worker = () => {
    const N = navigator.serviceWorker; if (!N || location.protocol === 'file:') return; let asked = false;
    N.register('sw.js').then(r => {
      const skip = () => { if (r.waiting) r.waiting.postMessage('skip'); };
      D.addEventListener('visibilitychange', () => { if (D.hidden) skip(); else r.update().catch(() => {}); });
      /* التطبيق مفتوح من مدة ونزلت نسخة أحدث: نعرضها ولا نفرضها */
      r.addEventListener('updatefound', () => { const w = r.installing; if (!w || !N.controller) return; w.addEventListener('statechange', () => { if (w.state !== 'installed') return; fetch('./', { cache: 'no-store' }).then(q => q.text()).then(t => { const m = /app\.js\?v=(\d+)/.exec(t); if (m && U.build && m[1] !== U.build) U.toast('نسخة جديدة من OSAI جاهزة', 'حدّث الآن', () => { asked = true; skip(); setTimeout(() => location.reload(), 3000); }); }).catch(() => {}); }); });
    }).catch(() => {});
    N.addEventListener('controllerchange', () => { if (asked) location.reload(); });
  };
  /* ---------- التشغيل ---------- */
  U.start = () => {
    addEventListener('load', worker); U.pushBoot(); U._w = wide(); U.look(); U.boot(); U.fload().then(() => U.render()); U.applyFocus(); U.lock();
    let lt = T(), ph = U.phase(); setInterval(() => { U.tick(); if (lt !== T() || ph !== U.phase()) { lt = T(); ph = U.phase(); U.look(); U.render(); } const f = U.ls('focus', null); if (f && f.until <= Date.now()) { U.applyFocus(); U.render(); } }, 20000);
    /* روابط الاختصارات والمشاركة وسيري: تفتح المدخل بالنص جاهزًا، والحفظ بضغطتك دائمًا */
    const q = new URLSearchParams(location.search), txt = [q.get('add'), q.get('title'), q.get('text'), q.get('url')].filter(Boolean).join(' ').slice(0, 2000), act = q.get('do');
    if (txt || act) { history.replaceState(null, '', location.pathname + (q.has('swipetest') ? '?swipetest' : '')); const w = setInterval(() => { if (!S.ready && !S.mirror) return; clearInterval(w); if (act && act.slice(0, 3) === 'go-' && U.V[act.slice(3)]) U.go(act.slice(3)); else if (act && U.K[act]) U.new(act); else U.omni('type', txt); }, 120); }
    D.addEventListener('visibilitychange', () => { if (!D.hidden) { U.look(); U.tick(); U.render(); } }); addEventListener('online', () => U.render()); addEventListener('offline', () => U.render()); let first = true; const r0 = U.render; U.render = f => { if (first && (S.ready || S.mirror)) { first = false; U.look(); } return r0(f); };
  };
})();
