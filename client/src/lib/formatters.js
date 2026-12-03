// client/src/lib/formatters.js
// Utilitas format angka, harga, persen, waktu, dan arah sinyal.

/** Format harga XAUUSD (default 2 desimal). */
export function formatPrice(value, decimals = 2) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—';
  return Number(value).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/** Format persen dengan tanda + / -. */
export function formatPercent(value, decimals = 2) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—';
  const n = Number(value);
  const sign = n > 0 ? '+' : '';
  return `${sign}${n.toFixed(decimals)}%`;
}

/** Format perubahan absolut dengan tanda. */
export function formatChange(value, decimals = 2) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—';
  const n = Number(value);
  const sign = n > 0 ? '+' : '';
  return `${sign}${n.toFixed(decimals)}`;
}

/** Warna Tailwind berdasarkan nilai (+/-). */
export function changeColor(value) {
  const n = Number(value);
  if (n > 0) return 'text-buy';
  if (n < 0) return 'text-sell';
  return 'text-neutral';
}

/** Format jarak harga (mis. 12.34). */
export function formatDistance(value, decimals = 2) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—';
  return Number(value).toFixed(decimals);
}

/** Format waktu jam:menit:detik lokal. */
export function formatTime(date) {
  const d = date ? new Date(date) : new Date();
  return d.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

/** Format tanggal + jam ringkas (mis. 03 Des 14:30). */
export function formatDateTime(date) {
  const d = date ? new Date(date) : new Date();
  return d.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

/** Sisa waktu relatif (mis. "in 2h 15m", "5m ago"). */
export function formatRelative(date) {
  const target = new Date(date).getTime();
  const now = Date.now();
  const diff = target - now;
  const abs = Math.abs(diff);
  const mins = Math.floor(abs / 60000);
  const hours = Math.floor(mins / 60);
  const days = Math.floor(hours / 24);

  let text;
  if (days > 0) text = `${days}d ${hours % 24}h`;
  else if (hours > 0) text = `${hours}h ${mins % 60}m`;
  else text = `${mins}m`;

  return diff >= 0 ? `in ${text}` : `${text} ago`;
}

/** Label arah sinyal dengan emoji. */
export function signalLabel(direction) {
  if (direction === 'BUY') return '▲ BUY';
  if (direction === 'SELL') return '▼ SELL';
  return '— NEUTRAL';
}

/** Kelas warna berdasarkan arah sinyal. */
export function signalColor(direction) {
  if (direction === 'BUY') return 'text-buy';
  if (direction === 'SELL') return 'text-sell';
  return 'text-neutral';
}
