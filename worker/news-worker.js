// OSAI news proxy - Cloudflare Worker (free plan).
// It only fetches the fixed feed list below, so it cannot be used as an open proxy.
// No keys or secrets are stored here.
const ALLOWED_ORIGINS = ['https://osaidai.github.io'];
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
export default {
  async fetch(req) {
    const origin = req.headers.get('Origin') || '';
    const okOrigin = ALLOWED_ORIGINS.includes(origin);
    const cors = { 'Access-Control-Allow-Origin': okOrigin ? origin : ALLOWED_ORIGINS[0], 'Vary': 'Origin' };
    if (req.method === 'OPTIONS') return new Response(null, { headers: { ...cors, 'Access-Control-Allow-Methods': 'GET' } });
    const u = new URL(req.url), c = u.searchParams.get('c');
    // Own topic: a short Google News search, nothing else can be fetched.
    const q = (u.searchParams.get('q') || '').replace(/[^\p{L}\p{N} .&+-]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
    const feed = q.length > 1 ? gn(q) : c && Object.prototype.hasOwnProperty.call(FEEDS, c) ? FEEDS[c] : '';
    if (!feed) return new Response('unknown feed', { status: 404, headers: cors });
    const r = await fetch(feed, { cf: { cacheTtl: 600, cacheEverything: true }, headers: { 'User-Agent': 'Mozilla/5.0 OSAI' } });
    if (!r.ok) return new Response('upstream ' + r.status, { status: 502, headers: cors });
    return new Response(await r.text(), { headers: { ...cors, 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=600' } });
  }
};
