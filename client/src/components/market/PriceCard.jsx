// client/src/components/market/PriceCard.jsx
// Kartu harga realtime XAUUSD dengan efek flash saat harga berubah.
import { useEffect, useRef, useState } from 'react';
import { useMarketData } from '../../hooks/useMarketData.js';
import {
  formatPrice,
  formatPercent,
  formatChange,
  changeColor,
} from '../../lib/formatters.js';

export default function PriceCard() {
  const { data, connected } = useMarketData();
  const [flash, setFlash] = useState(null); // 'up' | 'down' | null
  const prevPrice = useRef(null);

  useEffect(() => {
    if (!data?.price) return;
    const prev = prevPrice.current;
    if (prev !== null && data.price !== prev) {
      setFlash(data.price > prev ? 'up' : 'down');
      const t = setTimeout(() => setFlash(null), 600);
      prevPrice.current = data.price;
      return () => clearTimeout(t);
    }
    prevPrice.current = data.price;
  }, [data?.price]);

  const price = data?.price;
  const change = data?.change;
  const changePercent = data?.changePercent;

  const flashClass =
    flash === 'up'
      ? 'animate-flash-green'
      : flash === 'down'
      ? 'animate-flash-red'
      : '';

  return (
    <div className={`card-padded relative overflow-hidden ${flashClass}`}>
      {/* Label pair + status */}
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-gold">XAUUSD</span>
          <span className="text-[10px] uppercase tracking-widest text-gray-500">Gold</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span
            className={[
              'w-1.5 h-1.5 rounded-full',
              connected ? 'bg-buy animate-pulse-live' : 'bg-sell',
            ].join(' ')}
          />
          <span className="text-[10px] text-gray-500">
            {connected ? 'LIVE' : 'OFFLINE'}
          </span>
        </div>
      </div>

      {/* Harga besar */}
      <div className="price-mono text-3xl md:text-4xl font-bold text-white leading-none">
        {price !== undefined && price !== null ? formatPrice(price) : '—'}
      </div>

      {/* Perubahan */}
      <div className="mt-2 flex items-center gap-3 text-xs">
        <span className={`price-mono ${changeColor(change)}`}>
          {formatChange(change)}
        </span>
        <span className={`price-mono ${changeColor(changePercent)}`}>
          {formatPercent(changePercent)}
        </span>
      </div>

      {/* Bid / Ask */}
      {(data?.bid || data?.ask) && (
        <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
          <div className="rounded-lg bg-white/5 border border-dark-border px-2 py-1.5">
            <div className="text-gray-500">Bid</div>
            <div className="price-mono text-sell">{formatPrice(data.bid)}</div>
          </div>
          <div className="rounded-lg bg-white/5 border border-dark-border px-2 py-1.5">
            <div className="text-gray-500">Ask</div>
            <div className="price-mono text-buy">{formatPrice(data.ask)}</div>
          </div>
        </div>
      )}
    </div>
  );
}
