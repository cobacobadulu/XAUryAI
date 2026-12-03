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

/**
 * Mendapatkan waktu kedaluwarsa (TTL) dalam milidetik berdasarkan Timeframe.
 * Ini adalah kunci agar harga Entry, SL, dan TP tidak berubah-ubah.
 */
function getSignalTTL(timeframe) {
  const tfMap = {
    'M5': 5 * 60 * 1000,       // 5 Menit
    'M15': 15 * 60 * 1000,     // 15 Menit
    'M30': 30 * 60 * 1000,     // 30 Menit
    'H1': 60 * 60 * 1000,      // 1 Jam
    'H4': 4 * 60 * 60 * 1000,  // 4 Jam
    '1D': 24 * 60 * 60 * 1000, // 1 Hari
  };
  return tfMap[timeframe] || 15 * 60 * 1000; // Default 15 menit
}

/**
 * Membuat candle yang bereaksi terhadap TF dan Mode
 */
function buildCandlesFromPrice(price, timeframe, mode) {
  const base = price.price;
  const candles = [];
  const n = 60;
  
  const tfSeed = timeframe.split('').reduce((a, b) => a + b.charCodeAt(0), 0);
  const modeSeed = mode === 'scalping' ? 1.5 : mode === 'swing' ? 3.5 : 2.5;
  const volatility = (tfSeed % 10 + 1) * modeSeed;

  for (let i = 0; i < n; i++) {
    const trend = (i < n / 2) ? -1 : 1; 
    const noise = Math.sin(i * 0.5 + tfSeed) * volatility;
    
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
    
    // Cek apakah sinyal sudah terkunci di cache
    const cached = getCache(key);
    if (cached) return ok(res, cached);

    // Jika belum ada, buat sinyal baru
    const price = await fetchGoldPrice();
    const candles = buildCandlesFromPrice(price, timeframe, mode);
    const signal = buildSignal({ candles, timeframe, mode });

    if (!signal) return fail(res, 'Data tidak cukup untuk membangun sinyal', 422);

    // KUNCI SINYAL: Simpan dengan waktu kedaluwarsa sesuai TF
    const ttl = getSignalTTL(timeframe);
    setCache(key, signal, ttl);
    
    return ok(res, signal);
  } catch (err) {
    return fail(res, err.message);
  }
});

export default router;
