// server/src/routes/signal.routes.js
import { Router } from 'express';
import { buildSignal } from '../analysis/signalEngine.js';
import { fetchRealCandles } from '../providers/candlesProvider.js';
import { fetchGoldPrice } from '../providers/goldPrice.js'; // <-- Import ini untuk harga asli
import { getCache, setCache } from '../services/cache.js';
import { isValidTimeframe, DEFAULT_TIMEFRAME } from '../../../shared/timeframes.js';
import { isValidMode, DEFAULT_MODE } from '../../../shared/modes.js';

const router = Router();

function ok(res, data) { res.json({ success: true, data, timestamp: Date.now() }); }
function fail(res, error, code = 500) { res.status(code).json({ success: false, error, timestamp: Date.now() }); }

function getSignalTTL(timeframe) {
  const tfMap = {
    'M1': 1 * 60 * 1000, 'M5': 5 * 60 * 1000, 'M15': 15 * 60 * 1000,
    'M30': 30 * 60 * 1000, 'H1': 60 * 60 * 1000, 'H4': 4 * 60 * 60 * 1000,
    '1D': 24 * 60 * 60 * 1000,
  };
  return tfMap[timeframe] || 15 * 60 * 1000;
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

    // 1. Ambil data historis (untuk indikator)
    const candles = await fetchRealCandles(timeframe);
    
    // 2. Ambil harga asli saat ini (untuk sinkronisasi)
    const marketData = await fetchGoldPrice();
    const currentMarketPrice = marketData.price;

    if (!candles || candles.length < 50) {
       return fail(res, 'Data candle historis belum cukup untuk analisis. Coba lagi nanti.', 422);
    }

    // 3. Kirim harga asli ke buildSignal
    const signal = buildSignal({ 
      candles, 
      timeframe, 
      mode, 
      currentMarketPrice // <-- Dikirim ke sini
    });

    if (!signal) return fail(res, 'Gagal membangun sinyal dari data candle', 422);

    const ttl = getSignalTTL(timeframe);
    setCache(key, signal, ttl);
    
    return ok(res, signal);
  } catch (err) {
    return fail(res, err.message);
  }
});

export default router;
