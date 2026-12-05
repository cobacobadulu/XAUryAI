// client/src/components/market/TickerTape.jsx
// Ticker harga berjalan untuk beberapa instrumen utama.
import { useEffect, useState } from 'react';
import { API_BASE, POLL_INTERVAL_MARKET } from '../../lib/constants.js';
import { formatPrice, formatPercent, changeColor } from '../../lib/formatters.js';

const DEFAULT_SYMBOLS = ['XAUUSD', 'BTCUSD', 'EURUSD', 'GBPUSD', 'USDJPY'];

export default function TickerTape({ symbols = DEFAULT_SYMBOLS }) {
  const [quotes, setQuotes] = useState([]);

  useEffect(() => {
    let cancelled = false;

    const fetchQuotes = async () => {
      try {
        const res = await fetch(`${API_BASE}/market/quotes?symbols=${symbols.join(',')}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        if (!cancelled && Array.isArray(json?.data)) setQuotes(json.data);
      } catch {
        /* biarkan kosong; ticker hanya pelengkap */
      }
    };

    fetchQuotes();
    const id = setInterval(fetchQuotes, POLL_INTERVAL_MARKET);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [symbols]);

  if (!quotes.length) {
    return (
      <div className="card px-4 py-2 text-[11px] text-gray-500">
        Memuat ticker harga…
      </div>
    );
  }

  // Duplikasi item agar animasi marquee mulus
  const items = [...quotes, ...quotes];

  return (
    <div className="card overflow-hidden">
      <div className="ticker-track flex items-center gap-6 px-4 py-2 whitespace-nowrap">
        {items.map((q, i) => (
          <div key={`${q.symbol}-${i}`} className="flex items-center gap-2 text-xs">
            <span className="font-semibold text-gray-300">{q.symbol}</span>
            <span className="price-mono text-white">{formatPrice(q.price)}</span>
            <span className={`price-mono ${changeColor(q.changePercent)}`}>
              {formatPercent(q.changePercent)}
            </span>
            <span className="text-dark-border">·</span>
          </div>
        ))}
      </div>

      <style>{`
        .ticker-track {
          animation: tickerScroll 40s linear infinite;
        }
        .ticker-track:hover { animation-play-state: paused; }
        @keyframes tickerScroll {
          from { transform: translateX(0); }
          to   { transform: translateX(-50%); }
        }
        @media (prefers-reduced-motion: reduce) {
          .ticker-track { animation: none; }
        }
      `}</style>
    </div>
  );
}
