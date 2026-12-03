// server/src/providers/goldPrice.js
// Ambil harga XAUUSD (Gold Spot) dari Gold-API.com (Gratis, Tanpa API Key)
import { requestWithTimeout } from './fallback.js';

const GOLD_API_URL = 'https://api.gold-api.com/price/XAU';

async function fetchGoldApi() {
  const res = await requestWithTimeout(GOLD_API_URL, {
    headers: { 
      'User-Agent': 'XAUryAI/1.0 (Contact: your-email@example.com)' 
    },
  });
  
  if (!res.ok) throw new Error(`Gold-API HTTP ${res.status}`);
  
  const json = await res.json();
  
  // Format response dari Gold-API:
  // { "name": "Gold", "price": 3752.00, "symbol": "XAU", "updatedAt": "...", ... }
  
  const price = json?.price;
  
  if (!Number.isFinite(price)) throw new Error('Gold-API: harga tidak valid');
  
  // Gold-API tidak menyediakan data open/change secara langsung.
  // Kita set change ke 0 agar frontend tidak error.
  // (Jika ingin change real, kita perlu memanggil API history, tapi itu butuh key)
  
  return {
    pair: 'XAUUSD',
    price,
    open: price, // Fallback
    high: price, // Fallback
    low: price,  // Fallback
    change: 0,
    changePercent: 0,
    bid: price,
    ask: price,
    source: 'gold-api',
    timestamp: Date.now(),
  };
}

/**
 * Ambil harga XAUUSD.
 */
export async function fetchGoldPrice() {
  return await fetchGoldApi();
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
