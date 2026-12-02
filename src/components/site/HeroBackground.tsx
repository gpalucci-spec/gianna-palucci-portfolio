import { useEffect, useState } from "react";
import { heroMedia } from "@/data/hero";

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
    </div>
  );
}
