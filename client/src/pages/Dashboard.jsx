// client/src/pages/Dashboard.jsx

import RealtimePriceBar from '../components/analysis/RealtimePriceBar.jsx';
import NewsAlert from '../components/news/NewsAlert.jsx';
import DragonflyBanner from '../components/market/DragonflyBanner.jsx';

export default function Dashboard() {
  return (
    <div className="space-y-4">

      {/* Harga realtime */}
      <RealtimePriceBar />

      {/* Dragonfly Banner Animation */}
      <DragonflyBanner />

      {/* News terdekat */}
      <NewsAlert limit={3} />

    </div>
  );
}
