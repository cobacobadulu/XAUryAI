// server/src/providers/forexFactory.js
// Mengambil kalender ekonomi menggunakan API Financial Modeling Prep (FMP).
import { requestWithTimeout } from './fallback.js';

const FMP_API_KEY = process.env.FMP_API_KEY || '';
const FMP_URL = 'https://financialmodelingprep.com/api/v3/economic_calendar';

// Daftar 9 Berita Fundamental High Impact untuk XAUUSD
const HIGH_IMPACT_EVENTS = [
  'Nonfarm Payrolls',
  'CPI',
  'PPI',
  'FOMC',
  'PCE',
  'GDP',
  'Unemployment Rate',
  'Retail Sales',
  'ISM'
];

/**
 * Mengambil data kalender ekonomi dari FMP.
 */
export async function fetchForexFactoryNews() {
  if (!FMP_API_KEY) {
    throw new Error('FMP_API_KEY belum diatur di Environment Variables Vercel.');
  }

  // Ambil data untuk hari ini dan 2 hari ke depan (untuk antisipasi akhir pekan)
  const today = new Date();
  const nextWeek = new Date(today);
  nextWeek.setDate(nextWeek.getDate() + 2);

  const fromDate = today.toISOString().split('T')[0];
  const toDate = nextWeek.toISOString().split('T')[0];

  const url = `${FMP_URL}?from=${fromDate}&to=${toDate}&apikey=${FMP_API_KEY}`;

  try {
    const res = await requestWithTimeout(url, {
      headers: { 'User-Agent': 'XAUryAI/1.0' },
    });

    if (!res.ok) throw new Error(`FMP HTTP ${res.status}`);

    const data = await res.json();

    if (!Array.isArray(data)) {
      throw new Error('Format data dari FMP tidak valid.');
    }

    // Filter: Hanya USD, dan judul event mengandung salah satu dari 9 berita di atas
    const events = data
      .filter((event) => {
        if (event.currency !== 'USD') return false;
        
        // Cek apakah judul event cocok dengan daftar kita
        const eventName = (event.event || '').toLowerCase();
        const isTargetEvent = HIGH_IMPACT_EVENTS.some((target) => 
          eventName.includes(target.toLowerCase())
        );
        
        return isTargetEvent && event.date;
      })
      .map((event, index) => {
        // Map dampak dari FMP ke format kita
        let impactLevel = 'low';
        if (event.impact === 'High') impactLevel = 'high';
        else if (event.impact === 'Medium') impactLevel = 'medium';
        
        // Paksa impact menjadi 'high' untuk 9 berita ini karena kita memang menargetkannya
        impactLevel = 'high'; 

        return {
          id: `fmp-${index}-${event.event}`,
          time: new Date(event.date).toISOString(),
          currency: event.currency,
          title: event.event,
          impact: impactLevel,
          actual: event.actual?.toString() || '',
          forecast: event.estimate?.toString() || '', // FMP pakai 'estimate' untuk forecast
          previous: event.previous?.toString() || '',
        };
      });

    // Urutkan berdasarkan waktu
    events.sort((a, b) => new Date(a.time) - new Date(b.time));
    return events;

  } catch (err) {
    throw new Error(`Gagal mengambil kalender dari FMP: ${err.message}`);
  }
}

export { FMP_URL as FOREX_FACTORY_BASE };
