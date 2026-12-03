// client/src/pages/MarketLive.jsx
// Halaman Market Live: ticker + chart full + kartu harga.
import LiveChart from '../components/market/LiveChart.jsx';
import TickerTape from '../components/market/TickerTape.jsx';
import PriceCard from '../components/market/PriceCard.jsx';

export default function MarketLive() {
  return (
    <div className="space-y-4">
      {/* Ticker berjalan */}
      <TickerTape />

      {/* Grid: chart besar + panel harga */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-4">
        <div className="xl:col-span-3">
          <LiveChart height={640} />
        </div>

        <div className="space-y-4">
          <PriceCard />

          {/* Info tambahan */}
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
    </div>
  );
}
