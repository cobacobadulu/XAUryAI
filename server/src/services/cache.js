// server/src/services/cache.js
// Cache in-memory sederhana dengan TTL (hemat rate limit sumber gratis).
// Untuk multi-instance, ganti dengan Redis — tapi versi gratis cukup ini.

const store = new Map(); // key -> { value, expiresAt }

/**
 * Ambil nilai dari cache bila belum kedaluwarsa.
 * @param {string} key
 * @returns {*} nilai atau null
 */
export function getCache(key) {
  const entry = store.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    store.delete(key);
    return null;
  }
  return entry.value;
}

/**
 * Simpan nilai ke cache dengan TTL (ms).
 * @param {string} key
 * @param {*} value
 * @param {number} ttlMs
 */
export function setCache(key, value, ttlMs = 5000) {
  store.set(key, { value, expiresAt: Date.now() + ttlMs });
}

/**
 * Hapus satu key.
 * @param {string} key
 */
export function delCache(key) {
  store.delete(key);
}

/**
 * Bersihkan semua entri kedaluwarsa (dipanggil berkala).
 */
export function sweepCache() {
  const now = Date.now();
  for (const [key, entry] of store.entries()) {
    if (now > entry.expiresAt) store.delete(key);
  }
}

/**
 * Statistik ringkas (opsional untuk debugging).
 */
export function cacheStats() {
  return { size: store.size };
}
