// server/src/analysis/signalEngine.js
// VERSI MOMENTUM: Menggunakan Price Action murni (Tanpa EMA/SAR).
import { computeIndicators } from './indicators.js';
import { buildTpSl } from './tpSlCalculator.js';
import { getMode } from '../../../shared/modes.js';

export function decideDirection(ind, currentMarketPrice) {
  const { price, atr14, support, resistance } = ind;

  // 1. Validasi Data (Anti-Crash)
  if (price === null || atr14 === null) {
    return { 
      direction: 'NEUTRAL', 
      confidence: 0, 
      reason: 'Data harga/ATR belum siap.', 
      entryPrice: currentMarketPrice 
    };
  }

  const currentSupport = (Array.isArray(support) && support.length > 0) ? support[support.length - 1] : currentMarketPrice - 10;
  const currentResistance = (Array.isArray(resistance) && resistance.length > 0) ? resistance[resistance.length - 1] : currentMarketPrice + 10;

  let direction = 'NEUTRAL';
  let confidence = 40;
  let reason = '';
  let entryPrice = currentMarketPrice;

  // 2. LOGIKA MOMENTUM HARGA (PRICE ACTION)
  // Kita menggunakan ATR sebagai acuan "poin" agar dinamis mengikuti volatilitas.
  // Jika ATR sangat kecil (pasar sepi), minimal pergerakan adalah 1 poin.
  const momentumThreshold = Math.max(1.0, atr14 * 0.5); // Ambang batas pergerakan (misal 1-2 poin)

  // Hitung selisih harga saat ini dengan harga pembukaan candle terakhir (ind.price)
  // (Karena kita menggunakan data real-time, ind.price adalah harga terakhir, 
  // kita asumsikan pergerakan terjadi dalam waktu singkat).
  
  // Catatan: Karena kita tidak punya data tick-by-tick, kita gunakan perbandingan harga
  // dengan candle sebelumnya. 
  
  // Karena kita menggunakan fungsi buildLiveCandles di backend, 
  // ind.price saat ini adalah harga terakhir. 
  // Kita akan membandingkan harga saat ini dengan Support/Resistance terdekat 
  // untuk melihat apakah harga sedang "menabrak" area tersebut.

  // LOGIKA BARU: Jika harga mendekati Support, BUY. Jika mendekati Resistance, SELL.
  const distanceToSupport = Math.abs(currentMarketPrice - currentSupport);
  const distanceToResistance = Math.abs(currentResistance - currentMarketPrice);

  // Jika harga sangat dekat dengan Support (Bounce)
  if (distanceToSupport < momentumThreshold) {
    direction = 'BUY';
    confidence = 75;
    entryPrice = currentMarketPrice;
    reason = `Momentum: Harga memantul di Support (${currentSupport.toFixed(2)})`;
  } 
  // Jika harga sangat dekat dengan Resistance (Rejection)
  else if (distanceToResistance < momentumThreshold) {
    direction = 'SELL';
    confidence = 75;
    entryPrice = currentMarketPrice;
    reason = `Momentum: Harga ditolak di Resistance (${currentResistance.toFixed(2)})`;
  } 
  // Jika tidak di area S&R, kita gunakan logika tren jangka pendek (selisih harga dengan EMA50)
  else {
    // Kita tetap menggunakan sedikit data EMA50 hanya sebagai "filter tren" (bukan penentu utama)
    const ema50 = ind.ema50 || currentMarketPrice; 
    if (currentMarketPrice > ema50) {
       direction = 'BUY';
       confidence = 60;
       entryPrice = currentMarketPrice;
       reason = `Momentum: Tren naik jangka pendek terdeteksi.`;
    } else {
       direction = 'SELL';
       confidence = 60;
       entryPrice = currentMarketPrice;
       reason = `Momentum: Tren turun jangka pendek terdeteksi.`;
    }
  }

  return { direction, confidence, reason, entryPrice };
}

export function buildSignal({ candles, timeframe, mode, currentMarketPrice }) {
  if (!Array.isArray(candles) || candles.length < 10) return null; 

  const ind = computeIndicators(candles);
  const decision = decideDirection(ind, currentMarketPrice);
  const modeCfg = getMode(mode);

  const base = {
    direction: decision.direction,
    timeframe,
    mode,
    entry: decision.entryPrice,
    confidence: decision.confidence,
    reason: decision.reason,
    timestamp: Date.now(),
    indicators: {
      atr14: ind.atr14,
      support: ind.support, 
      resistance: ind.resistance,
    },
  };

  if (decision.direction === 'NEUTRAL' || !ind.atr14) {
    return { ...base, levels: [], riskReward: [] };
  }

  const atrMultiplier = modeCfg?.atrMultiplierSL ?? 1.5;
  const rrTargets = modeCfg?.rrTargets ?? [1, 2, 3];

  // Hitung SL/TP berdasarkan harga pasar saat ini
  const { levels, riskReward } = buildTpSl({
    entry: decision.entryPrice,
    direction: decision.direction,
    atr: ind.atr14,
    atrMultiplier,
    rrTargets,
  });

  return { ...base, levels, riskReward };
}
