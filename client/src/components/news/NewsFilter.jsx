// client/src/components/news/NewsFilter.jsx
// Filter impact untuk kalender ekonomi.
const OPTIONS = [
  { id: 'all',    label: 'Semua' },
  { id: 'high',   label: 'High',   dot: 'bg-sell' },
  { id: 'medium', label: 'Medium', dot: 'bg-gold' },
  { id: 'low',    label: 'Low',    dot: 'bg-neutral' },
];

export default function NewsFilter({ value, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {OPTIONS.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange?.(opt.id)}
            aria-pressed={active}
            className={[
              'chip inline-flex items-center gap-1.5',
              active ? 'chip-active' : '',
            ].join(' ')}
          >
            {opt.dot && (
              <span className={`w-1.5 h-1.5 rounded-full ${opt.dot}`} />
            )}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
