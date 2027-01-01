/* OSAI ui: أدوات الواجهة. كل نص يكتبه المستخدم يدخل بالخاصية u كنص خام، فلا يُفسَّر كـ HTML أبدًا. */
(function () {
  'use strict';
  const D = document, U = window.OS = { ver: '3.2', V: {}, X: {} }, O = window.OSAI, P = window.OSAI3;
  U.$ = id => D.getElementById(id);
  U.lang = (() => { try { return localStorage.getItem('osai:lang') || 'ar'; } catch (e) { return 'ar'; } })();
  /* الترجمة: النص العربي هو المفتاح. {0} {1} لأجزاء متغيرة */
  U.EN = {};
  U.t = (s, ...a) => { let r = U.lang === 'en' && U.EN[s] || s; return a.length ? r.replace(/\{(\d)\}/g, (m, i) => a[i]) : r; };

  const put = (n, k) => { if (k == null || k === false || k === '') return; if (Array.isArray(k)) { k.forEach(x => put(n, x)); return; } n.append(k.nodeType ? k : D.createTextNode(typeof k === 'string' ? U.t(k) : String(k))); };
  const h = U.h = (tag, p, ...kids) => {
    const m = tag.split('.'), n = D.createElement(m[0] || 'div'); if (m.length > 1) n.className = m.slice(1).join(' ');
    if (p != null && (typeof p !== 'object' || p.nodeType || Array.isArray(p))) { kids.unshift(p); p = null; }
    for (const k in p || {}) {
      const v = p[k]; if (v == null || v === false) continue;
      if (k === 'u') { n.textContent = v; n.dir = 'auto'; } else if (k === 'class') n.className += (n.className ? ' ' : '') + v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else if (k === 'css') n.style.cssText = v; else if (k === 'val') n.value = v;
      else if (k === 'label') n.setAttribute('aria-label', U.t(v)); else if (k === 'ph') n.placeholder = U.t(v); else n.setAttribute(k, v === true ? '' : v);
    }
    if (n.tagName === 'BUTTON' && !n.hasAttribute('type')) n.type = 'button';
    put(n, kids); return n;
  };
  U.svg = s => { const t = D.createElement('template'); t.innerHTML = s; return t.content.firstChild; };

  /* ---------- الأيقونات ---------- */
  const I = U.I = {
    day: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7"/>',
    tasks: '<rect x="3.5" y="3.5" width="17" height="17" rx="5.5"/><path d="M8.3 12.3l2.6 2.6 4.8-5.4"/>', cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="4.5"/><path d="M8 3v4M16 3v4M3.5 10.2h17"/>',
    all: '<rect x="3.8" y="3.8" width="6.9" height="6.9" rx="2.4"/><rect x="13.3" y="3.8" width="6.9" height="6.9" rx="2.4"/><rect x="3.8" y="13.3" width="6.9" height="6.9" rx="2.4"/><rect x="13.3" y="13.3" width="6.9" height="6.9" rx="3.45"/>',
    mic: '<rect x="9" y="3" width="6" height="11.5" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>', inbox: '<path d="M3.5 13.5l2.8-8h11.4l2.8 8v4.5a2.5 2.5 0 0 1-2.5 2.5H6A2.5 2.5 0 0 1 3.5 18z"/><path d="M3.5 13.5h4.7l1.2 2.7h5.2l1.2-2.7h4.7"/>',
    goals: '<circle cx="12" cy="12" r="8.7"/><circle cx="12" cy="12" r="4.6"/><path d="M12 12h.01"/>', health: '<path d="M12 20.5S3.5 15.3 3.5 9.3A4.7 4.7 0 0 1 12 6.6a4.7 4.7 0 0 1 8.5 2.7c0 6-8.5 11.2-8.5 11.2z"/>',
    worship: '<path d="M12 7.2C10.3 5.7 7.7 5.2 4 5.4v13c3.7-.2 6.3.3 8 1.8 1.7-1.5 4.3-2 8-1.8v-13c-3.7-.2-6.3.3-8 1.8zM12 7.2v13"/>', learn: '<path d="M2.8 9.3L12 5l9.2 4.3L12 13.6z"/><path d="M6.5 11.2v5c1.7 1.6 3.5 2.3 5.5 2.3s3.8-.7 5.5-2.3v-5M21.2 9.3v5.2"/>',
    home: '<path d="M3.8 11.3L12 4l8.2 7.3v7.2a2 2 0 0 1-2 2H5.8a2 2 0 0 1-2-2z"/><path d="M9.5 20.3v-5.8h5v5.8"/>', money: '<rect x="3" y="6" width="18" height="13.5" rx="4"/><path d="M3 10.3h18M15.5 15.3h2.3"/>',
    buy: '<path d="M5.5 8h13l1 10.2a2.2 2.2 0 0 1-2.2 2.3H6.7a2.2 2.2 0 0 1-2.2-2.3z"/><path d="M8.8 10.5V7.3a3.2 3.2 0 0 1 6.4 0v3.2"/>', projects: '<path d="M3.5 7.3a2.3 2.3 0 0 1 2.3-2.3h3.5l2.3 2.5h6.6a2.3 2.3 0 0 1 2.3 2.3v7.4a2.3 2.3 0 0 1-2.3 2.3H5.8a2.3 2.3 0 0 1-2.3-2.3z"/>',
    jobs: '<rect x="3.3" y="7.3" width="17.4" height="12.7" rx="3.5"/><path d="M9 7.3V6a1.7 1.7 0 0 1 1.7-1.7h2.6A1.7 1.7 0 0 1 15 6v1.3M3.3 12.7h17.4M12 12v2"/>', mail: '<rect x="3.3" y="5.3" width="17.4" height="13.4" rx="3.8"/><path d="M4.5 8l7.5 5.3L19.5 8"/>',
    follow: '<circle cx="12" cy="12" r="8.7"/><path d="M12 7.3V12l3.2 2"/>', news: '<path d="M4 6.8A1.8 1.8 0 0 1 5.8 5h9.4A1.8 1.8 0 0 1 17 6.8V19H6.5A2.5 2.5 0 0 1 4 16.5zM17 10h1.5A1.5 1.5 0 0 1 20 11.5v5.7A1.8 1.8 0 0 1 18.2 19H17M7.3 9h6.4M7.3 12.3h6.4M7.3 15.5h3.5"/>',
    files: '<path d="M6 5.3A1.8 1.8 0 0 1 7.8 3.5h5.7L18 8v10.7a1.8 1.8 0 0 1-1.8 1.8H7.8A1.8 1.8 0 0 1 6 18.7z"/><path d="M13.3 3.7V8.3H18M9.3 12.5h5.4M9.3 15.8h3.7"/>', memory: '<path d="M9.5 18.5h5M10.3 21h3.4M12 3a6.3 6.3 0 0 0-3.8 11.3c.8.6 1.3 1.3 1.3 2.2h5c0-.9.5-1.6 1.3-2.2A6.3 6.3 0 0 0 12 3z"/>',
    reports: '<path d="M4.5 20V11.5M9.5 20V5M14.5 20v-6.5M19.5 20V8"/>', routine: '<path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 0 1-13.7 5.6L4 15.5M4 20v-4.5h4.5"/>',
    assistant: '<path d="M12 3.5l2 5.3a2 2 0 0 0 1.2 1.2l5.3 2-5.3 2a2 2 0 0 0-1.2 1.2l-2 5.3-2-5.3a2 2 0 0 0-1.2-1.2l-5.3-2 5.3-2A2 2 0 0 0 10 8.8z"/>', focus: '<circle cx="12" cy="12.5" r="7.8"/><path d="M12 8.5v4l2.5 1.5M9.5 2.8h5"/>',
    log: '<path d="M4 6.5h16M4 12h16M4 17.5h9"/>', settings: '<path d="M4 7.5h8.5M17.5 7.5H20M4 16.5h2.5M11.5 16.5H20"/><circle cx="15" cy="7.5" r="2.4"/><circle cx="9" cy="16.5" r="2.4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', x: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>', check: '<path d="M5 12.8l4.5 4.5L19 7.3"/>', next: '<path d="M14.5 5.5L8 12l6.5 6.5"/>', back: '<path d="M9.5 5.5L16 12l-6.5 6.5"/>', down: '<path d="M6 9.5l6 6 6-6"/>', up: '<path d="M6 14.5l6-6 6 6"/>',
    search: '<circle cx="11" cy="11" r="6.7"/><path d="M19.5 19.5l-3.7-3.7"/>', send: '<path d="M12 19V5.5M6 11l6-6 6 6"/>', more: '<path d="M6 12h.01M12 12h.01M18 12h.01" stroke-width="3"/>', edit: '<path d="M5 19l.9-3.8L16.3 4.8a1.8 1.8 0 0 1 2.6 0l.3.3a1.8 1.8 0 0 1 0 2.6L8.8 18.1z"/>',
    trash: '<path d="M4.5 7h15M9.3 7V4.8h5.4V7M6.5 7l.9 11.7a1.8 1.8 0 0 0 1.8 1.6h5.6a1.8 1.8 0 0 0 1.8-1.6L17.5 7"/>', undo: '<path d="M8.5 5L4.5 9l4 4M4.5 9h9a5.5 5.5 0 0 1 0 11H10"/>', bell: '<path d="M6 10.5a6 6 0 0 1 12 0c0 5 2 6.5 2 6.5H4s2-1.5 2-6.5zM10 20.3h4"/>', lock: '<rect x="5" y="10.5" width="14" height="10" rx="3.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1"/>', clip: '<path d="M19 11.5l-7.3 7.3a4.3 4.3 0 0 1-6.1-6.1L13 5.3a2.9 2.9 0 0 1 4.1 4.1l-7.2 7.2a1.4 1.4 0 0 1-2-2l6.6-6.6"/>', user: '<circle cx="12" cy="8.3" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>',
    cloud: '<path d="M7.3 18.5a4.3 4.3 0 0 1-.5-8.6 5.7 5.7 0 0 1 11 1 3.9 3.9 0 0 1-.6 7.6z"/>', palette: '<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.3 0 1.8-.9 1.5-1.9-.5-1.5.4-2.6 2-2.6h1.8a3.2 3.2 0 0 0 3.2-3.3c0-5-3.8-9.2-8.5-9.2z"/><path d="M8 11.5h.01M11.5 8h.01M15.5 9.5h.01" stroke-width="2.8"/>', shield: '<path d="M12 3.3l7 2.7v5.5c0 4.5-2.9 7.7-7 9.2-4.1-1.5-7-4.7-7-9.2V6z"/>',
    info: '<circle cx="12" cy="12" r="8.7"/><path d="M12 11.3v4.7M12 8h.01"/>', out: '<path d="M10 4.5H6.5A2 2 0 0 0 4.5 6.5v11a2 2 0 0 0 2 2H10M15 8.5l4 3.5-4 3.5M19 12H9.5"/>', eye: '<path d="M2.8 12S6 5.8 12 5.8 21.2 12 21.2 12 18 18.2 12 18.2 2.8 12 2.8 12z"/><circle cx="12" cy="12" r="2.7"/>', eyeoff: '<path d="M4 4l16 16M9.8 6c.7-.1 1.4-.2 2.2-.2 6 0 9.2 6.2 9.2 6.2a16 16 0 0 1-2.8 3.5M6.2 7.8A15.5 15.5 0 0 0 2.8 12S6 18.2 12 18.2c1.4 0 2.7-.3 3.8-.8"/>',
    play: '<path d="M8 5.5v13l10.5-6.5z"/>', pause: '<path d="M8.5 5.5v13M15.5 5.5v13"/>', speak: '<path d="M4.5 9.8v4.4h3L12 18V6L7.5 9.8zM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>', moon: '<path d="M20 14.5A8.3 8.3 0 0 1 9.5 4a8.3 8.3 0 1 0 10.5 10.5z"/>', water: '<path d="M12 3.5s6.3 6.6 6.3 11a6.3 6.3 0 0 1-12.6 0c0-4.4 6.3-11 6.3-11z"/>',
    food: '<path d="M7 3.5v7M4.5 3.5v4A2.5 2.5 0 0 0 7 10a2.5 2.5 0 0 0 2.5-2.5v-4M7 10.5v10M17 20.5v-7h-2.8c0-5.5 1-8.5 2.8-10z"/>', gym: '<path d="M4 9.5v5M7 7v10M17 7v10M20 9.5v5M7 12h10"/>', walk: '<path d="M5 19V9.5M10 19V5M15 19v-7M20 19V8"/>', scale: '<rect x="4" y="4" width="16" height="16" rx="5"/><path d="M8.5 9.5a5 5 0 0 1 7 0L13 12"/>',
    flame: '<path d="M12 3.3c.8 4 5.5 5.3 5.5 10.5a5.5 5.5 0 0 1-11 0c0-2.3 1.2-3.7 2.3-4.7.3 1.6.9 2.3 1.8 2.8C10.3 8.8 10.5 6 12 3.3z"/>', alert: '<path d="M12 4l9 15.5H3z"/><path d="M12 10v4M12 16.8h.01"/>', star: '<path d="M12 3.8l2.5 5.1 5.7.8-4.1 4 1 5.6-5.1-2.7-5.1 2.7 1-5.6-4.1-4 5.7-.8z"/>', plane: '<path d="M3.5 13l17-8.5-5.5 16-3.5-6z"/>',
    car: '<path d="M5 13l1.7-5A2 2 0 0 1 8.6 6.7h6.8A2 2 0 0 1 17.3 8L19 13M4 13h16v5H4zM7 18v1.5M17 18v1.5M7.5 15.5h.01M16.5 15.5h.01"/>', camera: '<path d="M4 9a2 2 0 0 1 2-2h2l1.3-2h5.4L16 7h2a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="3.3"/>', game: '<path d="M7.5 7.5h9a4.5 4.5 0 0 1 4.3 5.8l-.8 2.8a2.3 2.3 0 0 1-4 .8L14.5 15h-5L8 16.9a2.3 2.3 0 0 1-4-.8l-.8-2.8a4.5 4.5 0 0 1 4.3-5.8zM8 10.5v2.5M6.7 11.8h2.6M16 11h.01M17.3 12.8h.01"/>',
    gift: '<rect x="4" y="9" width="16" height="4" rx="1.3"/><path d="M5.5 13v7h13v-7M12 9v11M12 9S8 9 8 6.5a2 2 0 0 1 4 0zM12 9s4 0 4-2.5a2 2 0 0 0-4 0z"/>', gold: '<path d="M8.5 5h7l2 5h-11zM4.5 13h6l1.5 6H3zM13.5 13h6l1.5 6h-9"/>', phone: '<path d="M6.5 4h3l1.3 4-2 1.5a11 11 0 0 0 5.7 5.7l1.5-2 4 1.3v3a2 2 0 0 1-2.2 2A15.5 15.5 0 0 1 4.5 6.2 2 2 0 0 1 6.5 4z"/>', pin: '<path d="M12 21s-6.5-5.6-6.5-10.7a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z"/><circle cx="12" cy="10.3" r="2.3"/>',
    repeat: '<path d="M17 3.5l3 3-3 3M4 11.5v-1a4 4 0 0 1 4-4h12M7 20.5l-3-3 3-3M20 12.5v1a4 4 0 0 1-4 4H4"/>', kb: '<rect x="3" y="6.5" width="18" height="11" rx="3"/><path d="M7 10.3h.01M10.3 10.3h.01M13.7 10.3h.01M17 10.3h.01M8.5 14h7" stroke-width="2.1"/>', graph: '<circle cx="12" cy="5.5" r="2.2"/><circle cx="5.5" cy="17.5" r="2.2"/><circle cx="18.5" cy="17.5" r="2.2"/><path d="M11 7.5L6.5 15.5M13 7.5l4.5 8M7.7 17.5h8.6"/>', drag: '<path d="M5 9h14M5 15h14"/>', copy: '<rect x="8.5" y="8.5" width="11.5" height="11.5" rx="3"/><path d="M15.5 8.5V7a3 3 0 0 0-3-3H7a3 3 0 0 0-3 3v5.5a3 3 0 0 0 3 3h1.5"/>',
    tasbih: '<circle cx="12" cy="10.5" r="7" stroke-dasharray="1.5 3.4" stroke-width="3"/><path d="M12 17.5v3.8"/>', tools: '<path d="M14.5 6.5a4 4 0 0 1 5-3.2l-2.5 2.5.8 2 2 .8 2.5-2.5a4 4 0 0 1-5.3 4.6L9 18.7A2.3 2.3 0 0 1 5.7 15.4l7.9-7.9"/>', sun2: '<path d="M4 17h16M7 20.5h10M12 4v2.5M5.5 8.5l1.6 1.4M18.5 8.5l-1.6 1.4"/><path d="M7.5 17a4.5 4.5 0 0 1 9 0"/>'
  };
  const ic = U.ic = (k, s) => U.svg(`<svg class="ic" viewBox="0 0 24 24" width="${s || 22}" height="${s || 22}" aria-hidden="true">${I[k] || I.star}</svg>`);
  U.fl = (k, s) => { const n = ic(k, s); n.classList.add('fl'); return n; };
  U.chev = () => ic(D.documentElement.dir === 'ltr' ? 'back' : 'next', 17);
  U.ico = (k, hue, c) => h('span.ico' + (c ? '.' + c : ''), { css: '--h:' + hue, 'aria-hidden': 'true' }, ic(k, c === 'lg' ? 26 : 20));
  U.LOGO = '<svg viewBox="0 0 130 36" role="img" aria-label="OSAI" fill="none" stroke="currentColor" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="17" cy="18" rx="14" ry="14.5"/><path d="M64 7C58 2 43 3 43 11c0 8 21 5 21 14 0 9-17 9-22 4M78 34L96 4l18 30M127 3v30"/><path d="M96 22l5 8.5H91z" style="fill:var(--ac);stroke:none"/></svg>';

  /* ---------- التاريخ والأرقام ---------- */
  const LC = () => U.lang === 'en' ? 'en-GB' : 'ar-EG-u-nu-latn', FM = {}, fmt = (k, o) => FM[k + U.lang] || (FM[k + U.lang] = new Intl.DateTimeFormat(LC(), o));
  const dt = s => { const p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2], 12); };
  U.today = () => O.ymd(new Date()); U.now = () => new Date().toISOString(); U.dt = dt;
  U.wd = (d, short) => fmt(short ? 'wds' : 'wd', { weekday: short ? 'short' : 'long' }).format(typeof d === 'string' ? dt(d) : d);
  U.day = s => { if (!s) return ''; const T = U.today(), n = P.diff(T, s); if (n === 0) return U.t('اليوم'); if (n === 1) return U.t('بكرة'); if (n === -1) return U.t('أمس'); if (n > 1 && n < 7) return U.wd(s); return s.slice(0, 4) === T.slice(0, 4) || Math.abs(n) < 150 ? fmt('dm', { day: 'numeric', month: 'long' }).format(dt(s)) : fmt('dmy', { day: 'numeric', month: 'long', year: 'numeric' }).format(dt(s)); };
  U.full = s => fmt('full', { weekday: 'long', day: 'numeric', month: 'long' }).format(dt(s));
  U.long = s => fmt('long', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(dt(s));
  U.month = s => fmt('my', { month: 'long', year: 'numeric' }).format(dt(s.slice(0, 7) + '-01'));
  U.mname = m => fmt('m', { month: 'long' }).format(new Date(2026, m - 1, 5));
  U.time = t => { if (!t) return ''; if (U.pref && U.pref('h24')) return t; const H = +t.slice(0, 2), m = t.slice(3); return (H % 12 || 12) + ':' + m + ' ' + (U.lang === 'en' ? (H < 12 ? 'AM' : 'PM') : (H < 12 ? 'ص' : 'م')); };
  U.stamp = iso => { const d = new Date(iso); return isNaN(d) ? '' : U.day(O.ymd(d)) + ' ' + U.time(d.toTimeString().slice(0, 5)); };
  U.ago = ms => { const m = Math.round((Date.now() - ms) / 6e4); return m < 1 ? U.t('الآن') : m < 60 ? U.t('قبل {0} د', m) : m < 1440 ? U.t('قبل {0} س', Math.round(m / 60)) : U.t('قبل {0} يوم', Math.round(m / 1440)); };
  const NF = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }); U.num = n => NF.format(n);
  U.cur = () => (U.pref && U.pref('cur')) || 'ج.م'; U.money = n => U.num(n) + ' ' + U.cur();
  U.hijri = d => { const q = P.hijri(d, +(U.pref('hijri') || 0)); return q ? q.d + ' ' + P.HMONTHS[q.m - 1] + ' ' + q.y : ''; };
  U.name = (list, k) => { const r = list.find(x => x[0] === k); return r ? U.t(r[1]) : ''; };

  /* ---------- مكوّنات ---------- */
  U.btn = (t, fn, c, i) => h('button.btn' + (c ? '.' + c.split(' ').join('.') : ''), { onclick: fn }, i && ic(i, 19), t);
  U.hd = (t, more, fn, ct) => h('div.hd', h('h2', t), ct != null && h('span.ct', ct), more && h('button.more', { onclick: fn }, more));
  U.list = (...k) => { const l = h('div.list', ...k); return l.childNodes.length ? l : null; };
  U.card = (...k) => h('div.card', ...k);
  U.empty = (i, hue, t, b) => h('div.empty', U.ico(i, hue), h('p', t), b);
  U.seg = (opts, cur, fn, label) => h('div.seg', { role: 'group', label: label || 'العرض' }, opts.map(o => h('button', { 'aria-pressed': String(o[0] === cur), onclick: () => fn(o[0]) }, o[1], o[2] ? h('small', o[2]) : null)));
  U.chips = (opts, cur, fn, label, wrap) => h('div.chips' + (wrap ? '.wrap' : ''), { role: 'group', label }, opts.map(o => h('button.chip', { 'aria-pressed': String(Array.isArray(cur) ? cur.includes(o[0]) : o[0] === cur), onclick: () => fn(o[0]) }, o[2] && ic(o[2], 16), o[1])));
  /* صف موحّد: {ic,hue,lead,u (نص المستخدم),t (نص ثابت),s (تفاصيل),end,on,cls} */
  U.row = r => {
    const ss = (r.s || []).filter(Boolean), body = [r.u != null ? h('span.tt', { u: r.u }) : h('span.tt', r.t), ss.length ? h('span.ss', ss.map(x => x.nodeType ? x : h('span', x))) : null, r.sub];
    const lead = r.lead || (r.ic ? U.ico(r.ic, r.hue) : null), end = r.end || (r.on && !r.lead && r.chev !== false ? U.chev() : null);
    if (r.on && !r.lead && !r.split) return h('button.row' + (r.cls ? '.' + r.cls : ''), { onclick: r.on, label: r.label }, lead, h('span.tx', body), end && h('span.end', end));
    return h('div.row' + (r.cls ? '.' + r.cls : ''), lead, r.on ? h('button.tx', { onclick: r.on }, body) : h('span.tx', body), end && h('span.end', end));
  };
  U.sp = (t, c) => h('span', { class: c, u: t }); U.txt = (t, c) => h('span', { class: c }, t);
  U.chk = (on, fn, o) => h('button.chk' + (o && o.c ? '.' + o.c : ''), { role: 'checkbox', 'aria-checked': String(!!on), label: o && o.label || 'تم', onclick: e => { e.stopPropagation(); const b = e.currentTarget; if (b.getAttribute('aria-checked') !== 'true') { b.setAttribute('aria-checked', 'true'); try { navigator.vibrate && navigator.vibrate(8); } catch (x) {} setTimeout(fn, 190); } else fn(); } }, h('i', ic('check', 15)));
  U.sw = (t, on, fn, sub, i, hue) => { const b = h('button.sw', { role: 'switch', 'aria-checked': String(!!on), onclick: () => { const v = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', String(v)); fn(v); } }, i && U.ico(i, hue), h('span.tx', h('span.tt', t), sub && h('span.sm', { css: 'display:block' }, sub)), h('i')); return b; };
  U.pb = (v, max, hue, over) => h('span.pb' + (over ? '.over' : ''), { css: '--h:' + hue, role: 'progressbar', 'aria-valuenow': Math.round(v), 'aria-valuemax': max }, h('i', { css: 'width:' + Math.min(100, max ? v * 100 / max : 0) + '%' }));
  U.ring = (v, max, hue, size, mid, w) => { const s = size || 56, k = w || 6, r = (s - k) / 2, c = 2 * Math.PI * r, p = max ? Math.min(1, v / max) : 0; return h('span.ringw', { css: '--h:' + hue }, U.svg(`<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" aria-hidden="true"><circle class="bgc" cx="${s / 2}" cy="${s / 2}" r="${r}" stroke-width="${k}"/>${p > 0 ? `<circle class="fg" cx="${s / 2}" cy="${s / 2}" r="${r}" stroke-width="${k}" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - p)}" transform="rotate(-90 ${s / 2} ${s / 2})"/>` : ''}</svg>`), h('div', mid)); };
  U.stat = (v, t, on, c) => h(on ? 'button.stat' : 'div.stat', { onclick: on }, h('b', { class: c }, v), h('span', t));
  U.stats = l => h('div.stats', l.filter(Boolean));
  /* أعمدة: [{l:التسمية, v:القيمة, v2, t:النص}] */
  U.cols = (list, hue, label) => { const mx = Math.max(1, ...list.map(x => Math.max(x.v, x.v2 || 0))); return h('div.cols', { role: 'img', label: label + ': ' + list.map(x => x.l + ' ' + (x.t || x.v)).join('، '), css: '--h:' + hue }, list.map(x => h('div', x.v ? h('small.v', { u: x.t || U.num(x.v) }) : null, x.v2 != null ? h('div.pr', h('div.b.b2', { css: 'height:' + x.v2 * 100 / mx + '%' }), h('div.b', { css: 'height:' + x.v * 100 / mx + '%' })) : h('div.b' + (x.v ? '' : '.z'), { css: 'height:' + x.v * 78 / mx + '%' }), h('small', { u: x.l })))); };
  /* خط اتجاه بنقطة أخيرة */
  U.line = (vs, hue, label) => { if (vs.length < 2) return null; const W = 320, H = 92, lo = Math.min(...vs), hi = Math.max(...vs), sp = hi - lo || 1, rtl = D.documentElement.dir !== 'ltr', pt = vs.map((v, i) => { const x = 8 + i * (W - 16) / (vs.length - 1); return [rtl ? W - x : x, H - 12 - (v - lo) * (H - 26) / sp]; }), p = pt.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' L'), e = pt[pt.length - 1], id = 'g' + Math.random().toString(36).slice(2, 8); return h('div', { css: '--h:' + hue, role: 'img', label }, U.svg(`<svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="hsl(${hue} 80% 66%)" stop-opacity=".34"/><stop offset="1" stop-color="hsl(${hue} 80% 66%)" stop-opacity="0"/></linearGradient></defs><path d="M${p} L${e[0]} ${H} L${pt[0][0]} ${H} Z" fill="url(#${id})"/><path d="M${p}" fill="none" stroke="hsl(${hue} 80% 68%)" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${e[0]}" cy="${e[1]}" r="4.6" fill="hsl(${hue} 90% 78%)"/></svg>`)); };

  /* ---------- الورقة السفلية ---------- */
  const stack = U.sheets = [];
  U.sheet = o => {
    const d = h('dialog.sheet' + (o.cls ? '.' + o.cls : ''), { label: o.label || (typeof o.title === 'string' ? o.title : 'نافذة') }), body = h('div.sh-b'), foot = h('div.sh-f');
    const ttl = h('h2', o.u != null ? { u: o.u } : {}, o.u != null ? null : o.title), head = h('div.sh-h', o.icon && U.ico(o.icon, o.hue), ttl, o.tools, h('button.ib', { label: 'إغلاق', onclick: () => api.close() }, ic('x', 20)));
    let closed = false;
    const api = { el: d, body, foot, ttl,
      set(b, f) { const y = body.scrollTop; body.replaceChildren(); put(body, b); foot.replaceChildren(); put(foot, f || []); foot.hidden = !foot.childNodes.length; body.scrollTop = y; return api; },
      close(force) { if (closed) return; if (!force && o.guard && o.guard(api) === false) return; closed = true; stack.splice(stack.indexOf(api), 1); d.style.removeProperty('--dy'); d.classList.remove('on', 'drag'); const end = () => { try { d.close(); } catch (e) {} const t = d.querySelector('#toast'); if (t) (stack.length ? stack[stack.length - 1].el : D.body).append(t); d.remove(); if (!stack.length) D.documentElement.style.overflow = ''; }; setTimeout(end, matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 290); if (o.onclose) o.onclose(); } };
    d.append(head, body, foot); D.body.append(d); d.showModal ? d.showModal() : d.setAttribute('open', ''); stack.push(api); D.documentElement.style.overflow = 'hidden';
    d.addEventListener('cancel', e => { e.preventDefault(); api.close(); });
    d.addEventListener('pointerdown', e => { if (e.target === d) { const r = d.getBoundingClientRect(); if (e.clientY < r.top || e.clientX < r.left || e.clientX > r.right || e.clientY > r.bottom) { d._bk = 1; } } });
    d.addEventListener('click', e => { if (d._bk && e.target === d) { d._bk = 0; api.close(); } });
    /* سحب المقبض لأسفل يغلق */
    let y0 = null, dy = 0, t0 = 0; const mv = y => { dy = Math.max(0, y - y0); d.style.setProperty('--dy', dy + 'px'); };
    head.addEventListener('touchstart', e => { if (e.target.closest('button')) return; y0 = e.touches[0].clientY; dy = 0; t0 = Date.now(); d.classList.add('drag'); }, { passive: true });
    head.addEventListener('touchmove', e => { if (y0 != null) { if (e.cancelable) e.preventDefault(); mv(e.touches[0].clientY); } }, { passive: false });
    const up = () => { if (y0 == null) return; y0 = null; d.classList.remove('drag'); if (dy > 110 || dy / Math.max(1, Date.now() - t0) > .6) api.close(); else d.style.removeProperty('--dy'); };
    head.addEventListener('touchend', up); head.addEventListener('touchcancel', up);
    api.set(o.body, o.foot); void d.offsetHeight; d.classList.add('on');
    const af = d.querySelector('[autofocus]'); if (af) af.focus({ preventScroll: true }); else { ttl.tabIndex = -1; ttl.style.outline = 'none'; ttl.focus({ preventScroll: true }); }
    return api;
  };
  U.confirm = (q, yes, fn, o) => { const s = U.sheet({ title: o && o.title || 'تأكيد', body: h('p', { css: 'padding:2px 4px 8px' }, q), foot: [U.btn(o && o.no || 'إلغاء', () => { s.close(1); if (o && o.onno) o.onno(); }), U.btn(yes, () => { s.close(1); fn(); }, o && o.bad ? 'pri dan2' : 'pri')] }); if (o && o.bad) s.foot.lastChild.style.cssText = 'background:#c8344e;color:#fff'; return s; };
  /* قائمة خيارات: [{t,ic,hue,s,on,bad}] */
  U.menu = (title, items) => { const s = U.sheet({ title, body: U.list(items.filter(Boolean).map(m => U.row({ ic: m.ic, hue: m.bad ? 350 : m.hue || 258, t: m.t, u: m.u, s: m.s ? [m.s] : [], chev: false, on: () => { s.close(1); m.on(); } }))) }); return s; };
  U.pick = (title, opts, cur, fn) => { const s = U.sheet({ title, body: U.list(opts.map(o => U.row({ u: U.t(o[1]), chev: false, end: o[0] === cur ? ic('check', 19) : null, on: () => { s.close(1); fn(o[0]); } }))) }); return s; };

  /* ---------- الإشعار مع التراجع ---------- */
  let tt; U.toast = (msg, act, fn) => { clearTimeout(tt); let b = U.$('toast'); const host = stack.length ? stack[stack.length - 1].el : D.body; if (b.parentNode !== host) host.append(b); const n = h('div.tst', { role: 'status' }, h('span', { u: U.t(msg) }), act && h('button', { onclick: () => { b.replaceChildren(); fn(); } }, act)); b.replaceChildren(n); tt = setTimeout(() => b.replaceChildren(), act ? 6500 : 4200); };
  U.copy = (t, ok) => { const fb = () => { const a = h('textarea', { val: t, css: 'position:fixed;opacity:0' }); (stack.length ? stack[stack.length - 1].el : D.body).append(a); a.select(); let r = false; try { r = D.execCommand('copy'); } catch (e) {} a.remove(); U.toast(r ? ok : 'تعذّر النسخ'); }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(() => U.toast(ok), fb); else fb(); };
  U.share = (name, data, type) => { const b = data instanceof Blob ? data : new Blob([data], { type }), touch = /iPad|iPhone|iPod|Android/.test(navigator.userAgent); try { const f = new File([b], name, { type }); if (touch && navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f], title: name }).catch(() => {}); return; } } catch (e) {} const a = h('a', { href: URL.createObjectURL(b), download: name }); D.body.append(a); a.click(); a.remove(); };
  U.grow = a => { const f = () => { a.style.height = 'auto'; a.style.height = a.scrollHeight + 'px'; }; a.addEventListener('input', f); requestAnimationFrame(f); return a; };

  /* ---------- النماذج: مخطط واحد للإضافة والتعديل ---------- */
  U.fields = (defs, val, on) => {
    const st = Object.assign({}, val), nodes = {}, out = [], more = [], chg = k => { refresh(); if (on) on(st, k); };
    const mk = f => {
      const set = v => { st[f.k] = v; chg(f.k); }, v = st[f.k], id = 'f-' + f.k; let c;
      const inp = (type, extra) => h('input.in', Object.assign({ id, type, val: v == null ? '' : v, ph: f.ph, oninput: e => set(e.target.value) }, extra));
      if (f.y === 'area') c = U.grow(h('textarea.in', { id, dir: 'auto', rows: 3, ph: f.ph, val: v || '', oninput: e => set(e.target.value) }));
      else if (f.y === 'num') c = inp('text', { inputmode: 'decimal', dir: 'ltr', css: 'text-align:start' }); else if (f.y === 'url') c = inp('url', { dir: 'ltr', ph: f.ph || 'https://' }); else if (f.y === 'tel') c = inp('tel', { dir: 'ltr' });
      else if (f.y === 'date') { const i = inp('date', { onchange: e => set(e.target.value) }), q = f.quick === false ? null : h('div.chips.wrap', { css: 'margin-top:8px' }); const pnt = () => { if (q) q.replaceChildren(...(f.opts || [[U.today(), 'اليوم'], [O.addDays(U.today(), 1), 'بكرة'], [O.addDays(U.today(), 7), 'بعد أسبوع'], f.req ? null : ['', 'بلا تاريخ']]).filter(Boolean).map(o => h('button.chip', { 'aria-pressed': String((st[f.k] || '') === o[0]), onclick: () => { i.value = o[0]; set(o[0]); pnt(); } }, o[1]))); }; i.addEventListener('change', pnt); pnt(); c = h('div', i, q); }
      else if (f.y === 'time') c = h('div', { css: 'display:flex;gap:8px' }, inp('time', { onchange: e => set(e.target.value) }), U.btn('بلا', e => { e.currentTarget.parentNode.firstChild.value = ''; set(''); }, 'sl'));
      else if (f.y === 'pick') { const opts = typeof f.o === 'function' ? f.o(st) : f.o; if (opts.length > (f.max || 6)) c = h('select.in', { id, onchange: e => set(e.target.value) }, opts.map(o => h('option', { value: o[0], selected: (v || '') === o[0] }, U.t(o[1])))); else { c = h('div'); const pnt = () => c.replaceChildren(U.chips(opts, st[f.k] || '', x => { if (x === '+') { f.plus(v => { if (!opts.some(q => q[0] === v[0])) opts.splice(-1, 0, v); set(v[0]); pnt(); }); return; } set(x); pnt(); }, f.l, 1)); pnt(); } }
      else if (f.y === 'sw') return h('div.list', { css: 'margin-top:12px' }, U.sw(f.l, v, set, f.s));
      else if (f.y === 'days') { c = h('div'); const cur = () => st[f.k] || [], pnt = () => c.replaceChildren(U.chips([0, 1, 2, 3, 4, 5, 6].map(i => [i, U.wd(new Date(2026, 1, 1 + i, 12)).replace(/^ال/, '')]), cur(), x => { const a = cur().slice(), i = a.indexOf(x); i < 0 ? a.push(x) : a.splice(i, 1); set(a.sort()); pnt(); }, f.l, 1)); pnt(); }
      else if (f.y === 'rem') { c = h('div'); const pnt = () => { const cur = st[f.k] || f.def || []; c.replaceChildren(U.chips([2880, 1440, 180, 60, 15, 0, -30].concat(cur.filter(m => ![2880, 1440, 180, 60, 15, 0, -30].includes(m))).map(m => [m, P.remText(m)]), cur, x => { const a = cur.slice(), i = a.indexOf(x); i < 0 ? a.push(x) : a.splice(i, 1); set(a.sort((p, q) => q - p)); pnt(); }, f.l, 1)); }; pnt(); }
      else if (f.y === 'steps') { c = h('div.list'); const pnt = foc => { const l = st[f.k] || []; c.replaceChildren(...l.map((s, i) => h('div.row', { css: 'min-height:50px;padding-block:3px' }, U.chk(s.done, () => { const a = l.map((q, j) => j === i ? { t: q.t, done: !q.done } : q); set(a); pnt(); }, { label: 'خطوة' }), h('input.tx', { val: s.t, dir: 'auto', css: 'background:none;border:0;outline:0;min-height:42px;font-size:16px', label: 'نص الخطوة', oninput: e => { l[i] = { t: e.target.value, done: s.done }; set(l); } }), h('button.ib', { label: 'احذف الخطوة', css: 'background:none', onclick: () => { set(l.filter((q, j) => j !== i)); pnt(); } }, ic('x', 17))))); const ni = h('input.tx', { ph: f.ph || 'أضف خطوة', dir: 'auto', css: 'background:none;border:0;outline:0;min-height:44px;font-size:16px', onkeydown: e => { if (e.key === 'Enter') { e.preventDefault(); ad(); } }, onblur: () => ad(1) }); const ad = q => { const t = ni.value.trim(); if (!t) return; ni.value = ''; set(l.concat([{ t, done: false }])); pnt(!q); }; c.append(h('div.row', { css: 'min-height:50px;padding-block:3px' }, h('span.chk', { css: 'color:var(--tx3)' }, ic('plus', 19)), ni)); if (foc) ni.focus(); }; pnt(); }
      else if (f.y === 'sug') { const i = inp('text', { dir: 'auto' }), l = (typeof f.o === 'function' ? f.o(st) : f.o) || [], q = h('div.chips', { css: 'margin:8px -18px 0;padding-inline:18px' }), pnt = () => q.replaceChildren(...l.slice(0, 24).map(x => h('button.chip', { 'aria-pressed': String(st[f.k] === x), onclick: () => { const nv = st[f.k] === x ? '' : x; i.value = nv; set(nv); pnt(); } }, h('span', { u: x })))); i.addEventListener('input', pnt); pnt(); c = h('div', i, l.length ? q : null); }
      else if (f.y === 'color') { c = h('div.chips.wrap'); const pnt = () => c.replaceChildren(...[258, 218, 190, 160, 110, 45, 24, 350, 318].map(x => h('button.dotc', { css: '--h:' + x, 'aria-pressed': String((+st[f.k] || 265) === x), label: 'لون', onclick: () => { set(x); pnt(); } }))); pnt(); }
      else if (f.y === 'icon') { c = h('div.chips.wrap'); const pnt = () => c.replaceChildren(...['star', 'plane', 'car', 'camera', 'game', 'gift', 'gym', 'food', 'files', 'phone', 'pin', 'tools', 'flame', 'user', 'goals', 'shield'].map(x => h('button.chip', { 'aria-pressed': String((st[f.k] || 'star') === x), label: x, css: 'padding:8px 12px', onclick: () => { set(x); pnt(); } }, ic(x, 20)))); pnt(); }
      else if (f.y === 'note') return h('p.hint', f.l);
      else c = inp('text', { dir: 'auto', autocomplete: 'off' });
      return h(f.y === 'pick' || f.y === 'days' || f.y === 'rem' || f.y === 'steps' || f.y === 'sug' || f.y === 'date' || f.y === 'color' || f.y === 'icon' ? 'div.fld' : 'label.fld', h('span', f.l), c);
    };
    const refresh = () => defs.forEach(f => { if (f.if && nodes[f.k]) nodes[f.k].hidden = !f.if(st); });
    defs.forEach((f, i) => { const n = nodes[f.k || 'n' + i] = mk(f); (f.more ? more : out).push(n); });
    refresh();
    const box = h('div', out); if (more.length) { const has = defs.some(f => f.more && f.k && !(f.k === 'date' && val.date === U.today()) && val[f.k] != null && val[f.k] !== '' && val[f.k] !== false && !(Array.isArray(val[f.k]) && !val[f.k].length) && val[f.k] !== 'none'); const m = h('div', { hidden: !has }, more); if (has) box.append(m); else box.append(h('button.btn.ln', { css: 'margin-top:10px', onclick: e => { m.hidden = false; e.currentTarget.remove(); } }, ic('down', 18), 'تفاصيل أكثر'), m); }
    return { el: box, st, nodes };
  };
  /* نموذج صغير في ورقة: يرجع القيم إلى fn، والخطأ يظهر كرسالة بلا إغلاق */
  U.ask = (title, defs, val, yes, fn, o) => { const f = U.fields(defs, val || {}), s = U.sheet(Object.assign({ title, body: [o && o.top, f.el, o && o.hint && h('p.hint', o.hint)], foot: [U.btn(yes || 'احفظ', () => { try { if (fn(f.st, s) !== false) s.close(1); } catch (e) { U.toast(e.message); } }, 'pri')] }, o || {})); const i = s.body.querySelector('input.in,textarea.in'); if (i && i.type !== 'date' && !(o && o.nofocus)) setTimeout(() => i.focus(), 60); s.f = f; s.el.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT' && !e.defaultPrevented && !e.isComposing) { e.preventDefault(); s.foot.firstChild.click(); } }); return s; };

  /* لوحة المفاتيح على الجوال: الورقة ترتفع فوقها */
  if (window.visualViewport) { const vv = visualViewport, f = () => D.documentElement.style.setProperty('--kb', Math.max(0, Math.round(innerHeight - vv.height - vv.offsetTop)) + 'px'); vv.addEventListener('resize', f); vv.addEventListener('scroll', f); }
})();
