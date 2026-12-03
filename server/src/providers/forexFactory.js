// server/src/providers/forexFactory.js
// Scraper kalender ekonomi ForexFactory (publik, tanpa API key).
// Sumber: https://www.forexfactory.com/calendar
// Catatan: hormati robots.txt, gunakan cache & interval wajar.
import { requestWithTimeout } from './fallback.js';

const FF_URL = 'https://www.forexfactory.com/calendar';
const BASE = 'https://www.forexfactory.com';

function stripTags(html) {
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
  if (c.includes('high') || c.includes('red') || c.includes('ff-red')) return 'high';
  if (c.includes('medium') || c.includes('ora') || c.includes('yel')) return 'medium';
  return 'low';
}

/**
 * Parse HTML kalender ForexFactory menjadi array NewsEvent.
 * @param {string} html
 * @returns {Array<object>}
 */
export function parseForexFactory(html) {
  const events = [];

  // Setiap baris event punya class "calendar__row"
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

    // Tentukan timestamp event
    let time;
    if (dateAttr && /^\d+$/.test(dateAttr)) {
      time = new Date(Number(dateAttr) * 1000).toISOString();
    } else if (timeRaw && /^\d{1,2}:\d{2}/.test(timeRaw)) {
      const today = new Date();
      const [h, m] = timeRaw.split(':').map((n) => parseInt(n, 10));
      today.setHours(h || 0, m || 0, 0, 0);
      time = today.toISOString();
    } else {
      time = new Date().toISOString();
    }

    events.push({
      id: `ff-${index++}-${currency}-${title.slice(0, 12)}`,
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

/**
 * Ambil & parse kalender. Coba minggu ini, fallback ke minggu depan.
 * @returns {Promise<Array<object>>}
 */
export async function fetchForexFactoryNews() {
  const urls = [
    `${FF_URL}?week=this`,
    `${FF_URL}?week=next`,
  ];

  let lastError = null;
  for (const url of urls) {
    try {
      const res = await requestWithTimeout(url, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (compatible; XAUryAI/1.0; +https://github.com/your-user/XAUryAI)',
          Accept: 'text/html,application/xhtml+xml',
        },
      });
      if (!res.ok) throw new Error(`ForexFactory HTTP ${res.status}`);
      const html = await res.text();
      const events = parseForexFactory(html);
      if (events.length) {
        // Urutkan berdasarkan waktu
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
