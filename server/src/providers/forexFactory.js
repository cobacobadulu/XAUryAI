// server/src/providers/forexFactory.js
// Mengambil jadwal rilis berita ekonomi dari FRED (Federal Reserve).
import { requestWithTimeout } from './fallback.js';

const FRED_API_KEY = process.env.FRED_API_KEY || '';
const FRED_BASE = 'https://api.stlouisfed.org/fred';

// Daftar Series ID FRED untuk indikator ekonomi AS (High Impact untuk Emas)
const HIGH_IMPACT_SERIES = [
  { id: 'CPIAUCSL', name: 'Consumer Price Index (CPI)' },
  { id: 'PPIACO', name: 'Producer Price Index (PPI)' },
  { id: 'PAYEMS', name: 'Nonfarm Payrolls (NFP)' },
  { id: 'PCEPI', name: 'PCE Price Index' },
  { id: 'GDP', name: 'Gross Domestic Product (GDP)' },
  { id: 'UNRATE', name: 'Unemployment Rate' },
  { id: 'RSAFS', name: 'Retail Sales' },
];

export async function fetchForexFactoryNews() {
  if (!FRED_API_KEY) {
    throw new Error('FRED_API_KEY belum diatur di Environment Variables.');
  }

  const events = [];

  // Ambil data dari setiap series secara berurutan
  for (const series of HIGH_IMPACT_SERIES) {
    try {
      // 1. Ambil data historis (untuk mendapatkan nilai terakhir & sebelumnya)
      const obsUrl = `${FRED_BASE}/series/observations?series_id=${series.id}&api_key=${FRED_API_KEY}&file_type=json&sort_order=desc&limit=2`;
      const obsRes = await requestWithTimeout(obsUrl, { headers: { 'User-Agent': 'XAUryAI/1.0' } });
      const obsJson = await obsRes.json();
      
      if (obsJson.observations && obsJson.observations.length > 0) {
        const latest = obsJson.observations[0];
        const prev = obsJson.observations[1] || { value: latest.value };

        // 2. Ambil jadwal rilis (release date)
        const releaseUrl = `${FRED_BASE}/series/release?series_id=${series.id}&api_key=${FRED_API_KEY}&file_type=json`;
        const releaseRes = await requestWithTimeout(releaseUrl, { headers: { 'User-Agent': 'XAUryAI/1.0' } });
        const releaseJson = await releaseRes.json();

        // Ambil tanggal rilis terbaru dari metadata (jika ada)
        let releaseDate = new Date().toISOString();
        if (releaseJson.releases && releaseJson.releases.length > 0) {
           // FRED tidak selalu memberikan tanggal rilis mendatang dengan mudah via API gratis,
           // Jadi kita gunakan tanggal observasi terakhir sebagai acuan.
           releaseDate = new Date(latest.date).toISOString();
        }

        events.push({
          id: series.id,
          time: releaseDate,
          currency: 'USD',
          title: series.name,
          impact: 'high',
          actual: latest.value,     // Nilai rilis terbaru
          forecast: prev.value,     // Kita gunakan nilai sebelumnya sebagai 'Forecast' untuk perbandingan
          previous: prev.value,     // Nilai sebelumnya
        });
      }
    } catch (err) {
      console.error(`Gagal mengambil data FRED untuk ${series.id}:`, err.message);
      // Lanjut ke series berikutnya jika satu gagal
    }
  }

  return events;
}

export { FRED_BASE as FOREX_FACTORY_BASE };
