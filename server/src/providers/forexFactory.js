// server/src/providers/forexFactory.js
// Mengambil kalender ekonomi menggunakan API Financial Modeling Prep (FMP).
import { requestWithTimeout } from './fallback.js';

// Kita tetap menggunakan nama file ini agar tidak perlu mengubah import di file lain.
// API Key diambil dari Environment Variable Vercel.
const FMP_API_KEY = process.env.FMP_API_KEY || '';
const FMP_URL = 'https://financialmodelingprep.com/api/v3/economic_calendar';

/**
 * Ambil data kalender ekonomi dari FMP.
 * Kita hanya mengambil data untuk hari ini dan besok.
 */
export async function fetchForexFactoryNews() {
  if (!FMP_API_KEY) {
    throw new Error('FMP_API_KEY belum diatur di Environment Variables Vercel.');
  }

  // Ambil tanggal hari ini dan besok (format YYYY-MM-DD)
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const fromDate = today.toISOString().split('T')[0];
  const toDate = tomorrow.toISOString().split('T')[0];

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

    // Filter dan map data agar sesuai dengan format frontend kita
    const events = data
      .filter((event) => {
        // Kita hanya peduli pada berita dengan mata uang USD dan dampak High/Medium
        const isUSD = event.currency === 'USD';
        const isHighImpact = event.impact === 'High' || event.impact === 'Medium';
        // Pastikan event memiliki waktu yang valid
        return isUSD && isHighImpact && event.date;
      })
      .map((event, index) => {
        // Tentukan tingkat dampak
        let impactLevel = 'low';
        if (event.impact === 'High') impactLevel = 'high';
        else if (event.impact === 'Medium') impactLevel = 'medium';

        return {
          id: `fmp-${index}-${event.event}`,
          time: new Date(event.date).toISOString(),
          currency: event.currency,
          title: event.event,
          impact: impactLevel,
          actual: event.actual?.toString() || '',
          forecast: event.estimate?.toString() || '', // FMP menggunakan 'estimate' untuk forecast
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
