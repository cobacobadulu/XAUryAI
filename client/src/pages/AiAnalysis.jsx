// client/src/pages/AiAnalysis.jsx
import { useState } from 'react';
import RealtimePriceBar from '../components/analysis/RealtimePriceBar.jsx';
import SignalCard from '../components/analysis/SignalCard.jsx';
import LevelPanel from '../components/analysis/LevelPanel.jsx';
import RiskRewardPanel from '../components/analysis/RiskRewardPanel.jsx';
import { useSignal } from '../hooks/useSignal.js';

export default function AiAnalysis() {
  // Mengunci Timeframe dan Mode
  const [timeframe] = useState('M5');
  const [mode] = useState('scalping');

  const { signal, loading, error, refresh } = useSignal(timeframe, mode);

  return (
    // Tambahan pb-24 agar bagian bawah tidak tertutup menu navbar di HP
    <div className="space-y-4 max-w-4xl mx-auto pb-24 md:pb-4">
      {/* 1️⃣ Harga realtime */}
      <RealtimePriceBar />

      {/* 2️⃣ & 3️⃣ Timeframe & Mode Selector DIHAPUS */}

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
