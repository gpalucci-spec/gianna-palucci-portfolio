import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { heroMedia } from "@/data/hero";

/**
 * Reel verticale 9:16 dell'hero, con bordi netti e sticker.
 * Il video si monta solo se l'utente non ha chiesto meno movimento (altrimenti resta il poster).
 * Il pulsante Pausa ferma il video (WCAG 2.2.2).
 */
export function HeroBackground() {
  const [motionAllowed, setMotionAllowed] = useState(false);
  const [paused, setPaused] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setMotionAllowed(!preference.matches);
    sync();
    preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (paused) v.pause();
    else void v.play()?.catch(() => {});
  }, [paused, motionAllowed]);

  return (
    <div className="relative mx-auto w-full max-w-[20rem]">
      <div className="relative aspect-[9/16] overflow-hidden border-2 border-cream bg-ink shadow-[12px_12px_0_0_var(--lime)]">
        <img src={heroMedia.poster} alt="" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" />
        {motionAllowed && (
          <video ref={videoRef} src={heroMedia.video} poster={heroMedia.poster} muted autoPlay={!paused} loop playsInline aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" />
        )}
      </div>
      <span aria-hidden className="absolute -top-4 -left-6 rotate-[-3deg] bg-hot px-3 py-1.5 text-sm font-extrabold uppercase tracking-wide text-ink">● Reel</span>
      <span aria-hidden className="absolute -right-5 bottom-16 rotate-[2deg] bg-lime px-3 py-1.5 text-sm font-extrabold uppercase tracking-wide text-ink">Social-first</span>
      {motionAllowed && (
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          aria-label={paused ? "Riprendi il video" : "Metti in pausa il video"}
          className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-ink/70 text-cream transition-transform hover:scale-105 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-lime"
        >
          {paused ? <Play aria-hidden className="h-5 w-5" /> : <Pause aria-hidden className="h-5 w-5" />}
        </button>
      )}
    </div>
  );
}
