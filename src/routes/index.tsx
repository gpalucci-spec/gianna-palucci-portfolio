function KineticTicker() {
  const items = [
    "SOCIAL MEDIA STRATEGY",
    "REELS & TIKTOK NATIVE",
    "META ADS PERFORMANCE",
    "CREATIVE DIRECTION",
    "DATA & ANALYTICS",
  ];
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden border-b-2 border-ink bg-yamabuki py-3.5 text-ink"
    >
      <style>{`
        @keyframes gp-ticker-scroll {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
        .gp-ticker-track {
          display: flex;
          width: max-content;
          will-change: transform;
          animation: gp-ticker-scroll 24s linear infinite;
        }
      `}</style>
      <div className="gp-ticker-track items-center gap-8 pr-8 whitespace-nowrap font-display text-sm font-black uppercase tracking-wider md:text-base">
        {[...items, ...items].map((label, idx) => (
          <span key={idx} className="inline-flex shrink-0 items-center gap-8">
            <span>{label}</span>
            <span className="inline-block h-3 w-3 shrink-0 rotate-45 bg-vermilion" />
          </span>
        ))}
      </div>
    </div>
  );
}
