// server/src/providers/forexFactory.js
import { requestWithTimeout } from './fallback.js';

const FMP_API_KEY = process.env.FMP_API_KEY || '';
const FMP_URL = 'https://financialmodelingprep.com/api/v3/economic_calendar';

export async function fetchForexFactoryNews() {
  if (!FMP_API_KEY) {
    throw new Error('FMP_API_KEY belum diatur.');
  }

  // Ambil data 3 hari ke depan
  const today = new Date();
  const toDate = new Date();
  toDate.setDate(today.getDate() + 3);
  
  const fromStr = today.toISOString().split('T')[0];
  const toStr = toDate.toISOString().split('T')[0];

  const url = `${FMP_URL}?from=${fromStr}&to=${toStr}&apikey=${FMP_API_KEY}`;

  try {
    const res = await requestWithTimeout(url, { headers: { 'User-Agent': 'XAUryAI/1.0' } });
    
    // Baca teks respons mentah
    const text = await res.text();

    // Coba ubah ke JSON
    let data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      // Jika gagal di-parse, berarti FMP mengirim HTML (kemungkinan API Key salah)
      throw new Error(`Respons FMP bukan JSON. Isi: ${text.substring(0, 100)}`);
    }

    if (!Array.isArray(data)) {
      throw new Error(`Data FMP bukan Array. Tipe: ${typeof data}`);
    }

    // Jika berhasil sampai sini, berarti API Key valid.
    // Kita kembalikan data mentahnya dulu untuk melihat strukturnya.
    return data;

  } catch (err) {
    throw new Error(`Gagal FMP: ${err.message}`);
  }
}

export { FMP_URL as FOREX_FACTORY_BASE };
