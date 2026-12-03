// server/src/index.js
// Entry point: Express + WebSocket + scheduler.
import http from 'node:http';
import express from 'express';
import cors from 'cors';

import marketRoutes from './routes/market.routes.js';
import signalRoutes from './routes/signal.routes.js';
import newsRoutes from './routes/news.routes.js';

import { attachWebSocket, broadcast, closeWebSocket } from './services/wsServer.js';
import { startScheduler, stopScheduler } from './services/scheduler.js';

const PORT = Number(process.env.PORT) || 3000;
const CLIENT_ORIGIN = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

const app = express();

// Middleware
app.use(
  cors({
    origin: (origin, cb) => {
      // Izinkan tanpa origin (curl/health) & origin yang terdaftar
      if (!origin || CLIENT_ORIGIN.includes(origin)) return cb(null, true);
      return cb(new Error(`Origin tidak diizinkan: ${origin}`));
    },
    credentials: true,
  })
);
app.use(express.json());

// Health check
app.get('/', (_req, res) => {
  res.json({
    name: 'XAUryAI API',
    status: 'ok',
    time: new Date().toISOString(),
  });
});
app.get('/api/health', (_req, res) => {
  res.json({ success: true, data: { status: 'healthy' }, timestamp: Date.now() });
});

// Routes
app.use('/api/market', marketRoutes);
app.use('/api/signal', signalRoutes);
app.use('/api/news', newsRoutes);

// 404
app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Endpoint tidak ditemukan', path: req.path });
});

// Error handler
app.use((err, _req, res, _next) => {
  console.error('[error]', err.message);
  res.status(500).json({ success: false, error: err.message || 'Internal error' });
});

// ==========================================
// KONFIGURASI LINGKUNGAN (LOKAL vs VERCEL)
// ==========================================

// Deteksi apakah sedang berjalan di Vercel
const isVercel = process.env.VERCEL === '1' || process.env.NODE_ENV === 'production';

if (!isVercel) {
  // --- MODE LOKAL ---
  // Hanya jalankan server HTTP, WebSocket, dan Scheduler jika di komputer lokal
  const server = http.createServer(app);
  
  attachWebSocket(server);
  startScheduler({ broadcast });

  server.listen(PORT, () => {
    console.log(`[server] XAUryAI API berjalan di http://localhost:${PORT}`);
    console.log(`[server] CORS origin: ${CLIENT_ORIGIN.join(', ')}`);
  });

  // Graceful shutdown untuk lokal
  function shutdown(signal) {
    console.log(`\n[server] Menerima ${signal}, mematikan...`);
    stopScheduler();
    closeWebSocket();
    server.close(() => {
      console.log('[server] Ditutup dengan bersih.');
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 5000);
  }

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
} else {
  // --- MODE VERCEL (SERVERLESS) ---
  // Jangan jalankan app.listen(). Biarkan Vercel yang menangani.
  // Scheduler & WebSocket tidak dijalankan karena akan dimatikan otomatis oleh Vercel.
  console.log('[server] Running on Vercel as Serverless Function.');
}

// WAJIB: Export instance app untuk Vercel
export default app;
