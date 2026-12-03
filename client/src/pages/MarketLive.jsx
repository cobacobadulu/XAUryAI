// client/src/pages/MarketLive.jsx
import LiveChart from '../components/market/LiveChart.jsx';
import TickerTape from '../components/market/TickerTape.jsx';

export default function MarketLive() {
  return (
    <div className="space-y-4 pb-10">
      {/* Ticker berjalan */}
      <TickerTape />

      {/* Chart Full dengan rasio 3:4 (Tinggi disesuaikan dengan layar HP) */}
      <div className="w-full h-[75vh] md:h-[80vh]">
        <LiveChart height="100%" />
      </div>
      
      {/* Panel harga & info di bawah chart sudah dihapus sesuai permintaan */}
    </div>
  );
}
