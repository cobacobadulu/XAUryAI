// client/src/components/market/MarketBattleBanner.jsx
import spiderGif from '../../assets/spider-battle.gif';

export default function MarketBattleBanner() {
  return (
    <section className="w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0e1727]">
      <img
        src={spiderGif}
        alt="XAUryAI Spider Battle - Bull vs Bear"
        className="w-full h-auto object-contain" 
        loading="lazy"
      />
    </section>
  );
}
