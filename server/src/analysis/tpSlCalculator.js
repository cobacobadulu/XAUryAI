// server/src/analysis/tpSlCalculator.js
// Hitung SL, TP1..TP3 dan opsi Risk:Reward dari entry, arah, dan ATR.

const round = (n, d = 2) => Math.round(n * 10 ** d) / 10 ** d;

/**
 * Hitung level SL & TP berdasarkan ATR + rasio RR.
 * @param {object} params
 * @param {number} params.entry
 * @param {'BUY'|'SELL'} params.direction
 * @param {number} params.atr
 * @param {number} [params.atrMultiplier=1.5]
 * @param {number[]} [params.rrTargets=[1,2,3]]
 * @returns {{ levels: Array<{label:string, price:number, distance:number}>, riskReward: Array<object> }}
 */
export function buildTpSl({
  entry,
  direction,
  atr,
  atrMultiplier = 1.5,
  rrTargets = [1, 2, 3],
}) {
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

  // TP berdasarkan RR dari SL
  const tpPrices = rrTargets.map((rr) => entry + sign * riskDistance * rr);

  const levels = [
    { label: 'SL', price: round(slPrice), distance: round(riskDistance) },
    ...tpPrices.map((p, i) => ({
      label: `TP${i + 1}`,
      price: round(p),
      distance: round(Math.abs(p - entry)),
    })),
  ];

  // Pilih RR rekomendasi: yang tengah (1:2) jika ada, else pertama
  const recIndex = rrTargets.indexOf(2) !== -1 ? rrTargets.indexOf(2) : 0;

  const riskReward = rrTargets.map((rr, i) => ({
    ratio: `1:${rr}`,
    reward: round(riskDistance * rr),
    risk: round(riskDistance),
    recommended: i === recIndex,
    tpPrice: round(tpPrices[i]),
  }));

  return { levels, riskReward };
}
