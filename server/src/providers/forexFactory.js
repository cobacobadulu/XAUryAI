// server/src/providers/forexFactory.js
import { requestWithTimeout } from './fallback.js';

const FMP_API_KEY = process.env.FMP_API_KEY || '';
// URL BARU: Menggunakan endpoint stable, bukan api/v3 lagi
const FMP_URL = 'https://financialmodelingprep.com/stable/economic-calendar';

export async function fetchForexFactoryNews() {
  if (!FMP_API_KEY) {
    throw new Error('FMP_API_KEY belum diatur.');
  }

  const today = new Date();
  const toDate = new Date();
  toDate.setDate(today.getDate() + 3);

  const fromStr = today.toISOString().split('T')[0];
  const toStr = toDate.toISOString().split('T')[0];

  // Gunakan parameter 'from' dan 'to' sesuai dokumentasi baru
  const url = `${FMP_URL}?from=${fromStr}&to=${toStr}&apikey=${FMP_API_KEY}`;

  try {
    const res = await requestWithTimeout(url, { headers: { 'User-Agent': 'XAUryAI/1.0' } });
    
    if (!res.ok) {
      throw new Error(`FMP HTTP ${res.status}`);
    }

    const data = await res.json();

    if (!Array.isArray(data)) {
      throw new Error('Format data dari FMP bukan Array.');
    }

    return data;
  } catch (err) {
    throw new Error(`Gagal FMP: ${err.message}`);
  }
}

export { FMP_URL as FOREX_FACTORY_BASE };
