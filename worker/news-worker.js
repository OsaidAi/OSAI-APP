// OSAI helper - Cloudflare Worker (free plan): news feeds + push reminders.
// News: only the fixed feed list below (or a short Google News search), so it is not an open proxy.
// Push: needs a KV binding named PUSH and a cron trigger "* * * * *". The signing key is created here on first use and never leaves KV.
// No keys or secrets are written in this file.
const VERSION = 31;
const ALLOWED_ORIGINS = ['https://osaidai.github.io'];
const SITE = 'https://osaidai.github.io/OSAI-APP/';
const AR = 'hl=ar&gl=SA&ceid=SA:ar';
const gn = (q) => 'https://news.google.com/rss/search?' + AR + '&q=' + encodeURIComponent(q + ' when:2d');
const topic = (t) => 'https://news.google.com/rss/headlines/section/topic/' + t + '?' + AR;
const FEEDS = {
  top: 'https://news.google.com/rss?' + AR,
  world: topic('WORLD'),
  sports: topic('SPORTS'),
  markets: topic('BUSINESS'),
  tech: topic('TECHNOLOGY'),
  health: topic('HEALTH'),
  science: topic('SCIENCE'),
  games: gn('ألعاب فيديو OR PlayStation OR Xbox OR Nintendo'),
  trends: 'https://trends.google.com/trending/rss?geo=SA'
};

/* ---------- helpers ---------- */
const te = new TextEncoder();
const b64 = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const un64 = (s) => Uint8Array.from(atob(String(s).replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const cat = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
const sha = async (s) => b64(await crypto.subtle.digest('SHA-256', te.encode(s)));
const EC = { name: 'ECDSA', namedCurve: 'P-256' }, DH = { name: 'ECDH', namedCurve: 'P-256' };

/* ---------- Web Push (RFC 8291 + RFC 8292) ---------- */
// Only the real browser push services can be called.
const pushHost = (u) => { try { const x = new URL(u); return x.protocol === 'https:' && /(^|\.)(push\.apple\.com|fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)$/.test(x.hostname); } catch (e) { return false; } };
async function vapid(env, create) {
  let v = await env.PUSH.get('vapid', 'json');
  if (!v && !create) throw new Error('no key');
  if (!v) {
    const k = await crypto.subtle.generateKey(EC, true, ['sign', 'verify']);
    v = { pub: b64(await crypto.subtle.exportKey('raw', k.publicKey)), jwk: await crypto.subtle.exportKey('jwk', k.privateKey) };
    await env.PUSH.put('vapid', JSON.stringify(v));
  }
  return v;
}
async function signer(v) {
  const key = await crypto.subtle.importKey('jwk', v.jwk, EC, false, ['sign']), memo = {};
  return async (endpoint) => {
    const aud = new URL(endpoint).origin;
    if (!memo[aud]) {
      const s = b64(te.encode('{"typ":"JWT","alg":"ES256"}')) + '.' + b64(te.encode(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 43200, sub: SITE })));
      memo[aud] = 'vapid t=' + s + '.' + b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, te.encode(s))) + ', k=' + v.pub;
    }
    return memo[aud];
  };
}
async function hkdf(salt, ikm, info, len) {
  const k = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, k, len * 8));
}
async function seal(sub, text) {
  const ua = un64(sub.keys.p256dh), auth = un64(sub.keys.auth), salt = crypto.getRandomValues(new Uint8Array(16));
  const me = await crypto.subtle.generateKey(DH, true, ['deriveBits']), pub = new Uint8Array(await crypto.subtle.exportKey('raw', me.publicKey));
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: await crypto.subtle.importKey('raw', ua, DH, false, []) }, me.privateKey, 256));
  const ikm = await hkdf(auth, shared, cat(te.encode('WebPush: info\0'), ua, pub), 32);
  const cek = await hkdf(salt, ikm, te.encode('Content-Encoding: aes128gcm\0'), 16), nonce = await hkdf(salt, ikm, te.encode('Content-Encoding: nonce\0'), 12);
  const body = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']), cat(te.encode(text), new Uint8Array([2])));
  return cat(salt, new Uint8Array([0, 0, 16, 0, 65]), pub, new Uint8Array(body));
}
async function send(sign, sub, msg) {
  const r = await fetch(sub.endpoint, { method: 'POST', headers: { Authorization: await sign(sub.endpoint), 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '14400', Urgency: 'high' }, body: await seal(sub, JSON.stringify(msg)) });
  return r.status;
}

/* ---------- reminders: [time in ms, title, body, tag, screen] ---------- */
const clean = (l) => (Array.isArray(l) ? l : []).filter((r) => Array.isArray(r) && Number.isFinite(r[0])).slice(0, 220).map((r) => [r[0], String(r[1] || '').slice(0, 120), String(r[2] || '').slice(0, 400), String(r[3] || '').slice(0, 90), String(r[4] || '').slice(0, 20)]);
const toMsg = (r) => ({ t: r[1], b: r[2], g: r[3], v: r[4] });
const main = async (env) => (await env.PUSH.get('main', 'json')) || { dev: {}, all: [] };

