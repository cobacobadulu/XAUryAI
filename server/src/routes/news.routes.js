// server/src/routes/news.routes.js
// Route: kalender ekonomi dan sinyal Pre-News.
import { Router } from 'express';
import { fetchForexFactoryNews } from '../providers/forexFactory.js';
import { generateNewsSignal } from '../analysis/newsEngine.js'; // <-- Import otak baru
import { getCache, setCache } from '../services/cache.js';

const router = Router();

const NEWS_TTL = Number(process.env.CACHE_TTL_NEWS_MS) || 600000; // 10 menit

function ok(res, data) {
  res.json({ success: true, data, timestamp: Date.now() });
}
function fail(res, error, code = 500) {
  res.status(code).json({ success: false, error, timestamp: Date.now() });
}

/**
 * GET /api/news
 * Mengembalikan daftar kalender DAN sinyal Pre-News (jika ada).
 */
router.get('/', async (req, res) => {
  try {
    const impact = String(req.query.impact || 'all').toLowerCase();
    const currency = String(req.query.currency || '').toUpperCase();
    const limit = Math.max(1, Math.min(200, Number(req.query.limit) || 50));

    const key = 'news:calendar';
    let events = getCache(key);
    if (!events) {
      events = await fetchForexFactoryNews();
      setCache(key, events, NEWS_TTL);
    }

    // --- LOGIKA BARU: Buat Sinyal Pre-News ---
    // Selalu evaluasi apakah ada berita dalam 20 menit ke depan
    const preNewsSignal = generateNewsSignal(events);

    // Filter untuk daftar kalender biasa
    let filtered = events;
    if (impact !== 'all') {
      filtered = filtered.filter((e) => e.impact === impact);
    }
    if (currency) {
      filtered = filtered.filter((e) => e.currency === currency);
    }
    filtered = filtered.slice(0, limit);

    // Kembalikan baik data kalender maupun sinyalnya
    return ok(res, {
      calendar: filtered,
      preNewsSignal, // <-- Sinyal 20 menit sebelum berita
    });
  } catch (err) {
    return fail(res, err.message);
  }
});

export default router;
