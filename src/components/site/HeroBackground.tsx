import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { heroMedia } from "@/data/hero";

// Onda ripetibile: il tracciato è largo 2400 e si ripete identico ogni 1200,
// così lo scorrimento a -50% è continuo e senza scatti.
const WAVE_PATH = "M0 60 Q 150 15 300 60 T 600 60 T 900 60 T 1200 60 T 1500 60 T 1800 60 T 2100 60 T 2400 60 V 120 H 0 Z";

/**
 * Sfondo dell'hero: video sfocato, velo colorato, grana e onda animata.
 * waveColor deve essere lo stesso colore di sfondo della sezione che segue l'hero,
 * così il passaggio è continuo.
 * Il pulsante Pausa ferma video e onda (WCAG 2.2.2: i contenuti in movimento
 * che durano più di 5 secondi devono poter essere fermati).
 */
export function HeroBackground({ waveColor = "var(--wine)" }: { waveColor?: string }) {
  const [motionAllowed, setMotionAllowed] = useState(false);
  const [paused, setPaused] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const waveRef = useRef<SVGSVGElement>(null);
  const waveAnim = useRef<Animation | null>(null);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setMotionAllowed(!preference.matches);
    sync();
    preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, []);

  // Onda animata con la Web Animations API: nessun CSS aggiuntivo e si può mettere in pausa.
  useEffect(() => {
    const el = waveRef.current;
    if (!el || !motionAllowed || typeof el.animate !== "function") return;
    const anim = el.animate([{ transform: "translateX(0)" }, { transform: "translateX(-50%)" }], { duration: 18000, iterations: Infinity, easing: "linear" });
    waveAnim.current = anim;
    return () => anim.cancel();
  }, [motionAllowed]);

  useEffect(() => {
    const v = videoRef.current;
    if (paused) { v?.pause(); waveAnim.current?.pause(); }
    else { if (v) void v.play()?.catch(() => {}); waveAnim.current?.play(); }
  }, [paused, motionAllowed]);

  return (
    <>
      <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
        <img src={heroMedia.poster} alt="" fetchPriority="high" className="absolute inset-0 h-full w-full scale-110 object-cover blur-[6px] saturate-[0.8]" />
        {motionAllowed && (
          <video ref={videoRef} src={heroMedia.video} poster={heroMedia.poster} muted autoPlay={!paused} loop playsInline className="absolute inset-0 h-full w-full scale-110 object-cover blur-[6px] saturate-[0.8]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-br from-wine/70 to-ink/80" />
        <div
          className="absolute inset-0 opacity-[0.08] mix-blend-overlay"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
          }}
        />
        {/* Onda nello stesso colore della sezione successiva. Scende 4px oltre il bordo (tagliati dalla sezione) così non resta una riga sottile. */}
        <div className="absolute inset-x-0 -bottom-1 h-[calc(4rem+4px)] md:h-[calc(6rem+4px)]">
          <svg ref={waveRef} viewBox="0 0 2400 120" preserveAspectRatio="none" className="absolute bottom-0 left-0 h-full w-[200%]">
            <path d={WAVE_PATH} style={{ fill: waveColor }} />
          </svg>
        </div>
      </div>
      {motionAllowed && (
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          aria-label={paused ? "Riprendi l'animazione di sfondo" : "Metti in pausa l'animazione di sfondo"}
          className="absolute right-4 bottom-20 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-ink/60 text-cream backdrop-blur-sm transition-colors hover:bg-ink focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-mustard md:right-8 md:bottom-28"
        >
          {paused ? <Play aria-hidden className="h-5 w-5"/> : <Pause aria-hidden className="h-5 w-5"/>}
        </button>
      )}
    </>
  );
}
