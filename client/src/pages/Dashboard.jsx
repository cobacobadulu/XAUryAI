// client/src/pages/Dashboard.jsx
// Ringkasan: harga, chart, sinyal terakhir, dan news terdekat.
import { useState } from 'react';
import RealtimePriceBar from '../components/analysis/RealtimePriceBar.jsx';
import SignalCard from '../components/analysis/SignalCard.jsx';
import LevelPanel from '../components/analysis/LevelPanel.jsx';
import LiveChart from '../components/market/LiveChart.jsx';
import NewsAlert from '../components/news/NewsAlert.jsx';
import { useSignal } from '../hooks/useSignal.js';
import { DEFAULT_TIMEFRAME, DEFAULT_MODE } from '../lib/constants.js';

export default function Dashboard() {
  const [timeframe] = useState(DEFAULT_TIMEFRAME);
  const [mode] = useState(DEFAULT_MODE);
  const { signal, loading } = useSignal(timeframe, mode);

  return (
    <div className="space-y-4">
      {/* Harga realtime */}
      <RealtimePriceBar />

      {/* Grid: chart + panel sinyal */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <LiveChart height={460} />
        </div>

        <div className="space-y-4">
          <SignalCard
            signal={signal}
            timeframe={timeframe}
            mode={mode}
            loading={loading}
          />
          <LevelPanel levels={signal?.levels ?? []} direction={signal?.direction} />
        </div>
      </div>

      {/* News terdekat */}
      <NewsAlert limit={3} />
    </div>
  );
}
