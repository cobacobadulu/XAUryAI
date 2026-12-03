// client/src/pages/AiAnalysis.jsx
import { useState, useMemo } from 'react';
import RealtimePriceBar from '../components/analysis/RealtimePriceBar.jsx';
import TimeframeSelector from '../components/analysis/TimeframeSelector.jsx';
import ModeSelector from '../components/analysis/ModeSelector.jsx';
import SignalCard from '../components/analysis/SignalCard.jsx';
import LevelPanel from '../components/analysis/LevelPanel.jsx';
import RiskRewardPanel from '../components/analysis/RiskRewardPanel.jsx';
import { useSignal } from '../hooks/useSignal.js';
import { getMode, DEFAULT_TIMEFRAME, DEFAULT_MODE } from '../lib/constants.js';

export default function AiAnalysis() {
  const [timeframe, setTimeframe] = useState(DEFAULT_TIMEFRAME);
  const [mode, setMode] = useState(DEFAULT_MODE);

  const { signal, loading, error, refresh } = useSignal(timeframe, mode);

  const allowedTfs = useMemo(() => getMode(mode)?.timeframes ?? [], [mode]);

  const handleModeChange = (newMode) => {
    setMode(newMode);
    const allowed = getMode(newMode)?.timeframes ?? [];
    if (allowed.length && !allowed.includes(timeframe)) {
      setTimeframe(getMode(newMode)?.defaultTimeframe ?? allowed[0]);
    }
  };

  return (
    // Tambahan pb-24 agar bagian bawah tidak tertutup menu navbar di HP
    <div className="space-y-4 max-w-4xl mx-auto pb-24 md:pb-4">
      {/* 1️⃣ Harga realtime */}
      <RealtimePriceBar />

      {/* 2️⃣ Timeframe */}
      <TimeframeSelector value={timeframe} onChange={setTimeframe} />

      {/* 3️⃣ Mode */}
      <ModeSelector value={mode} onChange={handleModeChange} />

      {/* Hint TF */}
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

      {/* 4️⃣ Sinyal + 5️⃣ Level + 6️⃣ RR */}
      <div className="flex flex-col gap-4">
        <SignalCard
          signal={signal}
          timeframe={timeframe}
          mode={mode}
          loading={loading}
        />

        <LevelPanel
          levels={signal?.levels ?? []}
          direction={signal?.direction}
        />

        <RiskRewardPanel
          riskReward={signal?.riskReward ?? []}
          direction={signal?.direction}
        />
      </div>
    </div>
  );
}
