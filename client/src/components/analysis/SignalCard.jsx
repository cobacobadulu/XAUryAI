// client/src/components/analysis/SignalCard.jsx
// 4️⃣ Kartu sinyal: arah BUY/SELL, entry, dan confidence.
import { formatPrice, formatTime } from '../../lib/formatters.js';

const DIRECTION_STYLES = {
  BUY: {
    wrap: 'border-buy/40 bg-buy/10',
    text: 'text-buy',
    label: 'BUY',
    arrow: '▲',
  },
  SELL: {
    wrap: 'border-sell/40 bg-sell/10',
    text: 'text-sell',
    label: 'SELL',
    arrow: '▼',
  },
  NEUTRAL: {
    wrap: 'border-neutral/40 bg-neutral/10',
    text: 'text-neutral',
    label: 'NEUTRAL',
    arrow: '—',
  },
};

export default function SignalCard({ signal, timeframe, mode, loading }) {
  if (loading && !signal) {
    return (
      <div className="card-padded animate-pulse">
        <div className="h-4 w-24 bg-white/10 rounded mb-3" />
        <div className="h-10 w-40 bg-white/10 rounded" />
      </div>
    );
  }

  if (!signal) {
    return (
      <div className="card-padded text-center text-sm text-gray-500">
        Belum ada sinyal. Pilih timeframe &amp; mode.
      </div>
    );
  }

  const dir = DIRECTION_STYLES[signal.direction] ?? DIRECTION_STYLES.NEUTRAL;
  const confidence = Math.max(0, Math.min(100, Number(signal.confidence) || 0));

  return (
    <div className={`card-padded border ${dir.wrap}`}>
      {/* Baris atas: label + entry + meta */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-[10px] uppercase tracking-widest text-gray-500 mb-1">
            Open Posisi
          </div>
          <div className={`flex items-center gap-2 text-3xl font-extrabold ${dir.text}`}>
            <span>{dir.arrow}</span>
            <span>{dir.label}</span>
          </div>
        </div>

        <div className="text-right">
          <div className="text-[10px] uppercase tracking-widest text-gray-500">Entry</div>
          <div className="price-mono text-xl font-bold text-white">
            {formatPrice(signal.entry)}
          </div>
          <div className="text-[10px] text-gray-500 mt-1">
            {timeframe} · {mode}
          </div>
        </div>
      </div>

      {/* Confidence bar */}
      <div className="mt-4">
        <div className="flex items-center justify-between text-[10px] text-gray-500 mb-1">
          <span>Confidence</span>
          <span className="price-mono text-gray-300">{confidence.toFixed(0)}%</span>
        </div>
        <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              signal.direction === 'SELL' ? 'bg-sell' : 'bg-buy'
            }`}
            style={{ width: `${confidence}%` }}
          />
        </div>
      </div>

      {/* Alasan + waktu (Diperbaiki agar teks turun ke bawah) */}
      <div className="mt-3 flex items-start justify-between gap-3 text-[11px] text-gray-500">
        <span className="leading-relaxed break-words flex-1" title={signal.reason}>
          {signal.reason || '—'}
        </span>
        <span className="price-mono shrink-0 mt-0.5">{formatTime(signal.timestamp)}</span>
      </div>
    </div>
  );
}
