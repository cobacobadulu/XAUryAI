// server/src/analysis/tpSlCalculator.js
// Hitung SL dan 1 TP dengan jarak yang sudah ditentukan (Hardcoded).

const round = (n, d = 2) => Math.round(n * 10 ** d) / 10 ** d;

export function buildTpSl({
  entry,
  direction,
  // atr dan atrMultiplier tidak lagi digunakan untuk jarak, 
  // tapi kita biarkan parameternya agar tidak error saat dipanggil
  atr, 
  atrMultiplier = 1.5,
}) {
  // Validasi dasar agar tidak error
  if (!Number.isFinite(entry)) {
    return { levels: [], riskReward: [] };
  }
  if (direction !== 'BUY' && direction !== 'SELL') {
    return { levels: [], riskReward: [] };
  }

  const sign = direction === 'BUY' ? 1 : -1;
  
  // --- PERUBAHAN DISINI ---
  // Kita paksa jarak SL = 1.00 dan TP = 2.00
  const riskDistance = 1.00; 
  const rewardDistance = 2.00;

  // SL berlawanan arah entry
  const slPrice = entry - sign * riskDistance;

  // 1 TP
  const tpPrice = entry + sign * rewardDistance;

  const levels = [
    { label: 'SL', price: round(slPrice), distance: round(riskDistance) },
    { label: 'TP', price: round(tpPrice), distance: round(rewardDistance) },
  ];

  // Kosongkan riskReward karena sudah tidak dipakai di frontend
  return { levels, riskReward: [] };
}
