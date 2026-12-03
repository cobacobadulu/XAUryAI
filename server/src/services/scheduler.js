// server/src/services/scheduler.js
// Scheduler: perbarui cache harga & news secara berkala + sweep cache.
import cron from 'node-cron';
import { fetchGoldPrice } from '../providers/goldPrice.js';
import { fetchForexFactoryNews } from '../providers/forexFactory.js';
import { setCache, sweepCache, getCache } from './cache.js';

const PRICE_POLL_MS = Number(process.env.PRICE_POLL_MS) || 5000;
const NEWS_POLL_MINUTES = Number(process.env.NEWS_POLL_MINUTES) || 15;

const PRICE_TTL = Number(process.env.CACHE_TTL_PRICE_MS) || 3000;
const NEWS_TTL = Number(process.env.CACHE_TTL_NEWS_MS) || 600000;

let priceTimer = null;
let newsTask = null;
let sweepTimer = null;
let broadcastFn = null;

async function refreshPrice() {
  try {
    const price = await fetchGoldPrice();
    setCache('gold:price', price, PRICE_TTL);
    if (typeof broadcastFn === 'function') {
      broadcastFn({ type: 'price', data: price });
    }
  } catch (err) {
    console.error('[scheduler] harga gagal:', err.message);
  }
}

async function refreshNews() {
  try {
    const events = await fetchForexFactoryNews();
    setCache('news:calendar', events, NEWS_TTL);
    if (typeof broadcastFn === 'function') {
      broadcastFn({ type: 'news', data: events });
    }
    console.log(`[scheduler] news diperbarui: ${events.length} event`);
  } catch (err) {
    console.error('[scheduler] news gagal:', err.message);
  }
}

/**
 * Mulai semua penjadwal.
 * @param {{ broadcast?: (msg:object)=>void }} [opts]
 */
export function startScheduler(opts = {}) {
  broadcastFn = opts.broadcast || null;

  // Harga: interval pendek
  if (priceTimer) clearInterval(priceTimer);
  refreshPrice();
  priceTimer = setInterval(refreshPrice, PRICE_POLL_MS);

  // News: cron tiap N menit
  if (newsTask) newsTask.stop();
  const everyMin = Math.max(1, NEWS_POLL_MINUTES);
  newsTask = cron.schedule(`*/${everyMin} * * * *`, refreshNews);
  if (!getCache('news:calendar')) refreshNews();

  // Sweep cache tiap 5 menit
  if (sweepTimer) clearInterval(sweepTimer);
  sweepTimer = setInterval(sweepCache, 5 * 60 * 1000);

  console.log(
    `[scheduler] aktif — harga tiap ${PRICE_POLL_MS}ms, news tiap ${everyMin}m`
  );
}

/**
 * Hentikan semua penjadwal.
 */
export function stopScheduler() {
  if (priceTimer) clearInterval(priceTimer);
  if (newsTask) newsTask.stop();
  if (sweepTimer) clearInterval(sweepTimer);
  priceTimer = newsTask = sweepTimer = null;
}

export { refreshPrice, refreshNews };
