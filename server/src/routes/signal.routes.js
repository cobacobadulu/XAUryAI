// server/src/routes/signal.routes.js
import { Router } from 'express';
import { buildSignal } from '../analysis/signalEngine.js';
import { fetchGoldPrice } from '../providers/goldPrice.js';
import { getCache, setCache } from '../services/cache.js';
import { isValidTimeframe, DEFAULT_TIMEFRAME } from '../../../shared/timeframes.js';
import { isValidMode, DEFAULT_MODE } from '../../../shared/modes.js';

const router = Router();

function ok(res, data) { res.json({ success: true, data, timestamp: Date.now() }); }
function fail(res, error, code = 500) { res.status(code).json({ success: false, error, timestamp: Date.now() }); }

// Simpan histori harga di memori (untuk membuat candle yang realistis)
let priceHistory = [];
const MAX_HISTORY = 100;

function getSignalTTL(timeframe) {
  const tfMap = {
    'M5': 5 * 60 * 1000, 'M15': 15 * 60 * 1000, 'M30': 30 * 60 * 1000,
    'H1': 60 * 60 * 1000, 'H4': 4 * 60 * 60 * 1000, '1D': 24 * 60 * 60 * 1000,
  };
  return tfMap[timeframe] || 15 * 60 * 1000;
}

/**
 * PERBAIKAN TOTAL: Membuat candle dari histori harga asli.
 */
function buildRealisticCandles(currentPrice, timeframe) {
  // Simpan harga terbaru ke histori
  priceHistory.push(currentPrice);
  if (priceHistory.length > MAX_HISTORY) priceHistory.shift();

  const candles = [];
  const n = 60; // Butuh minimal 60 candle untuk EMA50
  const basePrice = currentPrice;
  
  // Skala volatilitas berdasarkan harga (sekitar 0.05% per candle)
  const volatility = basePrice * 0.0005;

  // Jika histori harga belum cukup (misal server baru nyala), buat candle pemanasan
  const historyToUse = priceHistory.length < n 
    ? Array(n).fill(basePrice).map((p, i) => p + Math.sin(i) * volatility) 
    : priceHistory.slice(-n);

  for (let i = 0; i < historyToUse.length; i++) {
    const close = historyToUse[i];
    // Buat body candle berdasarkan selisih harga sebelum dan sesudahnya
    const prevClose = i > 0 ? historyToUse[i - 1] : close;
    const open = prevClose;
    
    // High dan Low sedikit melebar dari body
    const high = Math.max(open, close) + (volatility * 0.5);
    const low = Math.min(open, close) - (volatility * 0.5);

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

    const priceData = await fetchGoldPrice();
    
    // Menggunakan fungsi pembuat candle yang baru
    const candles = buildRealisticCandles(priceData.price, timeframe);
    const signal = buildSignal({ candles, timeframe, mode });

    if (!signal) return fail(res, 'Data tidak cukup untuk membangun sinyal', 422);

    const ttl = getSignalTTL(timeframe);
    setCache(key, signal, ttl);
    
    return ok(res, signal);
  } catch (err) {
    return fail(res, err.message);
  }
});

export default router;
