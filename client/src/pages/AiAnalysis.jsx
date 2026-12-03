// client/src/pages/AiAnalysis.jsx
import { useState } from 'react';
import RealtimePriceBar from '../components/analysis/RealtimePriceBar.jsx';
import SignalCard from '../components/analysis/SignalCard.jsx';
import LevelPanel from '../components/analysis/LevelPanel.jsx';
import RiskRewardPanel from '../components/analysis/RiskRewardPanel.jsx';
import { useSignal } from '../hooks/useSignal.js';

export default function AiAnalysis() {
  // State untuk Timeframe (M1 dan M5)
  const [timeframe, setTimeframe] = useState('M5'); 
  
  // Mode dikunci hanya ke Scalping
  const [mode] = useState('scalping');

  const { signal, loading, error, refresh } = useSignal(timeframe, mode);

  // Daftar TF yang diizinkan (hanya M1 dan M5)
  const allowedTimeframes = ['M1', 'M5'];

  return (
    <div className="space-y-4 max-w-4xl mx-auto pb-24 md:pb-4">
      {/* 1️⃣ Harga realtime */}
      <RealtimePriceBar />

      {/* 2️⃣ Timeframe Selector Custom (Hanya M1 & M5) */}
      <div className="card-padded">
        <div className="flex justify-between items-center mb-3">
          <span className="text-[10px] uppercase tracking-widest text-gray-500">Timeframe</span>
          <span className="text-[10px] text-gray-500">Pilih TF untuk analisa</span>
        </div>
        <div className="flex gap-2">
          {allowedTimeframes.map((tf) => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors ${
                timeframe === tf
                  ? 'bg-gold text-black border border-gold'
                  : 'bg-white/5 text-gray-400 border border-dark-border hover:bg-white/10'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      {/* 3️⃣ Mode Trading Selector Custom (Hanya Scalping) */}
      <div className="card-padded">
        <div className="flex justify-between items-center mb-3">
          <span className="text-[10px] uppercase tracking-widest text-gray-500">Mode Trading</span>
          <span className="text-[10px] text-gray-500">Sesuaikan gaya analisa</span>
        </div>
        <div className="flex gap-2">
          <button
            className="px-4 py-2 rounded-lg text-sm font-semibold bg-gold text-black border border-gold flex flex-col items-start text-left"
          >
            <span>Scalping</span>
            <span className="text-[10px] font-normal opacity-70">M1 · M5</span>
          </button>
        </div>
      </div>

      {/* Teks rekomendasi */}
      <div className="text-[11px] text-gray-500 px-1 -mt-2">
        Mode <span className="text-gold font-semibold">scalping</span> disarankan pada M1 / M5.
      </div>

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
