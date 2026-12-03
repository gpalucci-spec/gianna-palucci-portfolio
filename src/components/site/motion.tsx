import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          el.classList.add("is-visible");
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={cn("reveal", className)} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

/** Animates the numeric part of a value ("+120%" counts 0→120). Placeholders are shown as-is. */
export function Counter({ value }: { value: string }) {
  const match = value.match(/^(\D*)(\d+(?:[.,]\d+)?)(.*)$/);
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(match ? `${match[1]}0${match[3]}` : value);
  useEffect(() => {
    if (!match || !ref.current) return;
    const [, pre = "", num = "0", post = ""] = match;
    const target = parseFloat(num.replace(",", "."));
    const decimals = (num.split(/[.,]/)[1] ?? "").length;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(value);
      return;
    }
    const io = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, (t - start) / 1400);
        const v = target * (1 - Math.pow(1 - p, 3));
        setShown(`${pre}${v.toFixed(decimals).replace(".", num.includes(",") ? "," : ".")}${post}`);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    io.observe(ref.current);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return <span ref={ref}>{shown}</span>;
}

/** Banda di testo scorrevole e decorativa: solo transform, pausa su hover/focus, ferma con reduced-motion. */
export function Marquee({ items, dark = false }: { items: string[]; dark?: boolean }) {
  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {items.map((t, i) => (
        <li key={i} className="flex items-center whitespace-nowrap px-6 font-display text-3xl font-bold uppercase md:text-5xl">
          {t}<span aria-hidden className={cn("ml-12", dark ? "text-lime" : "text-ink")}>✦</span>
        </li>
      ))}
    </ul>
  );
  return (
    <div className={cn("marquee overflow-hidden border-y-2 border-ink py-5", dark ? "bg-ink text-cream" : "bg-lime text-ink")}>
      <div className="marquee-track flex w-max">{row(false)}{row(true)}</div>
    </div>
  );
}
