// server/src/analysis/signalEngine.js
import { computeIndicators } from './indicators.js';
import { buildTpSl } from './tpSlCalculator.js';
import { getMode } from '../../../shared/modes.js';

export function decideDirection(ind) {
  const { price, ema20, ema50, rsi14, support, resistance } = ind;

  if ([price, ema20, ema50, rsi14].some((v) => v === null || v === undefined)) {
    return { direction: 'NEUTRAL', confidence: 0, reason: 'Indikator dasar belum lengkap' };
  }

  // PERBAIKAN: support & resistance adalah Array. 
  // Kita ambil nilai pertamanya (paling dekat dengan harga).
  // Jika Array kosong (tidak ada S&R), kita beri jarak aman dari harga.
  const nearestSupport = (Array.isArray(support) && support.length > 0) ? support[0] : price - 5;
  const nearestResistance = (Array.isArray(resistance) && resistance.length > 0) ? resistance[0] : price + 5;

  const isUptrend = price > ema20 && ema20 > ema50;
  const isDowntrend = price < ema20 && ema20 < ema50;

  const distToRes = Math.abs(nearestResistance - price);
  const distToSup = Math.abs(price - nearestSupport);
  
  // Threshold jarak (0.2% dari harga saat ini)
  const isNearResistance = distToRes < (price * 0.002); 
  const isNearSupport = distToSup < (price * 0.002);

  let score = 50;
  let reason = '';

  // SKENARIO SELL
  if (isDowntrend || (isNearResistance && rsi14 > 60)) {
    score += 20;
    if (isNearResistance) score += 15;
    if (rsi14 > 60) score += 10;
    
    reason = isNearResistance 
      ? `Resistance ditolak di ${nearestResistance.toFixed(2)}, RSI (${rsi14.toFixed(1)})`
      : `Tren turun terkonfirmasi, RSI ${rsi14.toFixed(1)}`;
      
    return { direction: 'SELL', confidence: Math.min(100, score), reason };
  }

  // SKENARIO BUY
  if (isUptrend || (isNearSupport && rsi14 < 40)) {
    score += 20;
    if (isNearSupport) score += 15;
    if (rsi14 < 40) score += 10;
    
    reason = isNearSupport
      ? `Support memantul di ${nearestSupport.toFixed(2)}, RSI (${rsi14.toFixed(1)})`
      : `Tren naik terkonfirmasi, RSI ${rsi14.toFixed(1)}`;
      
    return { direction: 'BUY', confidence: Math.min(100, score), reason };
  }

  // NEUTRAL
  return {
    direction: 'NEUTRAL',
    confidence: 40,
    reason: `Konsolidasi di area S: ${nearestSupport.toFixed(0)} / R: ${nearestResistance.toFixed(0)}`,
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
      // Simpan sebagai array untuk referensi frontend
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
