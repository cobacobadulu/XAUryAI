// server/src/analysis/indicators.js
// Indikator teknikal dasar — dihitung manual, tanpa library berbayar.

/**
 * Simple Moving Average.
 * @param {number[]} values
 * @param {number} period
 * @returns {number[]} array SMA (panjang = values.length - period + 1)
 */
export function sma(values, period) {
  if (!Array.isArray(values) || values.length < period || period <= 0) return [];
  const out = [];
  let sum = 0;
  for (let i = 0; i < values.length; i++) {
    sum += values[i];
    if (i >= period) sum -= values[i - period];
    if (i >= period - 1) out.push(sum / period);
  }
  return out;
}

/**
 * Exponential Moving Average.
 * @param {number[]} values
 * @param {number} period
 * @returns {number[]}
 */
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

/**
 * Relative Strength Index (Wilder).
 * @param {number[]} values (harga close)
 * @param {number} period (default 14)
 * @returns {number[]}
 */
export function rsi(values, period = 14) {
  if (!Array.isArray(values) || values.length <= period) return [];
  const gains = [];
  const losses = [];
  for (let i = 1; i < values.length; i++) {
    const diff = values[i] - values[i - 1];
    gains.push(Math.max(0, diff));
    losses.push(Math.max(0, -diff));
  }

  let avgGain = gains.slice(0, period).reduce((a, b) => a + b, 0) / period;
  let avgLoss = losses.slice(0, period).reduce((a, b) => a + b, 0) / period;

  const out = [];
  const calc = () => {
    if (avgLoss === 0) return 100;
    const rs = avgGain / avgLoss;
    return 100 - 100 / (1 + rs);
  };
  out.push(calc());

  for (let i = period; i < gains.length; i++) {
    avgGain = (avgGain * (period - 1) + gains[i]) / period;
    avgLoss = (avgLoss * (period - 1) + losses[i]) / period;
    out.push(calc());
  }
  return out;
}

/**
 * Average True Range (Wilder).
 * @param {Array<{high:number, low:number, close:number}>} candles
 * @param {number} period (default 14)
 * @returns {number[]}
 */
export function atr(candles, period = 14) {
  if (!Array.isArray(candles) || candles.length <= period) return [];
  const trs = [];
  for (let i = 0; i < candles.length; i++) {
    const c = candles[i];
    if (i === 0) {
      trs.push(c.high - c.low);
    } else {
      const prevClose = candles[i - 1].close;
      trs.push(
        Math.max(
          c.high - c.low,
          Math.abs(c.high - prevClose),
          Math.abs(c.low - prevClose)
        )
      );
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
 * Support & Resistance sederhana dari swing high/low.
 * @param {Array<{high:number, low:number}>} candles
 * @param {number} lookback (default 20)
 * @returns {{ support: number[], resistance: number[] }}
 */
export function supportResistance(candles, lookback = 20) {
  if (!Array.isArray(candles) || candles.length < lookback * 2) {
    return { support: [], resistance: [] };
  }

  const support = [];
  const resistance = [];

  for (let i = lookback; i < candles.length - lookback; i++) {
    const window = candles.slice(i - lookback, i + lookback + 1);
    const c = candles[i];
    const isHigh = window.every((w) => w.high <= c.high);
    const isLow = window.every((w) => w.low >= c.low);
    if (isHigh) resistance.push(c.high);
    if (isLow) support.push(c.low);
  }

  // Ambil beberapa level terdekat dari harga terakhir
  const lastPrice = candles[candles.length - 1].close;
  const nearest = (arr, dir) =>
    [...new Set(arr.map((n) => +n.toFixed(2)))]
      .sort((a, b) => (dir === 'up' ? a - b : b - a))
      .filter((n) => (dir === 'up' ? n > lastPrice : n < lastPrice))
      .slice(0, 3);

  return {
    support: nearest(support, 'down'),
    resistance: nearest(resistance, 'up'),
  };
}

/**
 * Ringkasan indikator untuk engine sinyal.
 * @param {Array<{open:number, high:number, low:number, close:number}>} candles
 */
export function computeIndicators(candles) {
  const closes = candles.map((c) => c.close);
  const ema20 = ema(closes, 20);
  const ema50 = ema(closes, 50);
  const rsi14 = rsi(closes, 14);
  const atr14 = atr(candles, 14);
  const sr = supportResistance(candles, 20);

  const last = (arr) => (arr.length ? arr[arr.length - 1] : null);

  return {
    price: closes[closes.length - 1] ?? null,
    ema20: last(ema20),
    ema50: last(ema50),
    rsi14: last(rsi14),
    atr14: last(atr14),
    support: sr.support,
    resistance: sr.resistance,
  };
}
