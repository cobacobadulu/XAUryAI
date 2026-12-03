// client/src/components/analysis/TimeframeSelector.jsx
// 2️⃣ Pemilih timeframe untuk halaman AI Analysis.
import { TIMEFRAMES } from '../../lib/constants.js';

export default function TimeframeSelector({ value, onChange }) {
  return (
    <div className="card-padded">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[10px] uppercase tracking-widest text-gray-500">
          Timeframe
        </span>
        <span className="text-[10px] text-gray-500">
          Pilih TF untuk analisa
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {TIMEFRAMES.map((tf) => {
          const active = value === tf.id;
          return (
            <button
              key={tf.id}
              type="button"
              onClick={() => onChange?.(tf.id)}
              aria-pressed={active}
              className={[
                'chip',
                active ? 'chip-active' : '',
              ].join(' ')}
            >
              {tf.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
