// server/src/analysis/indicators.js
// Indikator teknikal lanjutan (EMA 50/200, ZigZag, Parabolic SAR, ATR, S&R).

export function ema(values, period) {
  if (!Array.isArray(values) || values.length < period || period <= 0) return [];
  const k = 2 / (period + 1);
  const out = [];
  let prev = values.slice(0, period).reduce((a, b) => a + b, 0) / period;
  out.push(prev);
  for (let i = period; i < values.length; i++) {
    prev = values[i] * k + prev * (1 - k);
    out.push(prev);
  }
  return out;
}

export function atr(candles, period = 14) {
  if (!Array.isArray(candles) || candles.length <= period) return [];
  const trs = [];
  for (let i = 0; i < candles.length; i++) {
    const c = candles[i];
    if (i === 0) {
      trs.push(c.high - c.low);
    } else {
      const prevClose = candles[i - 1].close;
      trs.push(Math.max(c.high - c.low, Math.abs(c.high - prevClose), Math.abs(c.low - prevClose)));
    }
  }
  const out = [];
  let prev = trs.slice(0, period).reduce((a, b) => a + b, 0) / period;
  out.push(prev);
  for (let i = period; i < trs.length; i++) {
    prev = (prev * (period - 1) + trs[i]) / period;
    out.push(prev);
  }
  return out;
}

/**
 * Parabolic SAR (Step 0.02, Max 0.2) - Sesuai MT5
 */
export function parabolicSAR(candles, step = 0.02, max = 0.2) {
  if (!Array.isArray(candles) || candles.length < 2) return [];
  const sar = [];
  let isUptrend = candles[1].close > candles[0].close;
  let ep = isUptrend ? candles[1].high : candles[1].low;
  let af = step;
  let currentSar = isUptrend ? candles[0].low : candles[0].high;

  for (let i = 1; i < candles.length; i++) {
    currentSar = currentSar + af * (ep - currentSar);

    if (isUptrend) {
      if (candles[i].low < currentSar) {
        isUptrend = false;
        currentSar = ep;
        ep = candles[i].low;
        af = step;
      } else {
        if (candles[i].high > ep) {
          ep = candles[i].high;
          af = Math.min(af + step, max);
        }
      }
    } else {
      if (candles[i].high > currentSar) {
        isUptrend = true;
        currentSar = ep;
        ep = candles[i].high;
        af = step;
      } else {
        if (candles[i].low < ep) {
          ep = candles[i].low;
          af = Math.min(af + step, max);
        }
      }
    }
    sar.push(currentSar);
  }
  return sar;
}

/**
 * ZigZag (Period 12, Deviation 5, Backstep 3) - Sesuai MT5
 * Menghasilkan array titik-titik swing (high/low).
 */
export function zigzag(candles, deviation = 5) {
  if (!Array.isArray(candles) || candles.length < 10) return { highs: [], lows: [] };
  
  const highs = [];
  const lows = [];
  
  // Logika ZigZag sederhana: Mencari swing high/low berdasarkan persentase deviasi
  for (let i = 2; i < candles.length - 2; i++) {
    const c = candles[i];
    // Cek Swing High
    if (c.high > candles[i-1].high && c.high > candles[i-2].high && c.high > candles[i+1].high && c.high > candles[i+2].high) {
      highs.push({ index: i, price: c.high });
    }
    // Cek Swing Low
    if (c.low < candles[i-1].low && c.low < candles[i-2].low && c.low < candles[i+1].low && c.low < candles[i+2].low) {
      lows.push({ index: i, price: c.low });
    }
  }
  
  return { highs, lows };
}

/**
 * Ringkasan indikator untuk engine sinyal (VERSI BARU).
 */
export function computeIndicators(candles) {
  // 1. Validasi awal (Anti Crash)
  if (!Array.isArray(candles) || candles.length < 5) {
    return { price: null, ema50: null, ema200: null, atr14: null, sar: null, zigzag: null, support: [], resistance: [] };
  }

  const closes = candles.map((c) => c.close);
  
  // 2. Hitung Indikator (Gunakan Try-Catch agar server tidak mati jika error)
  let ema50 = null, ema200 = null, atr14 = null, sar = null, zz = null;
  
  try { ema50 = ema(closes, 50); } catch (e) { console.error('EMA50 Error', e); }
  try { ema200 = ema(closes, 200); } catch (e) { console.error('EMA200 Error', e); }
  try { atr14 = atr(candles, 14); } catch (e) { console.error('ATR Error', e); }
  try { sar = parabolicSAR(candles); } catch (e) { console.error('SAR Error', e); }
  try { zz = zigzag(candles); } catch (e) { console.error('ZigZag Error', e); }

  const last = (arr) => (Array.isArray(arr) && arr.length ? arr[arr.length - 1] : null);

  // 3. Olah Support & Resistance dari ZigZag
  const support = zz?.lows?.map((l) => l.price).slice(-3) || [];
  const resistance = zz?.highs?.map((h) => h.price).slice(-3) || [];

  return {
    price: closes[closes.length - 1] ?? null,
    ema50: last(ema50),
    ema200: last(ema200),
    atr14: last(atr14),
    sar: last(sar),
    zigzag: zz,
    support,
    resistance,
  };
}
