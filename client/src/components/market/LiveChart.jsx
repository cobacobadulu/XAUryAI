// client/src/components/market/LiveChart.jsx
// Embed TradingView Widget (gratis) untuk XAUUSD.
import { useEffect, useRef } from 'react';

const TV_SYMBOL = 'OANDA:XAUUSD';
const CONTAINER_ID = 'tv-xauusd-chart';

export default function LiveChart({ height = 520 }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    // Bersihkan isi sebelumnya (agar tidak dobel saat re-mount)
    el.innerHTML = '';

    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js';
    script.type = 'text/javascript';
    script.async = true;
    script.innerHTML = JSON.stringify({
      autosize: true,
      symbol: TV_SYMBOL,
      interval: '15',
      timezone: 'Etc/UTC',
      theme: 'dark',
      style: '1',
      locale: 'id',
      backgroundColor: 'rgba(10, 10, 10, 1)',
      gridColor: 'rgba(31, 31, 35, 0.6)',
      hide_side_toolbar: false,
      allow_symbol_change: false,
      save_image: false,
      studies: ['STD;EMA', 'STD;RSI'],
      support_host: 'https://www.tradingview.com',
    });

    const widget = document.createElement('div');
    widget.className = 'tradingview-widget-container__widget';
    widget.style.height = '100%';

    el.appendChild(widget);
    el.appendChild(script);

    return () => {
      if (el) el.innerHTML = '';
    };
  }, []);

  return (
    <div className="card-padded">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-buy animate-pulse-live" />
          <span className="text-xs font-semibold text-gray-300">XAUUSD · Live Chart</span>
        </div>
        <span className="text-[10px] text-gray-500">Powered by TradingView</span>
      </div>

      <div
        id={CONTAINER_ID}
        ref={containerRef}
        className="tradingview-widget-container rounded-xl overflow-hidden"
        style={{ height: `${height}px` }}
      />
    </div>
  );
}
