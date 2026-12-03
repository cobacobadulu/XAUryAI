// client/src/components/analysis/LevelPanel.jsx
// 5️⃣ Panel level harga: Hanya SL dan 1 TP.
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
  TP: {
    label: 'TP',
    desc: 'Take Profit',
    color: 'text-buy',
    bar: 'bg-buy/70',
    border: 'border-buy/30',
    badge: 'bg-buy/10 text-buy border-buy/30',
  },
};

export default function LevelPanel({ levels = [], direction }) {
  // Jika tidak ada level (NEUTRAL), sembunyikan panel sepenuhnya
  if (!levels.length) {
    return (
      <div className="card-padded text-center text-sm text-gray-500">
        Level SL/TP belum tersedia.
      </div>
    );
  }

  // Hanya ambil SL dan TP dari data yang dikirim backend
  const ordered = ['SL', 'TP']
    .map((key) => levels.find((l) => l.label === key || (key === 'TP' && l.label === 'TP1')))
    .filter(Boolean);

  // Jika karena suatu hal datanya kosong, jangan tampilkan apa-apa
  if (ordered.length === 0) return null;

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
          // Jika label dari backend masih TP1, kita paksa pakai style TP
          const styleKey = lvl.label === 'SL' ? 'SL' : 'TP';
          const style = LEVEL_STYLES[styleKey];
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
                    {/* PERUBAHAN DI SINI: pts menjadi PIPS */}
                    {formatDistance(Math.abs(lvl.distance))} PIPS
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
