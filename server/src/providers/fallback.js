// server/src/providers/fallback.js
// Helper request dengan timeout + utilitas fallback multi-source.

const DEFAULT_TIMEOUT_MS = Number(process.env.REQUEST_TIMEOUT_MS) || 10000;

/**
 * fetch() dengan timeout via AbortController.
 * @param {string} url
 * @param {RequestInit & { timeoutMs?: number }} [options]
 * @returns {Promise<Response>}
 */
export async function requestWithTimeout(url, options = {}) {
  const { timeoutMs = DEFAULT_TIMEOUT_MS, ...init } = options;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, { ...init, signal: controller.signal });
    return res;
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw new Error(`Request timeout setelah ${timeoutMs}ms: ${url}`);
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Coba serangkaian fungsi async berurutan; kembalikan hasil pertama yang sukses.
 * @template T
 * @param {Array<() => Promise<T>>} tasks
 * @param {{ onError?: (err: Error, index: number) => void }} [opts]
 * @returns {Promise<T>}
 */
export async function firstSuccess(tasks, opts = {}) {
  let lastError = null;
  for (let i = 0; i < tasks.length; i++) {
    try {
      return await tasks[i]();
    } catch (err) {
      lastError = err;
      opts.onError?.(err, i);
    }
  }
  throw lastError ?? new Error('Semua task fallback gagal');
}

/**
 * Delay sederhana.
 * @param {number} ms
 */
export function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Ambil JSON dengan timeout + error yang jelas.
 * @param {string} url
 * @param {RequestInit & { timeoutMs?: number }} [options]
 */
export async function fetchJson(url, options = {}) {
  const res = await requestWithTimeout(url, options);
  if (!res.ok) throw new Error(`HTTP ${res.status} untuk ${url}`);
  return res.json();
}

/**
 * Ambil teks dengan timeout + error yang jelas.
 * @param {string} url
 * @param {RequestInit & { timeoutMs?: number }} [options]
 */
export async function fetchText(url, options = {}) {
  const res = await requestWithTimeout(url, options);
  if (!res.ok) throw new Error(`HTTP ${res.status} untuk ${url}`);
  return res.text();
}
