// server/src/providers/candlesProvider.js
import { requestWithTimeout } from './fallback.js';

// Mengambil data OHLC asli dari Yahoo Finance
export async function fetchRealCandles(timeframe) {
  // Map timeframe kita ke interval Yahoo Finance
  const intervalMap = {
    'M5': '5m',
    'M15': '15m',
    'M30': '30m',
    'H1': '1h',
    'H4': '1h', // Yahoo tidak punya 4h, kita pakai 1h (bisa di-resample nanti)
    '1D': '1d'
  };
  
  const interval = intervalMap[timeframe] || '15m';
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/GC=F?interval=${interval}&range=5d`;

  try {
    const res = await requestWithTimeout(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    });

    if (!res.ok) throw new Error(`Yahoo HTTP ${res.status}`);

    const json = await res.json();
    const result = json?.chart?.result?.[0];
    const timestamps = result?.timestamp || [];
    const quote = result?.indicators?.quote?.[0] || {};

    if (timestamps.length === 0) throw new Error('Data candle kosong dari Yahoo');

    const candles = [];
    for (let i = 0; i < timestamps.length; i++) {
      // Pastikan data tidak null
      if (quote.open[i] !== null && quote.close[i] !== null) {
        candles.push({
          open: quote.open[i],
          high: quote.high[i],
          low: quote.low[i],
          close: quote.close[i],
        });
      }
    }

    return candles;
  } catch (error) {
    console.error('[candlesProvider] Gagal ambil data:', error.message);
    return []; // Kembalikan array kosong jika gagal
  }
}
