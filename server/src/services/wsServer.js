// server/src/services/wsServer.js
// WebSocket server: push harga & news realtime ke client.
import { WebSocketServer } from 'ws';
import { getCache } from './cache.js';

let wss = null;

/**
 * Pasang WebSocket server di atas HTTP server Express.
 * @param {import('http').Server} httpServer
 * @returns {WebSocketServer}
 */
export function attachWebSocket(httpServer) {
  wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (socket) => {
    // Kirim snapshot terakhir agar client langsung terisi
    const price = getCache('gold:price');
    if (price) {
      socket.send(JSON.stringify({ type: 'price', data: price }));
    }
    const news = getCache('news:calendar');
    if (news) {
      socket.send(JSON.stringify({ type: 'news', data: news }));
    }

    socket.on('error', () => {
      /* biarkan, akan ditutup otomatis */
    });

    socket.isAlive = true;
    socket.on('pong', () => {
      socket.isAlive = true;
    });
  });

  // Heartbeat: putuskan koneksi mati
  const heartbeat = setInterval(() => {
    if (!wss) return;
    for (const socket of wss.clients) {
      if (socket.isAlive === false) {
        socket.terminate();
        continue;
      }
      socket.isAlive = false;
      try {
        socket.ping();
      } catch {
        /* ignore */
      }
    }
  }, 30000);

  wss.on('close', () => clearInterval(heartbeat));

  console.log('[ws] WebSocket server aktif di path /ws');
  return wss;
}

/**
 * Broadcast pesan ke semua client yang terhubung.
 * @param {object} message
 */
export function broadcast(message) {
  if (!wss) return;
  const payload = JSON.stringify(message);
  for (const socket of wss.clients) {
    if (socket.readyState === 1 /* OPEN */) {
      try {
        socket.send(payload);
      } catch {
        /* ignore */
      }
    }
  }
}

/**
 * Tutup semua koneksi.
 */
export function closeWebSocket() {
  if (!wss) return;
  for (const socket of wss.clients) {
    try {
      socket.close();
    } catch {
      /* ignore */
    }
  }
  wss.close();
  wss = null;
}
