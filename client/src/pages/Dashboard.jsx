// client/src/pages/Dashboard.jsx
import RealtimePriceBar from '../components/analysis/RealtimePriceBar.jsx';
import NewsAlert from '../components/news/NewsAlert.jsx';

export default function Dashboard() {
  return (
    <div className="space-y-4">
      {/* Hanya menampilkan Harga realtime */}
      <RealtimePriceBar />

      {/* News terdekat */}
      <NewsAlert limit={3} />
    </div>
  );
}
