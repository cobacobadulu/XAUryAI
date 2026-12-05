// client/src/components/market/LiveChart.jsx
import { useEffect, useRef, useState } from 'react';

const CONTAINER_ID = 'tv-xauusd-chart';

export default function LiveChart({ height = '100%' }) {
  const containerRef = useRef(null);
  const wrapperRef = useRef(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  // State untuk memilih Symbol (XAU atau BTC)
  const [symbol, setSymbol] = useState('OANDA:XAUUSD');

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    // Bersihkan isi sebelumnya
    el.innerHTML = '';

    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js';
    script.type = 'text/javascript';
    script.async = true;
    script.innerHTML = JSON.stringify({
      autosize: true,
      symbol: symbol, // Menggunakan symbol dari state
      interval: '15',
      timezone: 'Etc/UTC',
      theme: 'dark',
      style: '1',
      locale: 'id',
      backgroundColor: 'rgba(10, 10, 10, 1)',
      gridColor: 'rgba(31, 31, 35, 0.6)',
      hide_side_toolbar: false,
      allow_symbol_change: false,
      save_image: false,
      studies: [], // Bersih dari EMA/RSI agar bersih
      support_host: 'https://www.tradingview.com',
      enable_publishing: false,
      withdateranges: true,
      details: true,
      hotlist: false,
      calendar: false,
    });

    const widget = document.createElement('div');
    widget.className = 'tradingview-widget-container__widget';
    widget.style.height = '100%';

    el.appendChild(widget);
    el.appendChild(script);

    return () => {
      if (el) el.innerHTML = '';
    };
  }, [symbol]); // Effect berjalan ulang saat symbol berubah

  // Fungsi toggle Fullscreen
  const toggleFullscreen = async () => {
    if (!wrapperRef.current) return;

    if (!document.fullscreenElement) {
      try {
        await wrapperRef.current.requestFullscreen();
        setIsFullscreen(true);
        if (screen.orientation && screen.orientation.lock) {
          await screen.orientation.lock('landscape').catch(() => {});
        }
      } catch (err) {
        console.error("Gagal masuk fullscreen:", err);
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
        setIsFullscreen(false);
        if (screen.orientation && screen.orientation.unlock) {
          screen.orientation.unlock();
        }
      }
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  return (
    <div 
      ref={wrapperRef} 
      className={`card-padded h-full flex flex-col ${isFullscreen ? 'bg-dark-bg w-screen h-screen z-[9999] absolute top-0 left-0 rounded-none border-none p-2' : ''}`}
    >
      <div className="flex items-center justify-between mb-3 shrink-0">
        <div className="flex items-center gap-4">
          <span className="w-1.5 h-1.5 rounded-full bg-buy animate-pulse-live" />
          
          {/* Tombol Ganti Aset */}
          <div className="flex bg-white/5 rounded-lg p-1 border border-dark-border">
            <button
              onClick={() => setSymbol('OANDA:XAUUSD')}
              className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all ${symbol === 'OANDA:XAUUSD' ? 'bg-gold text-black' : 'text-gray-400 hover:text-white'}`}
            >
              XAUUSD
            </button>
            <button
              onClick={() => setSymbol('COINBASE:BTCUSD')}
              className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all ${symbol === 'COINBASE:BTCUSD' ? 'bg-gold text-black' : 'text-gray-400 hover:text-white'}`}
            >
              BTCUSD
            </button>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <span className="text-[10px] text-gray-500 hidden sm:block">Powered by TradingView</span>
          <button 
            onClick={toggleFullscreen} 
            className="btn-ghost !px-2 !py-1 flex items-center gap-1 text-[10px]"
          >
            {isFullscreen ? (
              <>
                <svg viewBox="0 0 24 24" className="w-3 h-3 fill-current"><path d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z"/></svg>
                Keluar
              </>
            ) : (
              <>
                <svg viewBox="0 0 24 24" className="w-3 h-3 fill-current"><path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/></svg>
                Layar Penuh
              </>
            )}
          </button>
        </div>
      </div>

      <div
        id={CONTAINER_ID}
        ref={containerRef}
        className="tradingview-widget-container rounded-xl overflow-hidden flex-1 relative"
        style={{ height: typeof height === 'number' ? `${height}px` : height, minHeight: '400px' }}
      />
    </div>
  );
}
