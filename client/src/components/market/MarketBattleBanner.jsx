// client/src/components/market/MarketBattleBanner.jsx
// Import gambar secara langsung agar di-bundle oleh Vite
import spiderGif from '../../assets/spider-battle.gif';

export default function MarketBattleBanner() {
  return (
    <section className="w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0e1727]">
      <img
        src={spiderGif}
        alt="XAUryAI Spider Battle - Bull vs Bear"
        className="block w-full h-auto object-cover"
        loading="lazy"
      />
    </section>
  );
}
