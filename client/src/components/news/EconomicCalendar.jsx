// client/src/components/news/EconomicCalendar.jsx
// Tabel kalender ekonomi ForexFactory.
import { useNews } from '../../hooks/useNews.js';
import { formatDateTime, formatRelative } from '../../lib/formatters.js';
import { IMPACT_COLORS } from '../../lib/constants.js';
import NewsFilter from './NewsFilter.jsx';

export default function EconomicCalendar() {
  const { filtered, impactFilter, setImpactFilter, loading, error, refresh } = useNews();

  return (
    <div className="card-padded">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <div>
          <div className="text-[10px] uppercase tracking-widest text-gray-500">
            Economic Calendar
          </div>
          <div className="text-sm font-semibold text-gray-200">
            Impactful Events
          </div>
        </div>
        <NewsFilter value={impactFilter} onChange={setImpactFilter} />
      </div>

      {/* State: loading / error / kosong */}
      {loading && (
        <div className="text-sm text-gray-500 py-6 text-center">Memuat kalender…</div>
      )}

      {error && !loading && (
        <div className="text-sm text-sell py-6 text-center">
          Gagal memuat kalender. {error}
          <button onClick={refresh} className="btn-ghost ml-2 !py-1 !px-2 text-xs">
            Coba lagi
          </button>
        </div>
      )}

       {!loading && !error && filtered.length === 0 && (
       <div className="text-sm text-gray-500 py-6 text-center leading-relaxed">
       Saat ini tidak ada berita <span className="text-gold font-semibold">High Impact</span> dalam waktu dekat.
       </div>
       )}

      {/* Tabel */}
      {!loading && !error && filtered.length > 0 && (
        <div className="overflow-x-auto -mx-2">
          <table className="min-w-full text-xs">
            <thead>
              <tr className="text-[10px] uppercase tracking-widest text-gray-500 border-b border-dark-border">
                <th className="text-left px-2 py-2">Waktu</th>
                <th className="text-left px-2 py-2">Cur</th>
                <th className="text-left px-2 py-2">Event</th>
                <th className="text-center px-2 py-2">Impact</th>
                <th className="text-right px-2 py-2">Actual</th>
                <th className="text-right px-2 py-2">Forecast</th>
                <th className="text-right px-2 py-2">Previous</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((ev) => (
                <tr
                  key={ev.id}
                  className="border-b border-dark-border/60 hover:bg-white/5 transition-colors"
                >
                  <td className="px-2 py-2 whitespace-nowrap">
                    <div className="text-gray-300">{formatDateTime(ev.time)}</div>
                    <div className="text-[10px] text-gray-500">{formatRelative(ev.time)}</div>
                  </td>
                  <td className="px-2 py-2 font-semibold text-gold">{ev.currency}</td>
                  <td className="px-2 py-2 text-gray-200 max-w-[220px] truncate" title={ev.title}>
                    {ev.title}
                  </td>
                  <td className="px-2 py-2 text-center">
                    <span
                      className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded border ${
                        IMPACT_COLORS[ev.impact] ?? IMPACT_COLORS.low
                      }`}
                    >
                      {ev.impact}
                    </span>
                  </td>
                  <td className="px-2 py-2 text-right price-mono text-gray-300">
                    {ev.actual || '—'}
                  </td>
                  <td className="px-2 py-2 text-right price-mono text-gray-400">
                    {ev.forecast || '—'}
                  </td>
                  <td className="px-2 py-2 text-right price-mono text-gray-500">
                    {ev.previous || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
