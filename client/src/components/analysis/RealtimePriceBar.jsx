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

export default function RealtimePriceBar() {
  const { data: xauData, connected: xauConnected } = useMarketData();
  
  const [btcData, setBtcData] = useState(null);
  const [isBtc, setIsBtc] = useState(false); // State untuk ganti aset
  const [flash, setFlash] = useState(null);
  const prev = useRef(null);

  // 1. Ambil harga BTC Live dari Coinbase API
  useEffect(() => {
    const fetchBtc = async () => {
      try {
        const res = await fetch('https://api.coinbase.com/v2/prices/BTC-USD/spot');
        if (!res.ok) throw new Error('Gagal mengambil harga BTC');
        const json = await res.json();
        const price = Number(json.data.amount);
        
        // Simulasi perubahan (karena API spot hanya kasih harga sekarang)
        // Kita hitung perubahannya dari harga sebelumnya
        setBtcData((prevData) => {
          const change = prevData ? price - prevData.price : 0;
          const changePercent = prevData ? (change / prevData.price) * 100 : 0;
          return {
            price,
            change,
            changePercent,
            timestamp: Date.now(),
          };
        });
      } catch (err) {
        console.error(err);
      }
    };

    fetchBtc(); // Ambil pertama kali
    const interval = setInterval(fetchBtc, 5000); // Update tiap 5 detik
    return () => clearInterval(interval);
  }, []);

  // 2. Efek untuk ganti aset setiap 5 detik
  useEffect(() => {
    const interval = setInterval(() => {
      setIsBtc((prev) => !prev);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // 3. Tentukan data dan simbol yang aktif
  const activeData = isBtc ? btcData : xauData;
  const symbol = isBtc ? 'BTCUSD' : 'XAUUSD';
  
  // Logika status market
  // BTC selalu live, XAU mengikuti koneksi backend
  const isLive = isBtc ? true : xauConnected;

  // 4. Efek flash saat harga berubah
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
            {/* Logika teks status: LIVE untuk BTC, CLOSED jika XAU mati */}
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
