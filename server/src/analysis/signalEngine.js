// server/src/analysis/signalEngine.js
import { computeIndicators } from './indicators.js';
import { buildTpSl } from './tpSlCalculator.js';
import { getMode } from '../../../shared/modes.js';

export function decideDirection(ind) {
  const { price, ema20, ema50, rsi14 } = ind;

  if ([price, ema20, ema50, rsi14].some((v) => v === null || v === undefined)) {
    return { direction: 'NEUTRAL', confidence: 0, reason: 'Indikator belum lengkap' };
  }

  // Aturan dilonggarkan: Cukup harga di atas/bawah EMA20
  const isUptrend = price > ema20;
  const isDowntrend = price < ema20;

  let score = 50; // Base score dinaikkan
  if (isUptrend) score += 20;
  if (isDowntrend) score += 20;
  if (rsi14 > 50) score += 10;
  if (rsi14 < 50) score += 10;

  // RSI ekstrem = kurangi confidence
  let penalty = 0;
  if (rsi14 >= 75) penalty = 20; // Toleransi RSI dinaikkan
  if (rsi14 <= 25) penalty = 20;

  const confidence = Math.max(0, Math.min(100, score - penalty));

  // Syarat Buy/Sell dibuat lebih mudah tercapai
  if (isUptrend && rsi14 < 75) {
    return { direction: 'BUY', confidence, reason: `Bias Naik: Harga di atas EMA20, RSI ${rsi14.toFixed(1)}` };
  }
  if (isDowntrend && rsi14 > 25) {
    return { direction: 'SELL', confidence, reason: `Bias Turun: Harga di bawah EMA20, RSI ${rsi14.toFixed(1)}` };
  }

  return {
    direction: 'NEUTRAL',
    confidence: 40,
    reason: `Konsolidasi (RSI ${rsi14.toFixed(1)})`,
  };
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
    entry: ind.price,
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
    entry: ind.price,
    direction: decision.direction,
    atr: ind.atr14,
    atrMultiplier,
    rrTargets,
  });

  return { ...base, levels, riskReward };
}
