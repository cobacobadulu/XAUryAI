// server/src/analysis/signalEngine.js
import { computeIndicators } from './indicators.js';
import { buildTpSl } from './tpSlCalculator.js';
import { getMode } from '../../../shared/modes.js';

export function decideDirection(ind) {
  const { price, ema20, ema50, rsi14, support, resistance } = ind;

  if ([price, ema20, ema50, rsi14].some((v) => v === null || v === undefined)) {
    return { direction: 'NEUTRAL', confidence: 0, reason: 'Indikator dasar belum lengkap' };
  }

  // PENGAMAN: Jika S&R null, gunakan harga saat ini agar tidak crash
  const validSupport = support ?? price - 2;
  const validResistance = resistance ?? price + 2;

  // 1. Tentukan Tren Utama (EMA)
  const isUptrend = price > ema20 && ema20 > ema50;
  const isDowntrend = price < ema20 && ema20 < ema50;

  // 2. Tentukan Jarak ke Support/Resistance
  const distToRes = Math.abs(validResistance - price);
  const distToSup = Math.abs(price - validSupport);
  
  // Threshold jarak
  const isNearResistance = distToRes < (price * 0.002); 
  const isNearSupport = distToSup < (price * 0.002);

  let score = 50;
  let reason = '';

  // 3. Logika Keputusan (Gabungan Tren & S&R)
  // SKENARIO SELL: Tren turun ATAU Harga mentok di Resistance
  if (isDowntrend || (isNearResistance && rsi14 > 60)) {
    score += 20;
    if (isNearResistance) score += 15;
    if (rsi14 > 60) score += 10;
    
    reason = isNearResistance 
      ? `Resistance ditolak di ${validResistance.toFixed(2)}, RSI (${rsi14.toFixed(1)})`
      : `Tren turun terkonfirmasi, RSI ${rsi14.toFixed(1)}`;
      
    const confidence = Math.min(100, score);
    return { direction: 'SELL', confidence, reason };
  }

  // SKENARIO BUY: Tren naik ATAU Harga mantul di Support
  if (isUptrend || (isNearSupport && rsi14 < 40)) {
    score += 20;
    if (isNearSupport) score += 15;
    if (rsi14 < 40) score += 10;
    
    reason = isNearSupport
      ? `Support memantul di ${validSupport.toFixed(2)}, RSI (${rsi14.toFixed(1)})`
      : `Tren naik terkonfirmasi, RSI ${rsi14.toFixed(1)}`;
      
    const confidence = Math.min(100, score);
    return { direction: 'BUY', confidence, reason };
  }

  // Jika tidak ada sinyal jelas
  return {
    direction: 'NEUTRAL',
    confidence: 40,
    reason: `Konsolidasi di area ${validSupport.toFixed(0)} - ${validResistance.toFixed(0)} (RSI ${rsi14.toFixed(1)})`,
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
