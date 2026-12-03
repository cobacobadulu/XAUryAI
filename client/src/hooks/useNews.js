// client/src/hooks/useNews.js
// Hook: ambil kalender ekonomi ForexFactory + filter impact.
import { useEffect, useState, useCallback, useMemo } from 'react';
import { API_BASE, POLL_INTERVAL_NEWS } from '../lib/constants.js';

export function useNews() {
  const [events, setEvents] = useState([]);
  const [impactFilter, setImpactFilter] = useState('all'); // 'all' | 'high' | 'medium' | 'low'
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchNews = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/news`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setEvents(Array.isArray(json?.data) ? json.data : []);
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
      await fetchNews({ silent });
    };

    run(false);
    const id = setInterval(() => run(true), POLL_INTERVAL_NEWS);

    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [fetchNews]);

  const filtered = useMemo(() => {
    if (impactFilter === 'all') return events;
    return events.filter((ev) => ev.impact === impactFilter);
  }, [events, impactFilter]);

  const upcoming = useMemo(() => {
    const now = Date.now();
    return filtered
      .filter((ev) => new Date(ev.time).getTime() >= now)
      .sort((a, b) => new Date(a.time) - new Date(b.time));
  }, [filtered]);

  return {
    events,
    filtered,
    upcoming,
    impactFilter,
    setImpactFilter,
    loading,
    error,
    refresh: () => fetchNews(),
  };
}
