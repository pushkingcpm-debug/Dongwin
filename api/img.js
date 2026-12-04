// Vercel serverless function: proxy gambar poster dengan Referer yang betul
// supaya gambar yang disekat hotlink (contoh: anichin.moe) boleh dipaparkan.
const ALLOW = [
  /(^|\.)anichin\.[a-z.]+$/i,
  /(^|\.)samehadaku\.[a-z.]+$/i,
  /(^|\.)wp\.com$/i,
  /(^|\.)myanimelist\.net$/i,
  /(^|\.)anilist\.co$/i
];

module.exports = async (req, res) => {
  try {
    const raw = (req.query && req.query.u) || '';
    const u = new URL(raw);
    if (!/^https?:$/.test(u.protocol) || !ALLOW.some(r => r.test(u.hostname))) {
      res.statusCode = 403;
      return res.end('host tidak dibenarkan');
    }
    const r = await fetch(u.href, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Mobile Safari/537.36',
        'Referer': u.origin + '/',
        'Accept': 'image/avif,image/webp,image/*,*/*;q=0.8'
      },
      redirect: 'follow'
    });
    const type = r.headers.get('content-type') || '';
    if (!r.ok || !type.startsWith('image/')) {
      res.statusCode = 502;
      return res.end('bukan gambar (' + r.status + ')');
    }
    const buf = Buffer.from(await r.arrayBuffer());
    res.setHeader('Content-Type', type);
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400');
    res.statusCode = 200;
    res.end(buf);
  } catch (e) {
    res.statusCode = 400;
    res.end('url tidak sah');
  }
};
