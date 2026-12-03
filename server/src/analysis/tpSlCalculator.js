// server/src/analysis/tpSlCalculator.js
// Hitung SL dan 1 TP dari entry, arah, dan ATR.

const round = (n, d = 2) => Math.round(n * 10 ** d) / 10 ** d;

/**
 * Hitung level SL & 1 TP berdasarkan ATR + rasio RR.
 * @param {object} params
 * @param {number} params.entry
 * @param {'BUY'|'SELL'} params.direction
 * @param {number} params.atr
 * @param {number} [params.atrMultiplier=1.5]
 * @returns {{ levels: Array<{label:string, price:number, distance:number}>, riskReward: Array<object> }}
 */
export function buildTpSl({
  entry,
  direction,
  atr,
  atrMultiplier = 1.5,
}) {
  // Validasi dasar agar tidak error
  if (!Number.isFinite(entry) || !Number.isFinite(atr) || atr <= 0) {
    return { levels: [], riskReward: [] };
  }
  if (direction !== 'BUY' && direction !== 'SELL') {
    return { levels: [], riskReward: [] };
  }

  const sign = direction === 'BUY' ? 1 : -1;
  const riskDistance = atr * atrMultiplier;

  // SL berlawanan arah entry
  const slPrice = entry - sign * riskDistance;

  // HANYA 1 TP (Menggunakan rasio 1:1.5 atau 1:2, di sini kita pakai 1:2)
  const rrTarget = 2; 
  const tpPrice = entry + sign * riskDistance * rrTarget;

  const levels = [
    { label: 'SL', price: round(slPrice), distance: round(riskDistance) },
    { label: 'TP', price: round(tpPrice), distance: round(Math.abs(tpPrice - entry)) },
  ];

  // Kosongkan riskReward karena sudah tidak dipakai di frontend
  return { levels, riskReward: [] };
}
