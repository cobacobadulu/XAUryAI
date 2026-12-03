// server/src/analysis/signalEngine.js
import { computeIndicators } from './indicators.js';
import { buildTpSl } from './tpSlCalculator.js';
import { getMode } from '../../../shared/modes.js';

export function decideDirection(ind, currentMarketPrice) {
  const { price, ema50, ema200, atr14, sar, support, resistance } = ind;

  // 1. Validasi Data (Anti-Crash)
  if (price === null || ema50 === null || atr14 === null || sar === null) {
    return { 
      direction: 'NEUTRAL', 
      confidence: 0, 
      reason: 'Data indikator (EMA/SAR/ATR) belum lengkap. Tunggu data terkumpul.', 
      entryPrice: currentMarketPrice 
    };
  }

  // 2. Tentukan Nilai Support & Resistance Terdekat
  const currentSupport = (Array.isArray(support) && support.length > 0) ? support[support.length - 1] : currentMarketPrice - 10;
  const currentResistance = (Array.isArray(resistance) && resistance.length > 0) ? resistance[resistance.length - 1] : currentMarketPrice + 10;

  let direction = 'NEUTRAL';
  let confidence = 40;
  let reason = '';
  let entryPrice = currentMarketPrice;

  // 3. Logika Konfluensi (EMA 50/200 + Parabolic SAR)
  // EMA 50 > 200 = Tren Makro Naik (Bullish)
  // Harga > EMA 50 = Tren Menengah Naik
  // SAR di bawah harga = Momentum Naik
  
  const isMacroUptrend = ema200 !== null ? (ema50 > ema200) : true; // Jika EMA200 belum siap, abaikan
  const isMacroDowntrend = ema200 !== null ? (ema50 < ema200) : true;

  const isPriceAboveEma50 = price > ema50;
  const isPriceBelowEma50 = price < ema50;
  
  const isSarBullish = sar < price; // SAR di bawah harga = Bullish
  const isSarBearish = sar > price; // SAR di atas harga = Bearish

  // 4. Aturan Entry (Konfluensi)
  const isStrongBuy = isMacroUptrend && isPriceAboveEma50 && isSarBullish;
  const isStrongSell = isMacroDowntrend && isPriceBelowEma50 && isSarBearish;

  // 5. Deteksi Overextended (Jangan Buy di puncak, jangan Sell di dasar)
  const distanceToEma50 = Math.abs(price - ema50);
  const maxDistance = atr14 * 2.0; // Toleransi 2x ATR
  const isOverextended = distanceToEma50 > maxDistance;

  if (isStrongBuy) {
    if (isOverextended) {
      direction = 'NEUTRAL';
      reason = `Tren Naik kuat, tapi harga terlalu jauh dari EMA50. Tunggu pullback.`;
    } else {
      direction = 'BUY';
      confidence = 85; // Konfluensi 3 indikator = Confidence tinggi
      entryPrice = Math.min(currentMarketPrice, ema50 + (atr14 * 0.5)); 
      reason = `Konfluensi Bullish: Harga > EMA50, SAR di bawah, Tren Makro Naik.`;
    }
  } else if (isStrongSell) {
    if (isOverextended) {
      direction = 'NEUTRAL';
      reason = `Tren Turun kuat, tapi harga terlalu jauh dari EMA50. Tunggu pullback.`;
    } else {
      direction = 'SELL';
      confidence = 85;
      entryPrice = Math.max(currentMarketPrice, ema50 - (atr14 * 0.5));
      reason = `Konfluensi Bearish: Harga < EMA50, SAR di atas, Tren Makro Turun.`;
    }
  } else {
    reason = `Pasar ambigu. Menunggu keselarasan EMA, SAR, dan Harga di area S: ${currentSupport.toFixed(2)} / R: ${currentResistance.toFixed(2)}`;
  }

  return { direction, confidence, reason, entryPrice };
}

export function buildSignal({ candles, timeframe, mode, currentMarketPrice }) {
  // Butuh minimal 200 candle untuk menghitung EMA200 dengan akurat
  if (!Array.isArray(candles) || candles.length < 60) return null; 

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
      ema50: ind.ema50,
      ema200: ind.ema200,
      sar: ind.sar,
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
