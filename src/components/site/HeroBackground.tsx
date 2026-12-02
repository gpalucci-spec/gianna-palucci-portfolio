import { useEffect, useState } from "react";
import { heroMedia } from "@/data/hero";

// Onda ripetibile: il tracciato è largo 2400 e si ripete identico ogni 1200,
// così lo scorrimento a -50% è continuo e senza scatti.
const WAVE_PATH = "M0 60 Q 150 15 300 60 T 600 60 T 900 60 T 1200 60 T 1500 60 T 1800 60 T 2100 60 T 2400 60 V 120 H 0 Z";

function Wave({ fill, opacity, duration, reverse, offset }: { fill: string; opacity: number; duration: number; reverse?: boolean; offset: number }) {
  return (
    <svg
      viewBox="0 0 2400 120"
      preserveAspectRatio="none"
      className="hero-wave absolute left-0 h-full w-[200%]"
      style={{
        opacity,
        bottom: `${offset}px`,
        animationDuration: `${duration}s`,
        animationDirection: reverse ? "reverse" : "normal",
      }}
    >
      <path d={WAVE_PATH} fill={fill} />
    </svg>
  );
}

export function HeroBackground() {
  const [motionAllowed, setMotionAllowed] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setMotionAllowed(!preference.matches);
    sync();
    preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
      <style>{`
        @keyframes hero-wave-move { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        .hero-wave { animation-name: hero-wave-move; animation-timing-function: linear; animation-iteration-count: infinite; }
        @media (prefers-reduced-motion: reduce) { .hero-wave { animation: none; } }
      `}</style>
      <img src={heroMedia.poster} alt="" fetchPriority="high" className="absolute inset-0 h-full w-full scale-110 object-cover blur-[6px] saturate-[0.8]" />
      {motionAllowed && (
        <video src={heroMedia.video} poster={heroMedia.poster} muted autoPlay loop playsInline className="absolute inset-0 h-full w-full scale-110 object-cover blur-[6px] saturate-[0.8]" />
      )}
      <div className="absolute inset-0 bg-gradient-to-br from-wine/70 to-ink/80" />
      <div
        className="absolute inset-0 opacity-[0.08] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />
      {/* Onde in fondo all'hero: senape e corallo dietro, rosso scuro davanti (stesso colore della sezione Risultati) */}
      <div className="absolute inset-x-0 bottom-0 h-20 md:h-28">
        <Wave fill="#E6B65B" opacity={0.55} duration={22} offset={18} />
        <Wave fill="#CD5B5B" opacity={0.6} duration={16} reverse offset={8} />
        <Wave fill="#8A0000" opacity={1} duration={12} offset={0} />
      </div>
    </div>
  );
}
