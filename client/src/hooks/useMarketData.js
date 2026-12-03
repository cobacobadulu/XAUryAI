// client/src/hooks/useMarketData.js
// Hook: harga XAUUSD realtime via WebSocket, dengan fallback polling.
import { useEffect, useRef, useState } from 'react';
import { API_BASE, WS_URL, POLL_INTERVAL_MARKET } from '../lib/constants.js';

export function useMarketData() {
  const [data, setData] = useState(null);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState(null);
  const wsRef = useRef(null);
  const pollRef = useRef(null);

  useEffect(() => {
    let cancelled = false;

    // --- Fallback: polling REST ---
    const poll = async () => {
      try {
        const res = await fetch(`${API_BASE}/market/price`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        if (!cancelled && json?.data) setData(json.data);
      } catch (e) {
        if (!cancelled) setError(e.message);
      }
    };

    // --- Utama: WebSocket ---
    const connect = () => {
      try {
        const ws = new WebSocket(WS_URL);
        wsRef.current = ws;

        ws.onopen = () => {
          if (cancelled) return;
          setConnected(true);
          setError(null);
          if (pollRef.current) {
            clearInterval(pollRef.current);
            pollRef.current = null;
          }
        };

        ws.onmessage = (event) => {
          try {
            const msg = JSON.parse(event.data);
            if (msg?.type === 'price' && msg.data) setData(msg.data);
          } catch {
            /* abaikan pesan rusak */
          }
        };

        ws.onerror = () => {
          if (!cancelled) setError('Koneksi WebSocket gagal');
        };

        ws.onclose = () => {
          if (cancelled) return;
          setConnected(false);
          // fallback polling jika WS putus
          if (!pollRef.current) {
            poll();
            pollRef.current = setInterval(poll, POLL_INTERVAL_MARKET);
          }
          // coba reconnect setelah 5 detik
          setTimeout(() => {
            if (!cancelled) connect();
          }, 5000);
        };
      } catch (e) {
        if (!cancelled) setError(e.message);
      }
    };

    connect();

    return () => {
      cancelled = true;
      if (pollRef.current) clearInterval(pollRef.current);
      if (wsRef.current) wsRef.current.close();
    };
  }, []);

  return { data, connected, error };
}
