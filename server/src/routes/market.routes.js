// server/src/routes/market.routes.js
// Route: harga realtime XAUUSD + quotes untuk ticker.
import { Router } from 'express';
import { fetchGoldPrice, fetchQuotes } from '../providers/goldPrice.js';
import { getCache, setCache } from '../services/cache.js';

const router = Router();

const PRICE_TTL = Number(process.env.CACHE_TTL_PRICE_MS) || 3000;

function ok(res, data) {
  res.json({ success: true, data, timestamp: Date.now() });
}
function fail(res, error, code = 500) {
  res.status(code).json({ success: false, error, timestamp: Date.now() });
}

/**
 * GET /api/market/price
 * Harga XAUUSD realtime (cache singkat untuk hemat rate limit).
 */
router.get('/price', async (_req, res) => {
  try {
    const cached = getCache('gold:price');
    if (cached) return ok(res, cached);

    const price = await fetchGoldPrice();
    setCache('gold:price', price, PRICE_TTL);
    return ok(res, price);
  } catch (err) {
    return fail(res, err.message);
  }
});

/**
 * GET /api/market/quotes?symbols=XAUUSD,EURUSD,...
 * Quote untuk ticker.
 */
router.get('/quotes', async (req, res) => {
  try {
    const raw = String(req.query.symbols || 'XAUUSD');
    const symbols = raw
      .split(',')
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean)
      .slice(0, 10);

    const key = `quotes:${symbols.join(',')}`;
    const cached = getCache(key);
    if (cached) return ok(res, cached);

    const quotes = await fetchQuotes(symbols);
    setCache(key, quotes, PRICE_TTL);
    return ok(res, quotes);
  } catch (err) {
    return fail(res, err.message);
  }
});

export default router;
