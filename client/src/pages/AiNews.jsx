// client/src/pages/AiNews.jsx
// Halaman AI News: kalender ekonomi + notifikasi event mendatang.
import EconomicCalendar from '../components/news/EconomicCalendar.jsx';
import NewsAlert from '../components/news/NewsAlert.jsx';

export default function AiNews() {
  return (
    <div className="space-y-4">
      {/* Notifikasi event ≤ 1 jam ke depan */}
      <NewsAlert limit={5} />

      {/* Kalender lengkap + filter impact */}
      <EconomicCalendar />

      {/* Catatan */}
      <div className="card-padded text-[11px] text-gray-500 leading-relaxed">
        <span className="text-gold font-semibold">Tips:</span> Event ber-impact{' '}
        <span className="text-sell font-semibold">High</span> (NFP, CPI, FOMC) sering
        memicu volatilitas besar pada XAUUSD. Hindari entry tepat saat rilis bila
        strategi Anda bukan news-trading. Data diambil dari kalender publik ForexFactory
        secara berkala.
      </div>
    </div>
  );
}
