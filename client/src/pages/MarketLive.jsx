// client/src/pages/MarketLive.jsx
import LiveChart from '../components/market/LiveChart.jsx';
import TickerTape from '../components/market/TickerTape.jsx';
import PriceCard from '../components/market/PriceCard.jsx';

export default function MarketLive() {
  return (
    <div className="space-y-4 pb-10">
      {/* Ticker berjalan */}
      <TickerTape />

      {/* Chart Full dengan rasio 3:4 (Tinggi disesuaikan dengan layar HP) */}
      <div className="w-full h-[75vh] md:h-[80vh]">
        <LiveChart height="100%" />
      </div>

      {/* Panel harga & info di bawah chart */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <PriceCard />
        
        <div className="card-padded">
          <div className="text-[10px] uppercase tracking-widest text-gray-500 mb-2">
            Tentang XAUUSD
          </div>
          <p className="text-xs text-gray-400 leading-relaxed">
            XAUUSD adalah pasangan harga <span className="text-gold font-semibold">Emas (Gold)</span> terhadap
            Dolar AS. Emas dikenal sebagai aset safe-haven — volatil saat rilis berita
            berdampak tinggi (NFP, CPI, FOMC). Gunakan timeframe H1/H4 untuk swing,
            M5/M15 untuk scalping.
          </p>
        </div>
      </div>
    </div>
  );
}