const HELLO = { t: 'OSAI', b: 'وصلك الإشعار. كل شي تمام.', g: 'test', v: 'day' };
async function pushApi(req, env) {
  if (!env || !env.PUSH) return [501, { error: 'kv' }];
  if (req.method === 'GET') return [200, { v: VERSION, key: (await vapid(env, true)).pub, beat: Number(await env.PUSH.get('beat')) || 0 }];
  const raw = await req.text(); if (raw.length > 160000) return [413, { error: 'size' }];
  let q; try { q = JSON.parse(raw); } catch (e) { return [400, { error: 'json' }]; }
  const id = String(q.dev || '').slice(0, 40); if (!/^[\w-]{4,40}$/.test(id) || id === '__proto__' || String(q.k || '').length < 20) return [400, { error: 'args' }];
  // The first device to register owns this worker; the others need the same key, which syncs inside the app.
  const mine = await sha(String(q.k)), own = await env.PUSH.get('own');
  if (own && own !== mine) return [403, { error: 'owner' }];
  const m = await main(env), me = m.dev[id];
  if (q.op === 'off') { if (me) { delete m.dev[id]; if (!Object.keys(m.dev).length) m.all = []; await env.PUSH.put('main', JSON.stringify(m)); } return [200, { ok: 1 }]; }
  if (q.op === 'sync') {
    const s = q.sub; if (!s || !pushHost(s.endpoint) || !s.keys || un64(s.keys.p256dh || '').length !== 65 || un64(s.keys.auth || '').length !== 16) return [400, { error: 'sub' }];
    if (!me && Object.keys(m.dev).length >= 8) return [409, { error: 'devices' }];
    if (!own) await env.PUSH.put('own', mine);
    const list = clean(q.list);
    for (const k of Object.keys(m.dev)) if (k !== id && m.dev[k].sub.endpoint === s.endpoint) delete m.dev[k];
    m.dev[id] = { sub: { endpoint: s.endpoint, keys: { p256dh: s.keys.p256dh, auth: s.keys.auth } }, own: q.shared ? [] : list, quiet: Number(q.quiet) || 0, at: Date.now() };
    if (q.shared) m.all = list;
    await env.PUSH.put('main', JSON.stringify(m));
    const v = await vapid(env, true); let hi = 0; if (q.hi) hi = await send(await signer(v), m.dev[id].sub, HELLO);
    return [200, { ok: 1, n: list.length, key: v.pub, hi }];
  }
  if (q.op === 'test') { if (!me) return [404, { error: 'device' }]; const st = await send(await signer(await vapid(env)), me.sub, HELLO); return [st < 300 ? 200 : 502, { status: st }]; }
  return [400, { error: 'op' }];
}

const MIN = 60000;
async function tick(env, now) {
  const beat = Number(await env.PUSH.get('beat')) || 0; if (now - beat > 120 * MIN) await env.PUSH.put('beat', String(now));
  const m = await main(env), jobs = [];
  for (const id of Object.keys(m.dev)) { const d = m.dev[id], seen = {}; for (const r of (m.all || []).concat(d.own || [])) { const age = now - r[0]; if (age < 0 || age >= 15 * MIN || seen[r[3] + r[0]] || r[0] < d.quiet) continue; seen[r[3] + r[0]] = 1; jobs.push({ id, d, r, age, k: id + '|' + r[3] + '|' + r[0] }); } }
  if (!jobs.length) return 0;
  // This minute's items always go out. Older ones only if an earlier run missed them; the gap avoids repeats while KV catches up.
  const sent = (await env.PUSH.get('sent', 'json')) || {}, due = jobs.filter((j) => !sent[j.k] && (j.age < MIN || j.age >= 3 * MIN)).slice(0, 15); if (!due.length) return 0;
  const sign = await signer(await vapid(env)), dead = []; let ok = 0;
  await Promise.all(due.map(async (j) => { try { const st = await send(sign, j.d.sub, toMsg(j.r)); if (st < 300) { ok++; sent[j.k] = now; } else if (st === 404 || st === 410) dead.push(j); else console.log('push', st); } catch (e) { console.log('push', e.message); } }));
  for (const k of Object.keys(sent)) if (now - sent[k] > 60 * MIN) delete sent[k];
  if (ok) await env.PUSH.put('sent', JSON.stringify(sent));
  if (dead.length) { const c = await main(env); let ch = 0; for (const j of dead) if (c.dev[j.id] && c.dev[j.id].sub.endpoint === j.d.sub.endpoint) { delete c.dev[j.id]; ch = 1; } if (ch) await env.PUSH.put('main', JSON.stringify(c)); }
  return ok;
}

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const okOrigin = ALLOWED_ORIGINS.includes(origin);
    const cors = { 'Access-Control-Allow-Origin': okOrigin ? origin : ALLOWED_ORIGINS[0], 'Vary': 'Origin' };
    if (req.method === 'OPTIONS') return new Response(null, { headers: { ...cors, 'Access-Control-Allow-Methods': 'GET, POST' } });
    const u = new URL(req.url), c = u.searchParams.get('c');
    if (u.searchParams.has('push')) {
      let r; try { r = okOrigin ? await pushApi(req, env) : [403, { error: 'origin' }]; } catch (e) { r = [500, { error: 'server' }]; console.log('api', e.message); }
      return new Response(JSON.stringify(r[1]), { status: r[0], headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
    }
    // Own topic: a short Google News search, nothing else can be fetched.
    const q = (u.searchParams.get('q') || '').replace(/[^\p{L}\p{N} .&+-]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
    const feed = q.length > 1 ? gn(q) : c && Object.prototype.hasOwnProperty.call(FEEDS, c) ? FEEDS[c] : '';
    if (!feed) return new Response('unknown feed', { status: 404, headers: cors });
    const r = await fetch(feed, { cf: { cacheTtl: 600, cacheEverything: true }, headers: { 'User-Agent': 'Mozilla/5.0 OSAI' } });
    if (!r.ok) return new Response('upstream ' + r.status, { status: 502, headers: cors });
    return new Response(await r.text(), { headers: { ...cors, 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=600' } });
  },
  async scheduled(ev, env, ctx) { if (env && env.PUSH) ctx.waitUntil(tick(env, ev.scheduledTime || Date.now())); }
};
