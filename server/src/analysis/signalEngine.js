// server/src/analysis/signalEngine.js
import { computeIndicators } from './indicators.js';
import { buildTpSl } from './tpSlCalculator.js';
import { getMode } from '../../../shared/modes.js';

export function decideDirection(ind, currentMarketPrice) {
  const { price, ema20, rsi14, atr14, support, resistance } = ind;

  if (price === null || ema20 === null || rsi14 === null || atr14 === null) {
    return { direction: 'NEUTRAL', confidence: 0, reason: 'Data indikator belum siap', entryPrice: currentMarketPrice };
  }

  const currentSupport = (Array.isArray(support) && support.length > 0) ? support[0] : currentMarketPrice - 10;
  const currentResistance = (Array.isArray(resistance) && resistance.length > 0) ? resistance[0] : currentMarketPrice + 10;

  let direction = 'NEUTRAL';
  let confidence = 40;
  let reason = '';
  let entryPrice = currentMarketPrice;

  // Logika Price Action yang lebih peka
  const isBullish = price > ema20 && rsi14 > 50;
  const isBearish = price < ema20 && rsi14 < 50;

  // Deteksi jarak ke EMA (Overextended)
  const distanceToEma = Math.abs(price - ema20);
  const maxDistance = Math.max(price * 0.002, atr14 * 1.5); // Toleransi sedikit dilebarkan
  const isOverextended = distanceToEma > maxDistance;

  if (isBullish) {
    if (isOverextended) {
      direction = 'NEUTRAL';
      reason = `Harga terlalu jauh di atas EMA. Tunggu pullback.`;
    } else {
      direction = 'BUY';
      confidence = 70;
      entryPrice = Math.min(currentMarketPrice, ema20 + (atr14 * 0.5)); 
      reason = `Bias Naik: Tren terkonfirmasi, RSI ${rsi14.toFixed(1)}`;
    }
  } else if (isBearish) {
    if (isOverextended) {
      direction = 'NEUTRAL';
      reason = `Harga terlalu jauh di bawah EMA. Tunggu pullback.`;
    } else {
      direction = 'SELL';
      confidence = 70;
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
