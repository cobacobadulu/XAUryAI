// server/src/routes/signal.routes.js
import { Router } from 'express';
import { buildSignal } from '../analysis/signalEngine.js';
import { fetchGoldPrice } from '../providers/goldPrice.js';
import { getCache, setCache } from '../services/cache.js';
import { isValidTimeframe, DEFAULT_TIMEFRAME } from '../../../shared/timeframes.js';
import { isValidMode, DEFAULT_MODE } from '../../../shared/modes.js';

const router = Router();
const SIGNAL_TTL = Number(process.env.CACHE_TTL_PRICE_MS) || 5000;

function ok(res, data) { res.json({ success: true, data, timestamp: Date.now() }); }
function fail(res, error, code = 500) { res.status(code).json({ success: false, error, timestamp: Date.now() }); }

/**
 * PERBAIKAN: Membuat candle yang bereaksi terhadap TF dan Mode
 */
function buildCandlesFromPrice(price, timeframe, mode) {
  const base = price.price;
  const candles = [];
  const n = 60;
  
  // Seed angka berbeda berdasarkan TF dan Mode agar grafiknya unik
  const tfSeed = timeframe.split('').reduce((a, b) => a + b.charCodeAt(0), 0);
  const modeSeed = mode === 'scalping' ? 1.5 : mode === 'swing' ? 3.5 : 2.5;
  const volatility = (tfSeed % 10 + 1) * modeSeed;

  for (let i = 0; i < n; i++) {
    // Tren naik/turun dibuat berdasarkan seed agar bervariasi
    const trend = (i < n / 2) ? -1 : 1; 
    const noise = Math.sin(i * 0.5 + tfSeed) * volatility;
    
    // Harga bergerak sedikit demi sedikit
    const close = base + (trend * i * 0.1) + noise;
    const open = close - (trend * 0.05);
    const high = Math.max(open, close) + (volatility * 0.2);
    const low = Math.min(open, close) - (volatility * 0.2);

    candles.push({ open, high, low, close });
  }
  return candles;
}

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
    
    // Mengirim TF dan Mode ke generator candle
    const candles = buildCandlesFromPrice(price, timeframe, mode);
    const signal = buildSignal({ candles, timeframe, mode });

    if (!signal) return fail(res, 'Data tidak cukup untuk membangun sinyal', 422);

    setCache(key, signal, SIGNAL_TTL);
    return ok(res, signal);
  } catch (err) {
    return fail(res, err.message);
  }
});

export default router;
