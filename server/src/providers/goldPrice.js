// server/src/providers/goldPrice.js
// Ambil harga XAUUSD dari endpoint publik (tanpa API key).
// Sumber utama: Stooq (CSV) — cadangan: Yahoo Finance (query1).
import { requestWithTimeout } from './fallback.js';

const STOOQ_URL = 'https://stooq.com/q/l/?s=xauusd&f=sd2t2ohlcv&h&e=csv';
const YAHOO_URL =
  'https://query1.finance.yahoo.com/v8/finance/chart/GC=F?interval=1m&range=1d';

function parseStooqCsv(csv) {
  const lines = csv.trim().split(/\r?\n/);
  if (lines.length < 2) throw new Error('Stooq: CSV kosong');
  const headers = lines[0].split(',');
  const values = lines[1].split(',');
  const row = Object.fromEntries(headers.map((h, i) => [h.trim(), values[i]?.trim()]));
  const price = parseFloat(row.Close);
  const open = parseFloat(row.Open);
  if (!Number.isFinite(price)) throw new Error('Stooq: harga tidak valid');
  const change = Number.isFinite(open) ? price - open : 0;
  return {
    pair: 'XAUUSD',
    price,
    open,
    high: parseFloat(row.High) || price,
    low: parseFloat(row.Low) || price,
    change,
    changePercent: open ? (change / open) * 100 : 0,
    bid: price,
    ask: price,
    source: 'stooq',
    timestamp: Date.now(),
  };
}

async function fetchStooq() {
  const res = await requestWithTimeout(STOOQ_URL, {
    headers: { 'User-Agent': 'XAUryAI/1.0' },
  });
  if (!res.ok) throw new Error(`Stooq HTTP ${res.status}`);
  const csv = await res.text();
  return parseStooqCsv(csv);
}

async function fetchYahoo() {
  const res = await requestWithTimeout(YAHOO_URL, {
    headers: { 'User-Agent': 'Mozilla/5.0 (XAUryAI)' },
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
 * Ambil harga XAUUSD dengan strategi fallback berlapis.
 * @returns {Promise<object>}
 */
export async function fetchGoldPrice() {
  const providers = [fetchStooq, fetchYahoo];
  let lastError = null;
  for (const fn of providers) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError ?? new Error('Semua sumber harga gagal');
}

/**
 * Ambil beberapa quote sederhana (untuk ticker).
 * Catatan: hanya XAUUSD yang real; simbol lain diberi placeholder
 * agar ticker tetap hidup tanpa API key tambahan.
 */
export async function fetchQuotes(symbols = ['XAUUSD']) {
  const gold = await fetchGoldPrice().catch(() => null);
  return symbols.map((s) => {
    if (s === 'XAUUSD' && gold) return { symbol: s, price: gold.price, changePercent: gold.changePercent };
    return { symbol: s, price: null, changePercent: 0 };
  });
}
