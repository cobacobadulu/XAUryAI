// client/src/pages/AiAnalysis.jsx
// Halaman AI Analysis — 6 lapisan (atas → bawah):
// 1) Harga realtime  2) Timeframe  3) Mode
// 4) Sinyal BUY/SELL 5) SL/TP1-3   6) Risk/Reward
import { useState, useMemo } from 'react';
import RealtimePriceBar from '../components/analysis/RealtimePriceBar.jsx';
import TimeframeSelector from '../components/analysis/TimeframeSelector.jsx';
import ModeSelector from '../components/analysis/ModeSelector.jsx';
import SignalCard from '../components/analysis/SignalCard.jsx';
import LevelPanel from '../components/analysis/LevelPanel.jsx';
import RiskRewardPanel from '../components/analysis/RiskRewardPanel.jsx';
import LiveChart from '../components/market/LiveChart.jsx';
import { useSignal } from '../hooks/useSignal.js';
import { getMode, DEFAULT_TIMEFRAME, DEFAULT_MODE } from '../lib/constants.js';

export default function AiAnalysis() {
  const [timeframe, setTimeframe] = useState(DEFAULT_TIMEFRAME);
  const [mode, setMode] = useState(DEFAULT_MODE);

  const { signal, loading, error, refresh } = useSignal(timeframe, mode);

  // Timeframe yang tersedia untuk mode aktif
  const allowedTfs = useMemo(() => getMode(mode)?.timeframes ?? [], [mode]);

  // Jika TF saat ini tidak cocok dengan mode → pindah ke TF default mode itu
  const handleModeChange = (newMode) => {
    setMode(newMode);
    const allowed = getMode(newMode)?.timeframes ?? [];
    if (allowed.length && !allowed.includes(timeframe)) {
      setTimeframe(getMode(newMode)?.defaultTimeframe ?? allowed[0]);
    }
  };

  return (
    <div className="space-y-4">
      {/* 1️⃣ Harga realtime */}
      <RealtimePriceBar />

      {/* 2️⃣ Timeframe */}
      <TimeframeSelector value={timeframe} onChange={setTimeframe} />

      {/* 3️⃣ Mode */}
      <ModeSelector value={mode} onChange={handleModeChange} />

      {/* Hint TF yang disarankan untuk mode aktif */}
      {allowedTfs.length > 0 && (
        <div className="text-[11px] text-gray-500 px-1">
          Mode <span className="text-gold font-semibold">{mode}</span> disarankan pada{' '}
          <span className="text-gray-300">{allowedTfs.join(' / ')}</span>.
        </div>
      )}

      {/* Error sinyal */}
      {error && (
        <div className="card-padded text-xs text-sell">
          Gagal memuat sinyal: {error}.{' '}
          <button onClick={refresh} className="underline text-gold">
            Coba lagi
          </button>
        </div>
      )}

      {/* 4️⃣ Sinyal + 5️⃣ Level + 6️⃣ RR + chart pendukung */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Kolom kiri: sinyal & level */}
        <div className="space-y-4">
          {/* 4️⃣ Sinyal */}
          <SignalCard
            signal={signal}
            timeframe={timeframe}
            mode={mode}
            loading={loading}
          />

          {/* 5️⃣ Level SL / TP1 / TP2 / TP3 */}
          <LevelPanel
            levels={signal?.levels ?? []}
            direction={signal?.direction}
          />

          {/* 6️⃣ Risk/Reward 1:1 / 1:2 / 1:3 */}
          <RiskRewardPanel
            riskReward={signal?.riskReward ?? []}
            direction={signal?.direction}
          />
        </div>

        {/* Kolom kanan: chart pendukung */}
        <div className="xl:col-span-2">
          <LiveChart height={720} />
        </div>
      </div>
    </div>
  );
}
