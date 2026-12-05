// client/src/App.jsx
import { Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/layout/Sidebar.jsx';
import Header from './components/layout/Header.jsx';
import AccessGuard from './components/layout/AccessGuard.jsx'; // Tambahan Import
import Dashboard from './pages/Dashboard.jsx';
import MarketLive from './pages/MarketLive.jsx';
import AiAnalysis from './pages/AiAnalysis.jsx';
import AiNews from './pages/AiNews.jsx';

export default function App() {
  return (
    // Membungkus seluruh aplikasi dengan AccessGuard
    <AccessGuard>
      {/* Mengganti h-screen overflow-hidden menjadi min-h-screen */}
      <div className="flex flex-col md:flex-row min-h-screen w-full bg-dark-bg text-white">
        {/* Sidebar: Sembunyi di desktop, muncul di bawah untuk HP */}
        <Sidebar />

        {/* Area utama */}
        <div className="flex-1 flex flex-col min-w-0 pb-16 md:pb-0">
          <Header />
          {/* Menghapus overflow-y-auto agar scroll mengikuti body halaman */}
          <main className="flex-1 p-3 md:p-6">
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/market" element={<MarketLive />} />
              <Route path="/analysis" element={<AiAnalysis />} />
              <Route path="/news" element={<AiNews />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </main>
        </div>
      </div>
    </AccessGuard>
  );
}
