// server/src/analysis/signalEngine.js
import { computeIndicators } from './indicators.js';
import { buildTpSl } from './tpSlCalculator.js';
import { getMode } from '../../../shared/modes.js';

export function decideDirection(ind, currentMarketPrice) {
  const { price, ema20, rsi14, atr14, support, resistance } = ind;

  // 1. Validasi dasar
  if (price === null || ema20 === null || rsi14 === null || atr14 === null) {
    return { direction: 'NEUTRAL', confidence: 0, reason: 'Data indikator belum siap', entryPrice: currentMarketPrice };
  }

  // 2. CEK SINKRONISASI HARGA
  // Jika harga historis (Yahoo) jauh dari harga asli (Gold-API), jangan beri sinyal.
  // Batas toleransi selisih, misal 10 poin.
  const priceDifference = Math.abs(price - currentMarketPrice);
  if (priceDifference > 10) {
    return { 
      direction: 'NEUTRAL', 
      confidence: 0, 
      reason: `Data historis (${price.toFixed(2)}) tidak sinkron dengan harga pasar (${currentMarketPrice.toFixed(2)}). Tunggu update data.`,
      entryPrice: currentMarketPrice
    };
  }

  const currentSupport = (Array.isArray(support) && support.length > 0) ? support[0] : currentMarketPrice - 10;
  const currentResistance = (Array.isArray(resistance) && resistance.length > 0) ? resistance[0] : currentMarketPrice + 10;

  let direction = 'NEUTRAL';
  let confidence = 40;
  let reason = '';
  let entryPrice = currentMarketPrice; // Default entry adalah harga pasar asli

  const isBullish = price > ema20 && rsi14 > 50;
  const isBearish = price < ema20 && rsi14 < 50;

  const distanceToEma = Math.abs(price - ema20);
  const maxDistance = Math.max(price * 0.0015, atr14 * 1.5);
  const isOverextended = distanceToEma > maxDistance;

  if (isBullish) {
    if (isOverextended) {
      direction = 'NEUTRAL';
      reason = `Harga terlalu jauh di atas EMA. Tunggu pullback ke ${ema20.toFixed(2)}`;
    } else {
      direction = 'BUY';
      confidence = 70;
      // Gunakan harga pasar asli sebagai Entry, atau EMA jika lebih rendah
      entryPrice = Math.min(currentMarketPrice, ema20 + (atr14 * 0.5)); 
      reason = `Bias Naik: Tren terkonfirmasi, RSI ${rsi14.toFixed(1)}`;
    }
  } else if (isBearish) {
    if (isOverextended) {
      direction = 'NEUTRAL';
      reason = `Harga terlalu jauh di bawah EMA. Tunggu pullback ke ${ema20.toFixed(2)}`;
    } else {
      direction = 'SELL';
      confidence = 70;
      // Gunakan harga pasar asli sebagai Entry, atau EMA jika lebih tinggi
      entryPrice = Math.max(currentMarketPrice, ema20 - (atr14 * 0.5));
      reason = `Bias Turun: Tren terkonfirmasi, RSI ${rsi14.toFixed(1)}`;
    }
  } else {
    reason = `Konsolidasi di area S: ${currentSupport.toFixed(0)} / R: ${currentResistance.toFixed(0)}`;
  }

  return { direction, confidence, reason, entryPrice };
}

export function buildSignal({ candles, timeframe, mode, currentMarketPrice }) {
  if (!Array.isArray(candles) || candles.length < 55) return null;

  const ind = computeIndicators(candles);
  // Kirim harga pasar asli ke fungsi keputusan
  const decision = decideDirection(ind, currentMarketPrice);
  const modeCfg = getMode(mode);

  const base = {
    direction: decision.direction,
    timeframe,
    mode,
    entry: decision.entryPrice, // Gunakan entry yang sudah disinkronkan
    confidence: decision.confidence,
    reason: decision.reason,
    timestamp: Date.now(),
    indicators: {
      ema20: ind.ema20,
      ema50: ind.ema50,
      rsi14: ind.rsi14,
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

  const { levels, riskReward } = buildTpSl({
    entry: decision.entryPrice,
    direction: decision.direction,
    atr: ind.atr14,
    atrMultiplier,
    rrTargets,
  });

  return { ...base, levels, riskReward };
}
