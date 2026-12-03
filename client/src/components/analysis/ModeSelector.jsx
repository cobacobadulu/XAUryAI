// client/src/components/analysis/ModeSelector.jsx
// 3️⃣ Pemilih mode trading untuk halaman AI Analysis.
import { MODES } from '../../lib/constants.js';

export default function ModeSelector({ value, onChange }) {
  return (
    <div className="card-padded">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[10px] uppercase tracking-widest text-gray-500">
          Mode Trading
        </span>
        <span className="text-[10px] text-gray-500">
          Sesuaikan gaya analisa
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {MODES.map((m) => {
          const active = value === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onChange?.(m.id)}
              aria-pressed={active}
              title={m.description}
              className={[
                'rounded-xl border px-3 py-2.5 text-left transition-all',
                active
                  ? 'border-gold bg-gold/15 shadow-glow-sm'
                  : 'border-dark-border bg-white/5 hover:bg-white/10',
              ].join(' ')}
            >
              <div
                className={[
                  'text-sm font-semibold',
                  active ? 'text-gold' : 'text-gray-300',
                ].join(' ')}
              >
                {m.label}
              </div>
              <div className="text-[10px] text-gray-500 mt-0.5">
                {m.timeframes.join(' · ')}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
