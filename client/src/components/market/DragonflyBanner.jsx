// client/src/components/market/DragonflyBanner.jsx
import { useEffect, useRef } from 'react';
import '../../styles/dragonfly.css';

export default function DragonflyBanner() {
  const flightRef = useRef(null);
  const stageRef = useRef(null);

  useEffect(() => {
    const stage = stageRef.current;
    const flight = flightRef.current;

    if (!stage || !flight) return;

    // Cegah inisialisasi ganda
    if (flight.dataset.initialized === 'true') return;
    flight.dataset.initialized = 'true';

    // Cek preferensi kurangi gerakan
    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      flight.style.transform = 'translate(-50%, -50%) rotate(-18deg)';
      return;
    }

    let animationFrame = null;
    let startTime = null;
    let visible = true;
    const duration = 14000;

    // Jalur penerbangan (koordinat X, Y, rotasi, skala)
    const positions = [
      { x: -12, y: 8, r: -18, s: 1 },
      { x: 5, y: -8, r: -13, s: 1.03 },
      { x: 18, y: -17, r: -21, s: 1.05 },
      { x: 8, y: -5, r: -15, s: 1.02 },
      { x: -8, y: 5, r: -19, s: 1 },
      { x: -12, y: 8, r: -18, s: 1 }
    ];

    const ease = (t) => t * t * (3 - 2 * t);
    const lerp = (a, b, t) => a + (b - a) * t;

    const animate = (timestamp) => {
      animationFrame = null;
      if (!visible || !stage.isConnected) return;

      if (startTime === null) startTime = timestamp;

      const progress = ((timestamp - startTime) % duration) / duration;
      const segment = progress * (positions.length - 1);
      const index = Math.min(Math.floor(segment), positions.length - 2);
      const t = ease(segment - index);

      const current = positions[index];
      const next = positions[index + 1];

      const x = lerp(current.x, next.x, t);
      const y = lerp(current.y, next.y, t);
      const rotate = lerp(current.r, next.r, t);
      const scale = lerp(current.s, next.s, t);

      // Gerakan melayang alami
      const floatX = Math.sin(timestamp * 0.0007) * 4;
      const floatY = Math.sin(timestamp * 0.0012) * 5;

      flight.style.transform = 
        `translate(calc(-50% + ${x + floatX}px), calc(-50% + ${y + floatY}px)) rotate(${rotate}deg) scale(${scale})`;

      animationFrame = requestAnimationFrame(animate);
    };

    const startAnimation = () => {
      if (animationFrame !== null || !visible || document.hidden) return;
      animationFrame = requestAnimationFrame(animate);
    };

    const stopAnimation = () => {
      if (animationFrame !== null) {
        cancelAnimationFrame(animationFrame);
        animationFrame = null;
      }
    };

    const handleVisibility = () => {
      if (document.hidden) stopAnimation();
      else startAnimation();
    };

    document.addEventListener('visibilitychange', handleVisibility);

    let observer = null;
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
        if (visible) startAnimation();
        else stopAnimation();
      });
      observer.observe(stage);
    } else {
      startAnimation();
    }

    // Cleanup saat komponen di-unmount
    return () => {
      stopAnimation();
      document.removeEventListener('visibilitychange', handleVisibility);
      if (observer) observer.disconnect();
    };
  }, []);

  return (
    <section className="welcome-row">
      <div className="dragonfly-animation">
        {/* HEADER BRAND */}
        <div className="dragonfly-brand">
          <div className="brand-name">
            <strong>XAUryAI</strong>
            <span className="text-gold">GOLD</span>
          </div>
          <span className="brand-divider">/</span>
          <span className="brand-description">MARKET INTELLIGENCE</span>
        </div>

        {/* VISUAL STAGE */}
        <div className="dragonfly-stage" ref={stageRef}>
          <div className="market-grid"></div>

          {/* CANDLESTICKS */}
          <div className="market-candles">
            <div className="market-candle candle-1"><span></span></div>
            <div className="market-candle candle-2"><span></span></div>
            <div className="market-candle candle-3"><span></span></div>
            <div className="market-candle candle-4"><span></span></div>
            <div className="market-candle candle-5"><span></span></div>
            <div className="market-candle candle-6"><span></span></div>
          </div>

          <div className="dragonfly-trail"></div>

          {/* DRAGONFLY */}
          <div className="dragonfly-flight" ref={flightRef}>
            <div className="dragonfly-3d">
              <div className="dragonfly-wings">
                <div className="dragonfly-wing wing-left wing-upper"><span></span></div>
                <div className="dragonfly-wing wing-right wing-upper"><span></span></div>
                <div className="dragonfly-wing wing-left wing-lower"><span></span></div>
                <div className="dragonfly-wing wing-right wing-lower"><span></span></div>
              </div>
              <div className="dragonfly-head"><span></span><span></span></div>
              <div className="dragonfly-thorax"></div>
              <div className="dragonfly-abdomen">
                <span></span><span></span><span></span><span></span><span></span>
              </div>
              <div className="dragonfly-tail"></div>
            </div>
          </div>

          {/* PARTICLES */}
          <div className="dragonfly-particle particle-one"></div>
          <div className="dragonfly-particle particle-two"></div>
          <div className="dragonfly-particle particle-three"></div>

          {/* HERO TEXT */}
          <div className="dragonfly-hero-text">
            <h1>
              Trade with
              <span className="text-gold">intelligence.</span>
            </h1>
          </div>
        </div>

        {/* FOOTER */}
        <div className="dragonfly-footer">
          <div className="footer-left">
            <strong className="text-gold">XAUUSD</strong>
            <span>GOLD MARKET INTELLIGENCE</span>
          </div>
          <div className="footer-right">
            <strong>SYSTEM ACTIVE</strong>
            <span>POWERED BY ryAI</span>
          </div>
        </div>
      </div>
    </section>
  );
}
