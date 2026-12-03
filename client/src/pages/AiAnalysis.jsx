// client/src/pages/AiAnalysis.jsx
import { useState } from 'react';
import RealtimePriceBar from '../components/analysis/RealtimePriceBar.jsx';
import TimeframeSelector from '../components/analysis/TimeframeSelector.jsx'; // <-- Import Kembali
import SignalCard from '../components/analysis/SignalCard.jsx';
import LevelPanel from '../components/analysis/LevelPanel.jsx';
import RiskRewardPanel from '../components/analysis/RiskRewardPanel.jsx';
import { useSignal } from '../hooks/useSignal.js';

export default function AiAnalysis() {
  // Timeframe bisa diubah (default M5)
  const [timeframe, setTimeframe] = useState('M5'); 
  // Mode dikunci ke scalping
  const [mode] = useState('scalping');

  const { signal, loading, error, refresh } = useSignal(timeframe, mode);

  return (
    <div className="space-y-4 max-w-4xl mx-auto pb-24 md:pb-4">
      {/* 1️⃣ Harga realtime */}
      <RealtimePriceBar />

      {/* 2️⃣ Timeframe (Hanya M1 & M5 yang muncul) */}
      <TimeframeSelector value={timeframe} onChange={setTimeframe} />

      {/* 3️⃣ Mode Trading (Tetap dikunci, tidak ada tombol) */}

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
