
// client/src/pages/Dashboard.jsx

import RealtimePriceBar from '../components/analysis/RealtimePriceBar.jsx';
import NewsAlert from '../components/news/NewsAlert.jsx';
import MarketBattleBanner from '../components/market/MarketBattleBanner.jsx';

export default function Dashboard() {
  return (
    <div className="space-y-4">

      {/* Harga realtime */}
      <RealtimePriceBar />

      {/* Spider Battle Animation */}
      <MarketBattleBanner />

      {/* News terdekat */}
      <NewsAlert limit={3} />

    </div>
  );
}
