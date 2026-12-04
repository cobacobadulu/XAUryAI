// server/src/providers/forexFactory.js
import { requestWithTimeout } from './fallback.js';

const FF_URL = 'https://www.forexfactory.com/calendar?day=today';
const BASE = 'https://www.forexfactory.com';

// ... (fungsi stripTags, mapImpact, parseForexFactory tetap sama seperti sebelumnya)
// Agar tidak terlalu panjang, saya asumsikan Anda masih memiliki fungsi-fungsi di atas.

// --- DATA SIMULASI NFP RIIL (BERDASARKAN GAMBAR FOREXFACTORY) ---
function getSimulatedNFP() {
  // Anggap waktu sekarang adalah 20 menit sebelum rilis NFP (sesuai skenario)
  const eventTime = new Date(Date.now() + 20 * 60000).toISOString(); 
  
  return [{
    id: 'sim-nfp-real',
    time: eventTime,
    currency: 'USD',
    title: 'Non-Farm Employment Change (Simulasi Riil)',
    impact: 'high',
    actual: '-6',      // Data RIIL dari gambar: -6K
    forecast: '92',    // Data RIIL dari gambar: 92K
    previous: '144',   // Data RIIL dari gambar: 144K
  }];
}

export async function fetchForexFactoryNews() {
  // JIKA MODE SIMULASI AKTIF
  if (process.env.SIMULATE_NFP === 'true') {
    return getSimulatedNFP();
  }

  // ... (kode scraping asli tetap ada di sini)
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
