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

export default function Sidebar() {
  return (
    <aside className="hidden md:flex md:flex-col w-60 shrink-0 h-full border-r border-dark-border bg-dark-card/50 backdrop-blur-md">
      {/* Brand */}
      <div className="flex items-center gap-3 px-5 h-16 border-b border-dark-border">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-gold-light via-gold to-gold-dark flex items-center justify-center shadow-glow-sm">
          <span className="font-extrabold text-black text-lg leading-none">X</span>
        </div>
        <div className="leading-tight">
          <div className="font-bold text-white">{APP_NAME}</div>
          <div className="text-[10px] uppercase tracking-widest text-gold/80">
            Gold AI
          </div>
        </div>
      </div>

      {/* Navigasi */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              [
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
                isActive
                  ? 'bg-gold/15 text-gold border border-gold/30 shadow-glow-sm'
                  : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent',
              ].join(' ')
            }
          >
            <svg
              viewBox="0 0 24 24"
              className="w-5 h-5 fill-current"
              aria-hidden="true"
            >
              {ICONS[item.icon] ?? ICONS.grid}
            </svg>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-dark-border text-[11px] text-gray-500">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-buy animate-pulse-live" />
          <span>Free &amp; No API Key</span>
        </div>
        <div className="mt-1">© {new Date().getFullYear()} XAUryAI</div>
      </div>
    </aside>
  );
}
