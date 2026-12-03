// server/src/analysis/signalEngine.js
// Rule-based "AI" engine: tentukan arah sinyal dari indikator.
import { computeIndicators } from './indicators.js';
import { buildTpSl } from './tpSlCalculator.js';
import { getMode } from '../../../shared/modes.js';

/**
 * Tentukan arah sinyal dari ringkasan indikator.
 * Aturan sederhana & transparan:
 *  - Tren naik: harga > EMA20 > EMA50  → bias BUY
 *  - Tren turun: harga < EMA20 < EMA50 → bias SELL
 *  - RSI ekstrem menahan sinyal (overbought/oversold)
 * @param {object} ind hasil computeIndicators
 * @returns {{ direction: 'BUY'|'SELL'|'NEUTRAL', confidence: number, reason: string }}
 */
export function decideDirection(ind) {
  const { price, ema20, ema50, rsi14 } = ind;

  if ([price, ema20, ema50, rsi14].some((v) => v === null || v === undefined)) {
    return { direction: 'NEUTRAL', confidence: 0, reason: 'Indikator belum lengkap' };
  }

  const trendUp = price > ema20 && ema20 > ema50;
  const trendDown = price < ema20 && ema20 < ema50;

  // Skor kekuatan
  let score = 0;
  if (trendUp) score += 40;
  if (trendDown) score += 40;
  if (price > ema20) score += 10;
  if (price < ema20) score += 10;
  if (rsi14 > 50) score += 10;
  if (rsi14 < 50) score += 10;

  // RSI ekstrem = kurangi confidence (risiko reversal)
  let penalty = 0;
  if (rsi14 >= 70) penalty = 20;
  if (rsi14 <= 30) penalty = 20;

  const confidence = Math.max(0, Math.min(100, score - penalty));

  if (trendUp && rsi14 < 70) {
    return { direction: 'BUY', confidence, reason: `Tren naik: harga>EMA20>EMA50, RSI ${rsi14.toFixed(1)}` };
  }
  if (trendDown && rsi14 > 30) {
    return { direction: 'SELL', confidence, reason: `Tren turun: harga<EMA20<EMA50, RSI ${rsi14.toFixed(1)}` };
  }

  return {
    direction: 'NEUTRAL',
    confidence: Math.min(confidence, 40),
    reason: `Tidak ada tren jelas (RSI ${rsi14.toFixed(1)})`,
  };
}

/**
 * Bangun sinyal lengkap (arah + level + RR) dari data candle & konteks.
 * @param {object} params
 * @param {Array<{open:number, high:number, low:number, close:number}>} params.candles
 * @param {string} params.timeframe
 * @param {string} params.mode
 * @returns {object|null}
 */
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
