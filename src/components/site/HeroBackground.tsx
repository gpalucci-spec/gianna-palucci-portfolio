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
    <div className="absolute inset-0" aria-hidden="true">
      <img src={heroMedia.poster} alt="" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" />
      {motionAllowed && (
        <video src={heroMedia.video} poster={heroMedia.poster} muted autoPlay loop playsInline className="absolute inset-0 h-full w-full object-cover" />
      )}
      <div className="absolute inset-0 bg-ink/60" />
    </div>
  );
}