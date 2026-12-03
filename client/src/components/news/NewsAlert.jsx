// client/src/components/news/NewsAlert.jsx
// Notifikasi event mendatang ber-impact tinggi.
import { useNews } from '../../hooks/useNews.js';
import { formatRelative } from '../../lib/formatters.js';
import { IMPACT_COLORS } from '../../lib/constants.js';

const SOON_MS = 60 * 60 * 1000; // 1 jam

export default function NewsAlert({ limit = 3 }) {
  const { upcoming } = useNews();

  if (!upcoming.length) return null;

  const soon = upcoming
    .filter((ev) => {
      const diff = new Date(ev.time).getTime() - Date.now();
      return diff >= 0 && diff <= SOON_MS;
    })
    .slice(0, limit);

  if (!soon.length) return null;

  return (
    <div className="card-padded border border-gold/40 bg-gold/10">
      <div className="flex items-center gap-2 mb-2">
        <span className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse-live" />
        <span className="text-[10px] uppercase tracking-widest text-gold">
          Event Mendatang ({soon.length})
        </span>
      </div>

      <ul className="space-y-1.5">
        {soon.map((ev) => (
          <li key={ev.id} className="flex items-center justify-between gap-3 text-xs">
            <div className="min-w-0 flex items-center gap-2">
              <span
                className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded border ${
                  IMPACT_COLORS[ev.impact] ?? IMPACT_COLORS.low
                }`}
              >
                {ev.currency}
              </span>
              <span className="text-gray-200 truncate" title={ev.title}>
                {ev.title}
              </span>
            </div>
            <span className="price-mono text-[10px] text-gold shrink-0">
              {formatRelative(ev.time)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
