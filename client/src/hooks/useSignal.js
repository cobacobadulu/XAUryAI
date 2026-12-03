// client/src/hooks/useSignal.js
// Hook: ambil sinyal AI Analysis berdasarkan timeframe + mode.
import { useEffect, useState, useCallback } from 'react';
import { API_BASE, POLL_INTERVAL_SIGNAL } from '../lib/constants.js';

export function useSignal(timeframe, mode) {
  const [signal, setSignal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchSignal = useCallback(async (tf, md, { silent = false } = {}) => {
    if (!tf || !md) return;
    if (!silent) setLoading(true);
    try {
      const res = await fetch(
        `${API_BASE}/signal?timeframe=${encodeURIComponent(tf)}&mode=${encodeURIComponent(md)}`
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setSignal(json?.data ?? null);
      setError(null);
    } catch (e) {
      setError(e.message);
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const run = async (silent) => {
      if (cancelled) return;
      await fetchSignal(timeframe, mode, { silent });
    };

    run(false);

    // polling berkala agar sinyal tetap segar
    const id = setInterval(() => run(true), POLL_INTERVAL_SIGNAL);

    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [timeframe, mode, fetchSignal]);

  const refresh = useCallback(
    () => fetchSignal(timeframe, mode, { silent: false }),
    [fetchSignal, timeframe, mode]
  );

  return { signal, loading, error, refresh };
}
