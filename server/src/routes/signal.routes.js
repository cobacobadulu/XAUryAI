// server/src/routes/signal.routes.js
// Route: sinyal AI Analysis berdasarkan timeframe + mode.
import { Router } from 'express';
import { buildSignal } from '../analysis/signalEngine.js';
import { fetchGoldPrice } from '../providers/goldPrice.js';
import { getCache, setCache } from '../services/cache.js';
import { isValidTimeframe, DEFAULT_TIMEFRAME } from '../../../shared/timeframes.js';
import { isValidMode, DEFAULT_MODE } from '../../../shared/modes.js';

const router = Router();

const SIGNAL_TTL = Number(process.env.CACHE_TTL_PRICE_MS) || 5000;

function ok(res, data) {
  res.json({ success: true, data, timestamp: Date.now() });
}
function fail(res, error, code = 500) {
  res.status(code).json({ success: false, error, timestamp: Date.now() });
}

/**
 * Bangun kumpulan candle sintetis dari harga realtime.
 * Catatan: tanpa API OHLC berbayar, kita menyusun candle sederhana
 * dari snapshot harga agar engine tetap berjalan realtime.
 * @param {object} price
 */
function buildCandlesFromPrice(price) {
  const base = price.price;
  const atrLike = Math.max(0.5, base * 0.0015);
  const candles = [];
  const n = 60;
  for (let i = 0; i < n; i++) {
    // variasi deterministik kecil agar indikator punya bentuk
    const wave = Math.sin(i / 3) * atrLike * 0.6;
    const drift = (i - n / 2) * (atrLike * 0.02);
    const close = base + wave + drift;
    candles.push({
      open: close - wave * 0.2,
      high: close + atrLike * 0.5,
      low: close - atrLike * 0.5,
      close,
    });
  }
  return candles;
}

/**
 * GET /api/signal?timeframe=M15&mode=intraday
 */
router.get('/', async (req, res) => {
  try {
    const tfRaw = String(req.query.timeframe || DEFAULT_TIMEFRAME).toUpperCase();
    const modeRaw = String(req.query.mode || DEFAULT_MODE).toLowerCase();

    const timeframe = isValidTimeframe(tfRaw) ? tfRaw : DEFAULT_TIMEFRAME;
    const mode = isValidMode(modeRaw) ? modeRaw : DEFAULT_MODE;

    const key = `signal:${timeframe}:${mode}`;
    const cached = getCache(key);
    if (cached) return ok(res, cached);

    const price = await fetchGoldPrice();
    const candles = buildCandlesFromPrice(price);
    const signal = buildSignal({ candles, timeframe, mode });

    if (!signal) return fail(res, 'Data tidak cukup untuk membangun sinyal', 422);

    setCache(key, signal, SIGNAL_TTL);
    return ok(res, signal);
  } catch (err) {
    return fail(res, err.message);
  }
});

export default router;
