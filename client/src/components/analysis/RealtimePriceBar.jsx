// client/src/components/analysis/RealtimePriceBar.jsx
// 1️⃣ Bar harga realtime XAUUSD untuk halaman AI Analysis.
import { useEffect, useRef, useState } from 'react';
import { useMarketData } from '../../hooks/useMarketData.js';
import {
  formatPrice,
  formatPercent,
  formatChange,
  formatTime,
  changeColor,
} from '../../lib/formatters.js';

export default function RealtimePriceBar() {
  const { data } = useMarketData(); // Kita tidak perlu 'connected' lagi
  const [flash, setFlash] = useState(null); // 'up' | 'down'
  const prev = useRef(null);

  useEffect(() => {
    if (!data?.price) return;
    const p = prev.current;
    if (p !== null && data.price !== p) {
      setFlash(data.price > p ? 'up' : 'down');
      const t = setTimeout(() => setFlash(null), 600);
      prev.current = data.price;
      return () => clearTimeout(t);
    }
    prev.current = data.price;
  }, [data?.price]);

  const flashClass =
    flash === 'up' ? 'animate-flash-green' : flash === 'down' ? 'animate-flash-red' : '';

  // Cek apakah data harga tersedia
  const isDataAvailable = data?.price != null;

  return (
    <div className={`card-padded ${flashClass}`}>
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        {/* Kiri: simbol + harga */}
        <div className="flex items-center gap-4">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-widest text-gray-500">
              Harga Sekarang
            </span>
            <span className="text-sm font-bold text-gold">XAUUSD · Gold</span>
          </div>

          <div className="price-mono text-3xl md:text-4xl font-extrabold text-white leading-none">
            {isDataAvailable ? formatPrice(data.price) : '—'}
          </div>

          <div className="flex flex-col text-xs">
            <span className={`price-mono font-semibold ${changeColor(data?.change)}`}>
              {formatChange(data?.change)}
            </span>
            <span className={`price-mono ${changeColor(data?.changePercent)}`}>
              {formatPercent(data?.changePercent)}
            </span>
          </div>
        </div>

        {/* Kanan: status + update terakhir */}
        <div className="flex items-center gap-3 text-[11px] text-gray-500">
          {/* Label diganti menjadi indikator hijau jika data ada */}
          <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg border border-dark-border bg-white/5">
            <span
              className={[
                'w-1.5 h-1.5 rounded-full',
                isDataAvailable ? 'bg-buy' : 'bg-gray-500',
              ].join(' ')}
            />
            <span>{isDataAvailable ? 'LIVE' : 'MEMUAT'}</span>
          </div>
          <div className="hidden sm:block">
            Update: <span className="price-mono text-gray-400">{formatTime(data?.timestamp)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
