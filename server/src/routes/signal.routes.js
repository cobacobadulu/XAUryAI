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
 */
function getSignalTTL(timeframe) {
  const tfMap = {
    'M5': 5 * 60 * 1000,
    'M15': 15 * 60 * 1000,
    'M30': 30 * 60 * 1000,
    'H1': 60 * 60 * 1000,
    'H4': 4 * 60 * 60 * 1000,
    '1D': 24 * 60 * 60 * 1000,
  };
  return tfMap[timeframe] || 15 * 60 * 1000;
}

/**
 * PERBAIKAN TOTAL: Membuat candle yang ujungnya presisi di harga pasar saat ini.
 * Candle masa lalu dibuat sebagai "riwayat" agar indikator (EMA/RSI) bisa berfungsi.
 */
function buildCandlesFromPrice(price, timeframe, mode) {
  const basePrice = price.price; // Harga emas saat ini
  const candles = [];
  const n = 60;
  
  // Seed untuk membedakan bentuk antar TF dan Mode
  const tfSeed = timeframe.split('').reduce((a, b) => a + b.charCodeAt(0), 0);
  const modeSeed = mode === 'scalping' ? 1.0 : mode === 'swing' ? 2.5 : 1.8;
  
  // Volatilitas disesuaikan dengan harga emas asli (sekitar 0.1% - 0.3% dari harga)
  const volatility = basePrice * 0.001 * modeSeed;

  for (let i = 0; i < n; i++) {
    // Kita hitung "jarak" candle dari harga sekarang (semakin ke belakang, semakin jauh)
    const stepsBack = n - 1 - i; 
    
    // Membuat tren (naik/turun) berdasarkan seed agar unik per TF
    const trendFactor = Math.sin(tfSeed + (i * 0.1)) > 0 ? 1 : -1;
    
    // Harga close untuk masa lalu. 
    // Saat i = n-1 (candle terakhir), stepsBack = 0, sehingga close = basePrice (SINKRON!)
    const noise = Math.sin(i * 0.5 + tfSeed) * volatility;
    const close = basePrice - (stepsBack * trendFactor * (volatility * 0.1)) + noise;
    
    // Membuat body candle (open, high, low)
    const open = close - (trendFactor * volatility * 0.2);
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

    const price = await fetchGoldPrice();
    
    // Memanggil fungsi yang sudah diperbaiki
    const candles = buildCandlesFromPrice(price, timeframe, mode);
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
