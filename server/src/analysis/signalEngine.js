// server/src/analysis/signalEngine.js
import { computeIndicators } from './indicators.js';
import { buildTpSl } from './tpSlCalculator.js';
import { getMode } from '../../../shared/modes.js';

export function decideDirection(ind) {
  const { price, ema20, rsi14, atr14, support, resistance } = ind;

  if (price === null || ema20 === null || rsi14 === null || atr14 === null) {
    return { direction: 'NEUTRAL', confidence: 0, reason: 'Data indikator belum siap' };
  }

  const currentSupport = (Array.isArray(support) && support.length > 0) ? support[0] : price - 10;
  const currentResistance = (Array.isArray(resistance) && resistance.length > 0) ? resistance[0] : price + 10;

  let direction = 'NEUTRAL';
  let confidence = 40;
  let reason = '';
  let entryPrice = price;

  // Logika Murni Price Action + Trend Following
  const isBullish = price > ema20 && rsi14 > 50;
  const isBearish = price < ema20 && rsi14 < 50;

  // Deteksi jika harga sudah terlalu jauh (Overextended)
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
      entryPrice = Math.min(price, ema20 + (atr14 * 0.5)); 
      reason = `Bias Naik: Tren terkonfirmasi, Entry saat pullback ke EMA20, RSI ${rsi14.toFixed(1)}`;
    }
  } else if (isBearish) {
    if (isOverextended) {
      direction = 'NEUTRAL';
      reason = `Harga terlalu jauh di bawah EMA. Tunggu pullback ke ${ema20.toFixed(2)}`;
    } else {
      direction = 'SELL';
      confidence = 70;
      entryPrice = Math.max(price, ema20 - (atr14 * 0.5));
      reason = `Bias Turun: Tren terkonfirmasi, Entry saat pullback ke EMA20, RSI ${rsi14.toFixed(1)}`;
    }
  } else {
    reason = `Konsolidasi di area S: ${currentSupport.toFixed(0)} / R: ${currentResistance.toFixed(0)}`;
  }

  return { direction, confidence, reason, entryPrice };
}

export function buildSignal({ candles, timeframe, mode }) {
  if (!Array.isArray(candles) || candles.length < 55) return null;

  const ind = computeIndicators(candles);
  const decision = decideDirection(ind);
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
