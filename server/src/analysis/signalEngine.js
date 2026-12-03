// server/src/analysis/signalEngine.js
import { computeIndicators } from './indicators.js';
import { buildTpSl } from './tpSlCalculator.js';
import { getMode } from '../../../shared/modes.js';

export function decideDirection(ind, candles) {
  const { price, ema20, rsi14, atr14, support, resistance } = ind;

  // 1. Validasi dasar
  if (price === null || ema20 === null || rsi14 === null || atr14 === null) {
    return { direction: 'NEUTRAL', confidence: 0, reason: 'Data indikator belum siap' };
  }

  // 2. Hitung jarak harga ke EMA20 (sebagai acuan Pullback)
  const distanceToEma = Math.abs(price - ema20);
  
  // Batas toleransi jarak (misal 0.15% dari harga, atau 1.5x ATR)
  const maxDistance = Math.max(price * 0.0015, atr14 * 1.5);
  const isOverextended = distanceToEma > maxDistance;

  let direction = 'NEUTRAL';
  let confidence = 40;
  let reason = '';
  let entryPrice = price; // Default entry adalah harga saat ini

  // 3. Logika Penentuan Arah & Entry (Pullback)
  const isBullish = price > ema20 && rsi14 > 50;
  const isBearish = price < ema20 && rsi14 < 50;

  if (isBullish) {
    if (isOverextended) {
      // Harga terlalu tinggi, jangan Buy di puncak. Tunggu pullback.
      direction = 'NEUTRAL';
      reason = `Harga terlalu jauh di atas EMA (Overbought). Tunggu pullback ke ${ema20.toFixed(2)}`;
    } else {
      direction = 'BUY';
      confidence = 70;
      // Entry diletakkan sedikit di bawah harga saat ini (menunggu pullback)
      entryPrice = Math.min(price, ema20 + (atr14 * 0.5)); 
      reason = `Bias Naik: Entry saat pullback ke area EMA20, RSI ${rsi14.toFixed(1)}`;
    }
  } else if (isBearish) {
    if (isOverextended) {
      // Harga terlalu rendah, jangan Sell di dasar. Tunggu pullback.
      direction = 'NEUTRAL';
      reason = `Harga terlalu jauh di bawah EMA (Oversold). Tunggu pullback ke ${ema20.toFixed(2)}`;
    } else {
      direction = 'SELL';
      confidence = 70;
      // Entry diletakkan sedikit di atas harga saat ini (menunggu pullback)
      entryPrice = Math.max(price, ema20 - (atr14 * 0.5));
      reason = `Bias Turun: Entry saat pullback ke area EMA20, RSI ${rsi14.toFixed(1)}`;
    }
  } else {
    reason = `Konsolidasi: RSI ${rsi14.toFixed(1)} di area ${support?.[0]?.toFixed(0) || '-'} - ${resistance?.[0]?.toFixed(0) || '-'}`;
  }

  return { direction, confidence, reason, entryPrice };
}

export function buildSignal({ candles, timeframe, mode }) {
  if (!Array.isArray(candles) || candles.length < 55) return null;

  const ind = computeIndicators(candles);
  const decision = decideDirection(ind, candles);
  const modeCfg = getMode(mode);

  const base = {
    direction: decision.direction,
    timeframe,
    mode,
    entry: decision.entryPrice, // Menggunakan entry hasil perhitungan pullback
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

  // Hitung SL/TP berdasarkan Entry hasil Pullback
  const { levels, riskReward } = buildTpSl({
    entry: decision.entryPrice,
    direction: decision.direction,
    atr: ind.atr14,
    atrMultiplier,
    rrTargets,
  });

  return { ...base, levels, riskReward };
}
