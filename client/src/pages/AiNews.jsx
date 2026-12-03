// client/src/pages/AiNews.jsx
// Halaman AI News: Menampilkan Sinyal Pre-News (Market Intelligence) & Kalender.
import { useEffect, useState } from 'react';
import EconomicCalendar from '../components/news/EconomicCalendar.jsx';
import NewsAlert from '../components/news/NewsAlert.jsx';

// URL API backend (sesuaikan dengan environment variable Anda jika ada)
const API_URL = import.meta.env.VITE_BACKEND_URL || '';

export default function AiNews() {
  const [preNews, setPreNews] = useState(null);
  const [loading, setLoading] = useState(true);

  // Ambil data sinyal Pre-News dari backend
  useEffect(() => {
    const fetchPreNews = async () => {
      try {
        const res = await fetch(`${API_URL}/api/news`);
        const json = await res.json();
        if (json.success && json.data?.preNewsSignal) {
          setPreNews(json.data.preNewsSignal);
        }
      } catch (err) {
        console.error('Gagal mengambil sinyal pre-news:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPreNews();
    // Polling setiap 1 menit untuk update hitungan mundur
    const interval = setInterval(fetchPreNews, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-4 pb-10">
      {/* --- KARTU MARKET INTELLIGENCE (PRE-NEWS SIGNAL) --- */}
      <div className="card-padded border border-dark-border bg-dark-card/50">
        <div className="text-[10px] uppercase tracking-widest text-gray-500 mb-1">
          Market Intelligence
        </div>
        <div className="text-xs text-gray-400 mb-4">
          {preNews?.eventName ? `Pre-News Analysis: ${preNews.eventName}` : 'Current Signal'}
        </div>

        {loading ? (
          <div className="text-center text-sm text-gray-500 py-6 animate-pulse">
            Menganalisis data fundamental...
          </div>
        ) : preNews ? (
          <div className="text-center">
            {/* Status Sinyal */}
            <div
              className={`text-4xl font-extrabold tracking-tight mb-2 ${
                preNews.signal === 'BUY'
                  ? 'text-buy'
                  : preNews.signal === 'SELL'
                  ? 'text-sell'
                  : 'text-gold'
              }`}
            >
              {preNews.signal === 'WAIT' ? 'WAIT XAUUSD' : `${preNews.signal} XAUUSD`}
            </div>

            {/* Confidence & Info */}
            <div className="text-xs text-gray-400 mb-6">
              {preNews.signal !== 'WAIT' && `Confidence: ${preNews.confidence}% | `}
              {preNews.timeUntilRelease 
                ? `Rilis dalam ${preNews.timeUntilRelease} menit` 
                : 'Tidak ada berita dalam 20 menit ke depan'}
            </div>

            {/* Reasoning (Alasan) */}
            {preNews.reasoning && preNews.reasoning.length > 0 && (
              <div className="text-left bg-white/5 p-4 rounded-xl border border-dark-border">
                <div className="text-[11px] font-semibold text-gray-300 mb-2">
                  AI Reasoning:
                </div>
                <ul className="list-disc list-inside text-[11px] text-gray-400 space-y-1">
                  {preNews.reasoning.map((reason, idx) => (
                    <li key={idx}>{reason}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center text-sm text-gray-500 py-6">
            Gagal memuat data Market Intelligence.
          </div>
        )}
      </div>

      {/* --- BERITA TERBARU (LATEST HEADLINES) --- */}
      <div className="card-padded">
        <div className="text-sm font-bold text-white mb-3">Latest Headlines</div>
        <NewsAlert limit={3} />
      </div>

      {/* --- KALENDER LENGKAP --- */}
      <EconomicCalendar />

      {/* Catatan */}
      <div className="card-padded text-[11px] text-gray-500 leading-relaxed">
        <span className="text-gold font-semibold">Tips:</span> AI News menganalisis data fundamental (Forecast vs Previous) dari berita High Impact. Sinyal BUY/SELL muncul minimal 20 menit sebelum berita rilis.
      </div>
    </div>
  );
}
