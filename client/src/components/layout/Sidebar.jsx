// client/src/components/layout/Sidebar.jsx
import { NavLink } from 'react-router-dom';
import { APP_NAME, NAV_ITEMS } from '../../lib/constants.js';

const ICONS = {
  grid: (
    <path d="M3 3h7v7H3V3zm11 0h7v7h-7V3zM3 14h7v7H3v-7zm11 0h7v7h-7v-7z" />
  ),
  chart: (
    <path d="M3 17l5-5 4 4 8-8v6h-2v-2.59l-6 6-4-4-3 3zM3 5h18v2H3V5z" />
  ),
  cpu: (
    <path d="M9 2v2H7a3 3 0 00-3 3v2H2v2h2v2H2v2h2v2a3 3 0 003 3h2v2h2v-2h2v2h2v-2h2a3 3 0 003-3v-2h2v-2h-2v-2h2V9h-2V7a3 3 0 00-3-3h-2V2h-2v2h-2V2H9zm-1 6h8v8H8V8z" />
  ),
  news: (
    <path d="M4 4h13a2 2 0 012 2v12a2 2 0 01-2 2H4a2 2 0 01-2-2V6a2 2 0 012-2zm2 3v2h9V7H6zm0 4v2h9v-2H6zm0 4v2h6v-2H6zm11-9v12h1a1 1 0 001-1V6a1 1 0 00-1-1h-1z" />
  ),
};

// ... (kode ICONS dan import tetap sama) ...

export default function Sidebar() {
  return (
    <aside className="
      fixed bottom-0 w-full h-16 bg-dark-card/95 backdrop-blur-md border-t border-dark-border z-50 flex flex-row justify-around items-center
      md:static md:w-60 md:h-full md:flex-col md:justify-start md:border-t-0 md:border-r
    ">
      {/* Brand (Sembunyi di HP, muncul di Desktop) */}
      <div className="hidden md:flex items-center gap-3 px-5 h-16 border-b border-dark-border w-full">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-gold-light via-gold to-gold-dark flex items-center justify-center shadow-glow-sm">
          <span className="font-extrabold text-black text-lg leading-none">X</span>
        </div>
        <div className="leading-tight">
          <div className="font-bold text-white">{APP_NAME}</div>
          <div className="text-[10px] uppercase tracking-widest text-gold/80">Gold AI</div>
        </div>
      </div>

      {/* Navigasi */}
      <nav className="flex flex-row md:flex-col w-full md:flex-1 px-2 py-2 md:px-3 md:py-4 space-x-2 md:space-x-0 md:space-y-1 justify-around md:justify-start">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              [
                'flex flex-col md:flex-row items-center justify-center md:justify-start gap-1 md:gap-3 px-2 md:px-3 py-1 md:py-2.5 rounded-xl text-[10px] md:text-sm font-medium transition-all',
                isActive
                  ? 'text-gold md:bg-gold/15 md:border md:border-gold/30 md:shadow-glow-sm'
                  : 'text-gray-400 hover:text-white md:hover:bg-white/5 md:border md:border-transparent',
              ].join(' ')
            }
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5 md:w-5 md:h-5 fill-current">
              {ICONS[item.icon] ?? ICONS.grid}
            </svg>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer (Sembunyi di HP) */}
      <div className="hidden md:block px-5 py-4 border-t border-dark-border text-[11px] text-gray-500 w-full">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-buy animate-pulse-live" />
          <span>Free &amp; No API Key</span>
        </div>
        <div className="mt-1">© {new Date().getFullYear()} XAUryAI</div>
      </div>
    </aside>
  );
}
