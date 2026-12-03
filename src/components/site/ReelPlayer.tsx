import { useEffect, useRef } from "react";
import { Play } from "lucide-react";

export function ReelPlayer({ src, poster, label }: { src?: string | undefined; poster?: string | undefined; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) void v.play()?.catch(() => {});
        else v.pause();
      },
      { threshold: 0.5 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [src]);

  return (
    <div className="relative aspect-[9/16] w-full overflow-hidden border-2 border-cream bg-ink">
      {src ? (
        <video ref={ref} src={src} poster={poster} muted loop playsInline preload="none" aria-label={label} className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-4 text-center text-cream">
          <Play className="h-10 w-10 text-lime" aria-hidden />
          <span className="text-sm font-bold">[VIDEO REEL 9:16]</span>
        </div>
      )}
    </div>
  );
}
