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

// --- MEMORI AI (Penyimpanan Harga Real-time) ---
// Kita simpan histori harga di memori server untuk membentuk candle
let priceHistory = [];
const MAX_HISTORY = 100; 

function getSignalTTL(timeframe) {
  const tfMap = {
    'M1': 1 * 60 * 1000, 'M5': 5 * 60 * 1000, 'M15': 15 * 60 * 1000,
    'M30': 30 * 60 * 1000, 'H1': 60 * 60 * 1000, 'H4': 4 * 60 * 60 * 1000,
    '1D': 24 * 60 * 60 * 1000,
  };
  return tfMap[timeframe] || 15 * 60 * 1000;
}

/**
 * Membangun candle dari histori harga real-time (Gold-API)
 * Ini membuat AI "melek" terhadap pergerakan harga saat ini.
 */
function buildLiveCandles(currentPrice) {
  // 1. Simpan harga terbaru ke memori
  priceHistory.push(currentPrice);
  if (priceHistory.length > MAX_HISTORY) priceHistory.shift();

  // 2. Jika memori masih kosong (server baru nyala), buat candle pemanasan
  if (priceHistory.length < 60) {
    const dummyCandles = [];
    for (let i = 0; i < 60; i++) {
       const noise = currentPrice + (Math.sin(i) * 1.5); // Variasi kecil
       dummyCandles.push({ open: noise, high: noise + 0.5, low: noise - 0.5, close: noise });
    }
    return dummyCandles;
  }

  // 3. Bentuk candle dari histori harga asli
  const candles = [];
  const volatility = currentPrice * 0.0005; // Skala volatilitas

  for (let i = 0; i < priceHistory.length; i++) {
    const close = priceHistory[i];
    const open = i > 0 ? priceHistory[i - 1] : close;
    
    // High dan Low dibuat sedikit melebar
    const high = Math.max(open, close) + (Math.random() * volatility);
    const low = Math.min(open, close) - (Math.random() * volatility);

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

    // AMBIL HARGA REAL-TIME (BUKAN DATA LAMBAT YAHOO)
    const marketData = await fetchGoldPrice();
    const currentMarketPrice = marketData.price;

    // BANGUN CANDLE DARI HARGA REAL-TIME
    const candles = buildLiveCandles(currentMarketPrice);

    // KIRIM KE ENGINE (Tanpa perlu parameter sinkronisasi lagi)
    const signal = buildSignal({ 
      candles, 
      timeframe, 
      mode, 
      currentMarketPrice 
    });

    if (!signal) return fail(res, 'Gagal membangun sinyal', 422);

    const ttl = getSignalTTL(timeframe);
    setCache(key, signal, ttl);
    
    return ok(res, signal);
  } catch (err) {
    return fail(res, err.message);
  }
});

export default router;
