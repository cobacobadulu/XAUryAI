// server/src/providers/goldPrice.js
// Ambil harga XAUUSD (Gold Spot) dari Yahoo Finance.
import { requestWithTimeout } from './fallback.js';

// Simbol XAUUSD=X adalah Gold Spot (lebih mirip TradingView)
const YAHOO_URL =
  'https://query1.finance.yahoo.com/v8/finance/chart/XAUUSD=X?interval=1m&range=1d';

async function fetchYahoo() {
  const res = await requestWithTimeout(YAHOO_URL, {
    headers: { 
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36' 
    },
  });
  
  if (!res.ok) throw new Error(`Yahoo HTTP ${res.status}`);
  
  const json = await res.json();
  const result = json?.chart?.result?.[0];
  const meta = result?.meta;
  
  const price = meta?.regularMarketPrice;
  const prevClose = meta?.chartPreviousClose ?? meta?.previousClose;
  
  if (!Number.isFinite(price)) throw new Error('Yahoo: harga tidak valid');
  
  const change = prevClose ? price - prevClose : 0;
  
  return {
    pair: 'XAUUSD',
    price,
    open: prevClose || price,
    high: meta?.regularMarketDayHigh || price,
    low: meta?.regularMarketDayLow || price,
    change,
    changePercent: prevClose ? (change / prevClose) * 100 : 0,
    bid: price,
    ask: price,
    source: 'yahoo',
    timestamp: Date.now(),
  };
}

/**
 * Ambil harga XAUUSD.
 */
export async function fetchGoldPrice() {
  return await fetchYahoo();
}

/**
 * Ambil beberapa quote sederhana (untuk ticker).
 */
export async function fetchQuotes(symbols = ['XAUUSD']) {
  const gold = await fetchGoldPrice().catch(() => null);
  return symbols.map((s) => {
    if (s === 'XAUUSD' && gold) {
      return { symbol: s, price: gold.price, changePercent: gold.changePercent };
    }
    return { symbol: s, price: null, changePercent: 0 };
  });
}
