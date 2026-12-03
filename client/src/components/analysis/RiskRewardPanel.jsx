// client/src/components/analysis/RiskRewardPanel.jsx
// 6️⃣ Panel Risk:Reward — 1:1, 1:2, 1:3.
import { formatPrice, formatDistance } from '../../lib/formatters.js';

const RR_ORDER = ['1:1', '1:2', '1:3'];

export default function RiskRewardPanel({ riskReward = [], direction }) {
  if (!riskReward.length) {
    return (
      <div className="card-padded text-center text-sm text-gray-500">
        Risk/Reward belum tersedia.
      </div>
    );
  }

  const ordered = RR_ORDER.map((r) =>
    riskReward.find((item) => item.ratio === r)
  ).filter(Boolean);

  return (
    <div className="card-padded">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[10px] uppercase tracking-widest text-gray-500">
          Risk / Reward
        </span>
        <span className="text-[10px] text-gray-500">
          {direction === 'SELL' ? 'Sell' : direction === 'BUY' ? 'Buy' : '—'}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {ordered.map((rr) => {
          const isRec = !!rr.recommended;
          return (
            <div
              key={rr.ratio}
              className={[
                'rounded-xl border px-2.5 py-2 text-center transition-all',
                isRec
                  ? 'border-gold bg-gold/15 shadow-glow-sm'
                  : 'border-dark-border bg-white/5',
              ].join(' ')}
            >
              <div
                className={[
                  'text-sm font-extrabold',
                  isRec ? 'text-gold' : 'text-gray-300',
                ].join(' ')}
              >
                {rr.ratio}
              </div>

              <div className="mt-1 text-[10px] text-gray-500">Reward</div>
              <div className="price-mono text-xs text-buy">
                {formatDistance(rr.reward)} pts
              </div>

              <div className="mt-1 text-[10px] text-gray-500">Risk</div>
              <div className="price-mono text-xs text-sell">
                {formatDistance(rr.risk)} pts
              </div>

              {isRec && (
                <div className="mt-1 text-[9px] uppercase tracking-widest text-gold">
                  Rekomendasi
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Ringkasan harga TP terkait */}
      <div className="mt-3 grid grid-cols-3 gap-2 text-[10px] text-gray-500">
        {ordered.map((rr) => (
          <div key={`tp-${rr.ratio}`} className="text-center">
            <div className="uppercase tracking-widest">TP {rr.ratio.split(':')[1]}</div>
            <div className="price-mono text-gray-300">
              {formatPrice(rr.tpPrice ?? null)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
