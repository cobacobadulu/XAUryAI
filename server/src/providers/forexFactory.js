// server/src/providers/forexFactory.js
import { requestWithTimeout } from './fallback.js';

const FMP_API_KEY = process.env.FMP_API_KEY || '';
const FMP_URL = 'https://financialmodelingprep.com/api/v3/economic_calendar';

const HIGH_IMPACT_EVENTS = [
  'Nonfarm Payrolls', 'CPI', 'PPI', 'FOMC', 'PCE', 
  'GDP', 'Unemployment Rate', 'Retail Sales', 'ISM'
];

export async function fetchForexFactoryNews() {
  if (!FMP_API_KEY) {
    throw new Error('FMP_API_KEY belum diatur di Environment Variables Vercel.');
  }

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

    // Jika FMP membalas dengan HTML (bukan JSON), langsung lempar error
    const contentType = res.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      throw new Error('FMP membalas dengan format non-JSON (kemungkinan API Key salah/limit).');
    }

    if (!res.ok) throw new Error(`FMP HTTP ${res.status}`);

    const data = await res.json();

    // Pastikan data adalah array
    if (!Array.isArray(data)) {
      throw new Error('Format data dari FMP bukan Array.');
    }

    const events = data
      .filter((event) => {
        if (!event || event.currency !== 'USD' || !event.date) return false;
        const eventName = (event.event || '').toLowerCase();
        return HIGH_IMPACT_EVENTS.some((target) => 
          eventName.includes(target.toLowerCase())
        );
      })
      .map((event, index) => {
        // Validasi apakah waktu bisa di-parse
        let eventTime;
        try {
          eventTime = new Date(event.date).toISOString();
        } catch (e) {
          eventTime = new Date().toISOString(); // Fallback
        }

        return {
          id: `fmp-${index}-${Math.random().toString(36).substr(2, 9)}`,
          time: eventTime,
          currency: event.currency,
          title: event.event || 'Unknown Event',
          impact: 'high', // Paksa high karena sudah difilter
          actual: event.actual?.toString() || '',
          forecast: event.estimate?.toString() || '',
          previous: event.previous?.toString() || '',
        };
      });

    events.sort((a, b) => new Date(a.time) - new Date(b.time));
    return events;

  } catch (err) {
    // Lempar error dengan pesan yang jelas agar mudah di-debug
    throw new Error(`Gagal FMP: ${err.message}`);
  }
}

export { FMP_URL as FOREX_FACTORY_BASE };
