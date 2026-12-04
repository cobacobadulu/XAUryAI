// server/src/providers/forexFactory.js
import { requestWithTimeout } from './fallback.js';

const FF_URL = 'https://www.forexfactory.com/calendar?day=today';
const BASE = 'https://www.forexfactory.com';

function stripTags(html) {
  if (!html) return '';
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function mapImpact(cls = '') {
  const c = cls.toLowerCase();
  if (c.includes('high') || c.includes('red')) return 'high';
  if (c.includes('medium') || c.includes('ora') || c.includes('yel')) return 'medium';
  return 'low';
}

export function parseForexFactory(html) {
  const events = [];
  const rowRegex = /<tr[^>]*class="[^"]*calendar__row[^"]*"[^>]*>([\s\S]*?)<\/tr>/gi;
  let rowMatch;
  let index = 0;

  while ((rowMatch = rowRegex.exec(html)) !== null) {
    const row = rowMatch[1];
    const dateAttr = row.match(/data-timestamp="(\d+)"/i)?.[1];
    const timeRaw = stripTags(row.match(/calendar__time[^>]*>([\s\S]*?)<\/td>/i)?.[1] ?? '');
    const currency = stripTags(row.match(/calendar__currency[^>]*>([\s\S]*?)<\/td>/i)?.[1] ?? '');
    const title = stripTags(row.match(/calendar__event-title[^>]*>([\s\S]*?)<\/td>/i)?.[1] ?? '');
    const impactCls = row.match(/calendar__impact[\s\S]*?class="([^"]+)"/i)?.[1] ?? '';
    const actual = stripTags(row.match(/calendar__actual[^>]*>([\s\S]*?)<\/td>/i)?.[1] ?? '');
    const forecast = stripTags(row.match(/calendar__forecast[^>]*>([\s\S]*?)<\/td>/i)?.[1] ?? '');
    const previous = stripTags(row.match(/calendar__previous[^>]*>([\s\S]*?)<\/td>/i)?.[1] ?? '');

    if (!title) continue;

    let time = new Date().toISOString();
    if (dateAttr && /^\d+$/.test(dateAttr)) {
      time = new Date(Number(dateAttr) * 1000).toISOString();
    } else if (timeRaw && /^\d{1,2}:\d{2}/.test(timeRaw)) {
      const today = new Date();
      const [h, m] = timeRaw.split(':').map((n) => parseInt(n, 10));
      today.setHours(h || 0, m || 0, 0, 0);
      time = today.toISOString();
    }

    events.push({
      id: `ff-${index++}-${currency}-${title.slice(0, 10)}`,
      time,
      currency: currency || '—',
      title,
      impact: mapImpact(impactCls),
      actual: actual || '',
      forecast: forecast || '',
      previous: previous || '',
    });
  }
  return events;
}

// --- DATA SIMULASI NFP RIIL ---
// (Menggunakan data historis sebagai contoh, agar kita bisa melihat respon AI)
function getSimulatedNFP() {
  // Anggap waktu sekarang adalah 20 menit sebelum rilis
  const eventTime = new Date(Date.now() + 20 * 60000).toISOString(); 
  
  return [{
    id: 'sim-nfp-1',
    time: eventTime,
    currency: 'USD',
    title: 'Nonfarm Payrolls (Simulasi)',
    impact: 'high',
    actual: '250K',    // Angka rilis tinggi (misal di atas perkiraan)
    forecast: '180K',  // Perkiraan
    previous: '150K',  // Sebelumnya
  }];
}

export async function fetchForexFactoryNews() {
  // JIKA MODE SIMULASI AKTIF (Bisa diaktifkan dari URL / API)
  if (process.env.SIMULATE_NFP === 'true') {
    return getSimulatedNFP();
  }

  // --- KODE SCRAPING ASLI (Tetap ada untuk masa depan) ---
  const urls = [`${FF_URL}?week=this`, `${FF_URL}?week=next`];
  let lastError = null;

  for (const url of urls) {
    try {
      const res = await requestWithTimeout(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
        },
      });
      if (!res.ok) throw new Error(`ForexFactory HTTP ${res.status}`);
      const html = await res.text();
      const events = parseForexFactory(html);
      if (events.length) {
        events.sort((a, b) => new Date(a.time) - new Date(b.time));
        return events;
      }
      throw new Error('ForexFactory: tidak ada event terparsing');
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError ?? new Error('Gagal mengambil kalender ForexFactory');
}

export { BASE as FOREX_FACTORY_BASE };
