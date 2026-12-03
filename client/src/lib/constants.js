// client/src/lib/constants.js
import { TIMEFRAMES, DEFAULT_TIMEFRAME } from '../../../shared/timeframes.js';
import { MODES, DEFAULT_MODE, getMode } from '../../../shared/modes.js';
import { PAIR } from '../../../shared/types.js';

export const APP_NAME = 'XAUryAI';
export const APP_TAGLINE = 'Gold Trading Dashboard';

export const SYMBOL = PAIR; // 'XAUUSD'

export { TIMEFRAMES, DEFAULT_TIMEFRAME, MODES, DEFAULT_MODE, getMode };

// Endpoint API: 
// Di lokal akan memakai '/api' (karena ada proxy Vite).
// Di Vercel akan memakai nilai dari VITE_API_URL.
export const API_BASE = import.meta.env.VITE_API_URL || '/api';

// WebSocket: Dikosongkan karena Vercel tidak mendukung WS.
// Sistem akan otomatis beralih menggunakan fallback polling.
export const WS_URL = '';

// Interval polling fallback (ms)
export const POLL_INTERVAL_MARKET = 5000;
export const POLL_INTERVAL_SIGNAL = 15000;
export const POLL_INTERVAL_NEWS = 60000;

// Navigasi sidebar
export const NAV_ITEMS = [
  { path: '/dashboard', label: 'Dashboard',    icon: 'grid' },
  { path: '/market',    label: 'Market Live',  icon: 'chart' },
  { path: '/analysis',  label: 'AI Analysis',  icon: 'cpu' },
  { path: '/news',      label: 'AI News',      icon: 'news' },
];

// Warna impact news
export const IMPACT_COLORS = {
  high:   'text-sell border-sell/40 bg-sell/10',
  medium: 'text-gold border-gold/40 bg-gold/10',
  low:    'text-neutral border-neutral/40 bg-neutral/10',
};
