// server/src/routes/news.routes.js
// Route: kalender ekonomi ForexFactory.
import { Router } from 'express';
import { fetchForexFactoryNews } from '../providers/forexFactory.js';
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
 * GET /api/news?impact=high&currency=USD&limit=50
 * Kalender ekonomi (cache panjang untuk hormati rate limit).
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

    let filtered = events;
    if (impact !== 'all') {
      filtered = filtered.filter((e) => e.impact === impact);
    }
    if (currency) {
      filtered = filtered.filter((e) => e.currency === currency);
    }
    filtered = filtered.slice(0, limit);

    return ok(res, filtered);
  } catch (err) {
    return fail(res, err.message);
  }
});

export default router;
