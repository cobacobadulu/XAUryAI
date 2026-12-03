// client/src/components/analysis/LevelPanel.jsx
// 5️⃣ Panel level harga: SL, TP1, TP2, TP3.
import { formatPrice, formatDistance } from '../../lib/formatters.js';

const LEVEL_STYLES = {
  SL: {
    label: 'SL',
    desc: 'Stop Loss',
    color: 'text-sell',
    bar: 'bg-sell',
    border: 'border-sell/40',
    badge: 'bg-sell/15 text-sell border-sell/40',
  },
  TP1: {
    label: 'TP1',
    desc: 'Take Profit 1',
    color: 'text-buy',
    bar: 'bg-buy/70',
    border: 'border-buy/30',
    badge: 'bg-buy/10 text-buy border-buy/30',
  },
  TP2: {
    label: 'TP2',
    desc: 'Take Profit 2',
    color: 'text-buy',
    bar: 'bg-buy/85',
    border: 'border-buy/40',
    badge: 'bg-buy/15 text-buy border-buy/40',
  },
  TP3: {
    label: 'TP3',
    desc: 'Take Profit 3',
    color: 'text-buy',
    bar: 'bg-buy',
    border: 'border-buy/50',
    badge: 'bg-buy/20 text-buy border-buy/50',
  },
};

export default function LevelPanel({ levels = [], direction }) {
  if (!levels.length) {
    return (
      <div className="card-padded text-center text-sm text-gray-500">
        Level SL/TP belum tersedia.
      </div>
    );
  }

  // Urutkan: SL di bawah, TP naik — atau sesuai arah
  const ordered = ['SL', 'TP1', 'TP2', 'TP3']
    .map((key) => levels.find((l) => l.label === key))
    .filter(Boolean);

  const maxDistance = Math.max(...ordered.map((l) => Math.abs(l.distance) || 0), 1);

  return (
    <div className="card-padded">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[10px] uppercase tracking-widest text-gray-500">
          Level Harga
        </span>
        <span className="text-[10px] text-gray-500">
          {direction === 'SELL' ? 'Sell Setup' : direction === 'BUY' ? 'Buy Setup' : '—'}
        </span>
      </div>

      <div className="space-y-2">
        {ordered.map((lvl) => {
          const style = LEVEL_STYLES[lvl.label] ?? LEVEL_STYLES.TP1;
          const pct = Math.min(100, (Math.abs(lvl.distance) / maxDistance) * 100);

          return (
            <div
              key={lvl.label}
              className={`rounded-xl border ${style.border} bg-white/5 px-3 py-2`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${style.badge}`}
                  >
                    {style.label}
                  </span>
                  <span className="text-[11px] text-gray-500 truncate">
                    {style.desc}
                  </span>
                </div>

                <div className="text-right">
                  <div className={`price-mono text-sm font-bold ${style.color}`}>
                    {formatPrice(lvl.price)}
                  </div>
                  <div className="text-[10px] text-gray-500 price-mono">
                    {formatDistance(Math.abs(lvl.distance))} pts
                  </div>
                </div>
              </div>

              {/* Bar jarak relatif */}
              <div className="mt-1.5 h-1 w-full rounded-full bg-white/5 overflow-hidden">
                <div
                  className={`h-full rounded-full ${style.bar}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
