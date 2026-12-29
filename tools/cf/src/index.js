// صور وسمي: ما تنفتح إلا من التطبيق أو الموقع ومعها المفتاح
const OK = ['capacitor://localhost', 'https://localhost', 'https://wasmii.com', 'https://www.wasmii.com'];
export default {
  async fetch(q, env) {
    const u = new URL(q.url), o = q.headers.get('Origin') || '', h = { 'Access-Control-Allow-Origin': OK.includes(o) ? o : 'https://wasmii.com', 'Vary': 'Origin' };
    if (q.method === 'OPTIONS') return new Response(null, { headers: { ...h, 'Access-Control-Allow-Methods': 'GET', 'Access-Control-Allow-Headers': 'Range', 'Access-Control-Max-Age': '86400' } });
    if (q.method !== 'GET' || !OK.includes(o) || !env.KEYS.split(',').includes(u.searchParams.get('k') || '')) return new Response('403', { status: 403, headers: h });
    u.search = '';
    const r = await env.ASSETS.fetch(new Request(u, { headers: q.headers }));
    const x = new Response(r.body, r);
    for (const k in h) x.headers.set(k, h[k]);
    x.headers.set('Cache-Control', /index\.json$/.test(u.pathname) ? 'no-cache' : 'private, max-age=604800');
    return x;
  }
};
