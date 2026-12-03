// client/src/components/layout/Header.jsx
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { NAV_ITEMS } from '../../lib/constants.js';
import { formatTime } from '../../lib/formatters.js';
import { useMarketData } from '../../hooks/useMarketData.js';
import ThemeToggle from './ThemeToggle.jsx';

export default function Header() {
  const location = useLocation();
  const { connected } = useMarketData();
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const current = NAV_ITEMS.find((n) => n.path === location.pathname);
  const title = current?.label ?? 'Dashboard';

  return (
    <header className="h-16 shrink-0 px-4 md:px-6 flex items-center justify-between border-b border-dark-border bg-dark-card/40 backdrop-blur-md">
      {/* Kiri: judul halaman */}
      <div className="min-w-0">
        <h1 className="text-base md:text-lg font-bold text-white truncate">
          {title}
        </h1>
        <p className="text-[11px] text-gray-500 truncate">
          XAUryAI · Gold Trading Dashboard
        </p>
      </div>

      {/* Kanan: jam + status + theme toggle */}
      <div className="flex items-center gap-3 md:gap-4">
        {/* Status koneksi */}
        <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-lg border border-dark-border bg-white/5">
          <span
            className={[
              'w-1.5 h-1.5 rounded-full',
              connected ? 'bg-buy animate-pulse-live' : 'bg-sell',
            ].join(' ')}
          />
          <span className="text-[11px] text-gray-400">
            {connected ? 'Live' : 'Offline'}
          </span>
        </div>

        {/* Jam */}
        <div className="price-mono text-sm text-gray-300 tabular-nums">
          {formatTime(now)}
        </div>

        {/* Toggle tema */}
        <ThemeToggle />
      </div>
    </header>
  );
}
