// server/src/analysis/signalEngine.js
import { computeIndicators } from './indicators.js';
import { buildTpSl } from './tpSlCalculator.js';
import { getMode } from '../../../shared/modes.js';

export function decideDirection(ind) {
  const { price, ema20, rsi14, support, resistance } = ind;

  // 1. Validasi dasar
  if (price === null || ema20 === null || rsi14 === null) {
    return { direction: 'NEUTRAL', confidence: 0, reason: 'Data harga/indikator belum siap' };
  }

  // 2. Ambil Support & Resistance (Array)
  const currentSupport = (Array.isArray(support) && support.length > 0) ? support[0] : price - 10;
  const currentResistance = (Array.isArray(resistance) && resistance.length > 0) ? resistance[0] : price + 10;

  let direction = 'NEUTRAL';
  let confidence = 40;
  let reason = '';

  // 3. Logika Sederhana (Harga vs EMA & RSI)
  const isBullish = price > ema20 && rsi14 > 50;
  const isBearish = price < ema20 && rsi14 < 50;

  if (isBullish) {
    direction = 'BUY';
    confidence = 70;
    reason = `Bias Naik: Harga di atas EMA20, RSI ${rsi14.toFixed(1)}`;
  } else if (isBearish) {
    direction = 'SELL';
    confidence = 70;
    reason = `Bias Turun: Harga di bawah EMA20, RSI ${rsi14.toFixed(1)}`;
  } else {
    reason = `Konsolidasi: RSI ${rsi14.toFixed(1)} di area ${currentSupport.toFixed(0)} - ${currentResistance.toFixed(0)}`;
  }

  return { direction, confidence, reason };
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

  // JIKA NEUTRAL ATAU TIDAK ADA ATR, JANGAN HITUNG SL/TP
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
