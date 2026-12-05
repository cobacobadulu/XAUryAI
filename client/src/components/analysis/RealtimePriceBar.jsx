// client/src/components/analysis/RealtimePriceBar.jsx
import { useEffect, useRef, useState } from 'react';
import { useMarketData } from '../../hooks/useMarketData.js';
import {
  formatPrice,
  formatPercent,
  formatChange,
  formatTime,
  changeColor,
} from '../../lib/formatters.js';

// Data statis sementara untuk BTCUSD
const BTC_DATA = {
  price: 98500.25,
  change: 250.50,
  changePercent: 0.25,
  timestamp: Date.now()
};

export default function RealtimePriceBar() {
  const { data, connected } = useMarketData();
  const [flash, setFlash] = useState(null);
  const [isBtc, setIsBtc] = useState(false); // State ganti aset
  const prev = useRef(null);

  // Efek untuk ganti aset setiap 5 detik
  useEffect(() => {
    const interval = setInterval(() => {
      setIsBtc((prev) => !prev);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Tentukan data dan simbol yang aktif
  const activeData = isBtc ? BTC_DATA : data;
  const symbol = isBtc ? 'BTCUSD' : 'XAUUSD';
  
  // Logika status market
  // BTC selalu live, XAU mengikuti koneksi backend (jika offline/tutup, maka offline)
  const isLive = isBtc ? true : connected;

  useEffect(() => {
    if (!activeData?.price) return;
    const p = prev.current;
    if (p !== null && activeData.price !== p) {
      setFlash(activeData.price > p ? 'up' : 'down');
      const t = setTimeout(() => setFlash(null), 600);
      prev.current = activeData.price;
      return () => clearTimeout(t);
    }
    prev.current = activeData.price;
  }, [activeData?.price]);

  const flashClass =
    flash === 'up' ? 'animate-flash-green' : flash === 'down' ? 'animate-flash-red' : '';

  return (
    <div className={`card-padded ${flashClass}`}>
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        {/* Kiri: simbol + harga */}
        <div className="flex items-center gap-4">
          <div className="flex flex-col w-32">
            <span className="text-[10px] uppercase tracking-widest text-gray-500">
              Harga Sekarang
            </span>
            {/* Hanya menampilkan Simbol, tanpa teks Gold/Bitcoin */}
            <span className="text-sm font-bold text-gold transition-all duration-300">
              {symbol}
            </span>
          </div>

          <div className="price-mono text-3xl md:text-4xl font-extrabold text-white leading-none w-44">
            {activeData?.price != null ? formatPrice(activeData.price) : '—'}
          </div>

          <div className="flex flex-col text-xs">
            <span className={`price-mono font-semibold ${changeColor(activeData?.change)}`}>
              {formatChange(activeData?.change)}
            </span>
            <span className={`price-mono ${changeColor(activeData?.changePercent)}`}>
              {formatPercent(activeData?.changePercent)}
            </span>
          </div>
        </div>

        {/* Kanan: status + update terakhir */}
        <div className="flex items-center gap-3 text-[11px] text-gray-500">
          <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg border border-dark-border bg-white/5">
            <span
              className={[
                'w-1.5 h-1.5 rounded-full',
                isLive ? 'bg-buy animate-pulse-live' : 'bg-sell',
              ].join(' ')}
            />
            {/* Logika teks status */}
            <span>{isLive ? 'LIVE' : 'CLOSED'}</span>
          </div>
          <div className="hidden sm:block">
            Update: <span className="price-mono text-gray-400">{formatTime(activeData?.timestamp)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
