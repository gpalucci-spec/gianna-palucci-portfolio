import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { z } from "zod";
import { toast } from "sonner";
import {
  ArrowUp,
  ArrowUpRight,
  Award,
  Check,
  Clock,
  Copy,
  Download,
  Facebook,
  GraduationCap,
  Linkedin,
  Mail,
  Menu,
  Mic,
  Play,
  X,
} from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Reveal, Counter } from "@/components/site/motion";
import { ReelPlayer } from "@/components/site/ReelPlayer";
import { reels } from "@/data/reels";
import { caseStudies, type CaseStudy } from "@/data/caseStudies";
import { experiences, cvPdfUrl } from "@/data/experiences";
import { events, type SpeakerEvent } from "@/data/events";
import { blogPosts } from "@/data/posts";
import {
  site,
  education,
  certifications,
  certificationsUrl,
  services,
  navItems,
} from "@/data/site";
import portraitImg from "../gianna-palucci.jpeg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Gianna Palucci — Social Media Strategist & Marketer" },
      {
        name: "description",
        content: "Strategia social, contenuti, Meta Ads e analisi. Risultati, casi studio, blog e CV di Gianna Palucci.",
      },
      { property: "og:title", content: "Gianna Palucci — Social Media Strategist & Marketer" },
      {
        property: "og:description",
        content: "Strategia social, contenuti, Meta Ads e analisi. Risultati, casi studio, blog e CV.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const CONTACT_EMAIL = "giannapalucci88@gmail.com";
const WEB3FORMS_ACCESS_KEY = "ab530cb4-8c6e-4283-9212-0fdd0c7bf914";

const socialChannels = [
  {
    href: site.linkedin,
    label: "LinkedIn",
    Icon: Linkedin,
  },
  {
    href: site.facebook,
    label: "Facebook",
    Icon: Facebook,
  },
].filter((channel) => Boolean(channel.href));

const btnVermilion =
  "inline-flex items-center justify-center gap-2 border-2 border-ink bg-vermilion px-7 py-3.5 font-bold uppercase tracking-wider text-washi shadow-[4px_4px_0px_0px_var(--ink)] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_0px_var(--ink)] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-cobalt disabled:pointer-events-none disabled:opacity-60";

function HankoStamp({ text = "GP", size = "md" }: { text?: string; size?: "sm" | "md" }) {
  const dims = size === "sm" ? "h-8 w-8 text-xs" : "h-12 w-12 text-base";
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 -rotate-3 select-none items-center justify-center border-2 border-vermilion bg-vermilion font-display font-black tracking-tighter text-washi ${dims}`}
    >
      {text}
    </span>
  );
}

function SectionTitle({
  index,
  kicker,
  title,
  dark = false,
}: {
  index: string;
  kicker: string;
  title: string;
  dark?: boolean;
}) {
  return (
    <Reveal className="mb-12 md:mb-16">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span
          className={`inline-block border px-2.5 py-0.5 font-mono text-xs font-bold tracking-widest ${
            dark ? "border-yamabuki bg-yamabuki text-ink" : "border-ink bg-ink text-yamabuki"
          }`}
        >
          [{index}]
        </span>
        <p
          className={`font-mono text-xs font-bold uppercase tracking-[0.22em] ${
            dark ? "text-yamabuki" : "text-vermilion"
          }`}
        >
          {kicker}
        </p>
      </div>
      <h2 className="text-4xl font-black leading-[1.03] md:text-6xl">{title}</h2>
    </Reveal>
  );
}

function Header() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b-2 border-ink bg-washi/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:px-8">
        <a href="#top" className="flex items-center gap-3 font-display text-lg font-bold tracking-tight text-ink">
          <HankoStamp size="sm" />
          <span>{site.name}</span>
        </a>
        <nav className="hidden lg:block" aria-label="Principale">
          <ul className="flex items-center gap-5 text-sm font-bold uppercase tracking-wider">
            {navItems.map((n, i) => (
              <li key={n.id}>
                <a
                  href={`#${n.id}`}
                  className="inline-flex items-center gap-1.5 py-2 underline-offset-8 decoration-vermilion decoration-2 hover:text-vermilion hover:underline"
                >
                  <span className="font-mono text-[11px] text-cobalt">0{i + 1}</span>
                  <span>{n.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <button
          type="button"
          className="-mr-2 flex h-11 w-11 items-center justify-center border-2 border-ink bg-yamabuki text-ink lg:hidden"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="menu-mobile"
          aria-label={open ? "Chiudi menu" : "Apri menu"}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>
      {open && (
        <nav id="menu-mobile" className="border-t-2 border-ink bg-washi lg:hidden" aria-label="Mobile">
          <ul className="flex flex-col divide-y divide-ink/15 px-5 py-2">
            {navItems.map((n, i) => (
              <li key={n.id}>
                <a
                  href={`#${n.id}`}
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between py-3.5 font-display text-xl font-bold"
                >
                  <span>{n.label}</span>
                  <span className="font-mono text-xs text-vermilion">[0{i + 1}]</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}

function Hero() {
  const pillars = [
    { num: "01", label: "Strategia" },
    { num: "02", label: "Contenuti" },
    { num: "03", label: "Meta Ads" },
    { num: "04", label: "Analisi" },
  ];

  return (
    <section
      id="top"
      className="border-b-2 border-ink bg-ink pt-32 pb-24 text-washi md:pt-40 md:pb-32"
    >
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <Reveal>
              <div className="mb-7 inline-flex items-center gap-2.5 border border-yamabuki bg-yamabuki/10 px-3.5 py-1.5 font-mono text-xs font-bold uppercase tracking-widest text-yamabuki">
                <span>[00]</span>
                <span>{site.role}</span>
              </div>

              <h1 className="text-washi">
                Gianna
                <br />
                <span className="inline-block">
                  Palucci
                  <span className="text-vermilion">.</span>
                </span>
              </h1>

              <p className="mt-8 max-w-xl border-l-4 border-vermilion pl-5 text-lg leading-relaxed text-washi/90 md:text-2xl">
                {site.tagline}
              </p>

              <div className="mt-10 flex flex-wrap items-center gap-4">
                <a
                  href="#contatti"
                  className="inline-flex items-center justify-center gap-2 border-2 border-vermilion bg-vermilion px-7 py-4 text-base font-bold uppercase tracking-wider text-washi shadow-[5px_5px_0px_0px_var(--yamabuki)] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[7px_7px_0px_0px_var(--yamabuki)] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-yamabuki"
                >
                  Contattami <ArrowUpRight className="h-5 w-5" aria-hidden />
                </a>
                <a
                  href="#risultati"
                  className="inline-flex items-center justify-center gap-2 border-2 border-washi/40 bg-transparent px-7 py-4 text-base font-bold uppercase tracking-wider text-washi transition-colors hover:border-yamabuki hover:text-yamabuki"
                >
                  Vedi i risultati
                </a>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-5">
            <Reveal delay={140}>
              <div className="border-2 border-washi bg-ink p-6 shadow-[8px_8px_0px_0px_var(--vermilion)] md:p-8">
                {/* Blocco 1: Intestazione identitaria */}
                <div className="flex items-center justify-between gap-4 border-b border-washi/20 pb-5">
                  <div>
                    <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-yamabuki">
                      DAL 2021 · PESCARA / REMOTO
                    </p>
                    <p className="mt-1 font-display text-lg font-bold text-washi">
                      {site.name}
                    </p>
                  </div>
                  <HankoStamp text="GP" />
                </div>

                {/* Blocco 2: Evidenza di autorevolezza e risultati reali */}
                <div className="border-b border-washi/20 py-6">
                  <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-vermilion">
                    TRACK RECORD &amp; IMPATTO
                  </p>
                  <ul className="mt-4 space-y-3 text-sm leading-relaxed text-washi/90">
                    <li className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-yamabuki" aria-hidden="true" />
                      <span>
                        Strategie social, contenuti nativi e campagne{" "}
                        <strong className="font-bold text-washi">Meta Ads</strong> dal 2021 per brand B2B e B2C.
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-yamabuki" aria-hidden="true" />
                      <span>
                        Formazione in{" "}
                        <strong className="font-bold text-washi">Semiotica del Visibile</strong> e intervento da speaker agli{" "}
                        <strong className="font-bold text-washi">Innovative Days</strong>.
                      </span>
                    </li>
                  </ul>
                  <a
                    href="#risultati"
                    className="mt-5 inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-yamabuki underline decoration-yamabuki/50 decoration-2 underline-offset-4 transition-colors hover:text-washi hover:decoration-vermilion focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-yamabuki"
                  >
                    Esplora i numeri reali <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </a>
                </div>

                {/* Blocco 3: Indice navigabile delle competenze */}
                <div className="pt-6">
                  <p className="mb-3 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-washi/70">
                    AREE DI INTERVENTO
                  </p>
                  <nav aria-label="Aree di intervento">
                    <ul className="grid grid-cols-2 gap-3">
                      {pillars.map((p) => (
                        <li key={p.num}>
                          <a
                            href="#servizi"
                            className="group flex items-center justify-between border border-washi/30 px-3 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-washi transition-colors hover:border-yamabuki hover:text-yamabuki focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-yamabuki"
                          >
                            <span className="flex items-center gap-2">
                              <span className="text-yamabuki">{p.num}</span>
                              <span>{p.label}</span>
                            </span>
                            <ArrowUpRight
                              className="h-3.5 w-3.5 text-washi/50 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-yamabuki"
                              aria-hidden
                            />
                          </a>
                        </li>
                      ))}
                    </ul>
                  </nav>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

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
      className="marquee overflow-hidden border-b-2 border-ink bg-yamabuki py-3.5 text-ink"
    >
      <div className="marquee-track flex w-max items-center gap-8 whitespace-nowrap font-display text-sm font-black uppercase tracking-wider md:text-base">
        {[...items, ...items].map((label, idx) => (
          <span key={idx} className="inline-flex items-center gap-8">
            <span>{label}</span>
            <span className="inline-block h-3 w-3 rotate-45 bg-vermilion" />
          </span>
        ))}
      </div>
    </div>
  );
}

function Results() {
  return (
    <section id="risultati" className="border-b-2 border-ink bg-washi py-24 text-ink md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionTitle index="01" kicker="Risultati in evidenza" title="Numeri che parlano." />
        <div className="grid gap-8 lg:grid-cols-3">
          {reels.map((r, i) => (
            <Reveal key={r.id} delay={i * 120}>
              <article className="flex h-full flex-col border-2 border-ink bg-washi shadow-[6px_6px_0px_0px_var(--ink)] transition-transform hover:-translate-y-1">
                <div className="flex items-center justify-between border-b-2 border-ink bg-ink px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-washi">
                  <span className="flex items-center gap-2">
                    <span className="inline-block h-2 w-2 bg-vermilion" aria-hidden="true" />
                    REEL 0{i + 1}
                  </span>
                  <span className="truncate text-yamabuki">{r.client}</span>
                </div>

                <div className="grid flex-1 grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] gap-4 p-4">
                  <div className="overflow-hidden border-2 border-ink bg-ink">
                    <ReelPlayer src={r.videoSrc} poster={r.poster} label={`Reel ${r.client}`} />
                  </div>
                  <div className="flex min-w-0 flex-col justify-between gap-4 py-1">
                    <div className="space-y-4">
                      {r.metrics.map((m, j) => (
                        <div key={j} className="min-w-0 border-l-4 border-vermilion pl-3">
                          <p className="break-words font-display font-black text-ink">
                            <Counter value={m.value} />
                          </p>
                          <p className="mt-0.5 text-xs font-bold uppercase tracking-wide text-ink/75">
                            {m.label}
                          </p>
                        </div>
                      ))}
                    </div>
                    <div className="border-t-2 border-ink pt-3">
                      <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-cobalt">
                        CLIENTE
                      </p>
                      <p className="text-sm font-black">{r.client}</p>
                    </div>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function About() {
  return (
    <section id="chi-sono" className="border-b-2 border-ink bg-washi py-24 md:py-32">
      <div className="mx-auto grid max-w-7xl items-start gap-12 px-5 md:grid-cols-12 md:px-8">
        <div className="md:col-span-5">
          <Reveal>
            <div className="relative border-2 border-ink bg-yamabuki p-3 shadow-[8px_8px_0px_0px_var(--vermilion)]">
              <img
                src={portraitImg}
                alt="Ritratto di Gianna Palucci"
                width={900}
                height={1125}
                loading="lazy"
                className="aspect-[4/5] w-full border-2 border-ink object-cover object-[50%_30%]"
              />
              <div className="absolute right-6 bottom-6">
                <HankoStamp text="GP" />
              </div>
            </div>
          </Reveal>
        </div>

        <div className="md:col-span-7">
          <SectionTitle index="02" kicker="Chi sono" title="Strategia, creatività, dati." />
          <Reveal>
            <p className="text-lg leading-relaxed text-ink/90">{site.bio}</p>
          </Reveal>

          <Reveal delay={140}>
            <div className="mt-10 border-2 border-ink bg-cobalt p-6 text-washi shadow-[6px_6px_0px_0px_var(--ink)] md:p-7">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-washi/25 pb-4">
                <h3 className="flex items-center gap-2.5 text-2xl font-black uppercase tracking-tight">
                  <GraduationCap className="h-6 w-6 text-yamabuki" aria-hidden /> Formazione Accademica
                </h3>
                <span className="border border-yamabuki px-2 py-0.5 font-mono text-[11px] font-bold uppercase tracking-widest text-yamabuki">
                  UNIVERSITÀ
                </span>
              </div>
              <ul className="divide-y divide-washi/20">
                {education.map((e) => (
                  <li key={e.title} className="py-3.5 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="font-bold text-yamabuki">{e.title}</p>
                      {e.year && (
                        <span className="font-mono text-xs font-bold text-washi/80">{e.year}</span>
                      )}
                    </div>
                    <p className="text-sm text-washi/90">{e.school}</p>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal delay={220}>
            <div className="mt-6 border-2 border-ink bg-washi p-6 text-ink shadow-[6px_6px_0px_0px_var(--vermilion)] md:p-7">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b-2 border-ink pb-4">
                <h3 className="flex items-center gap-2.5 text-xl font-black uppercase tracking-tight md:text-2xl">
                  <Award className="h-6 w-6 text-vermilion" aria-hidden /> Certificazioni &amp; Attestati
                </h3>
                <a
                  href={certificationsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Verifica tutte le certificazioni di Gianna Palucci su LinkedIn"
                  className="inline-flex items-center gap-1.5 border-2 border-ink bg-yamabuki px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider text-ink transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-cobalt"
                >
                  Verifica su LinkedIn <ArrowUpRight className="h-4 w-4" aria-hidden />
                </a>
              </div>

              {certifications.length > 0 ? (
                <ul className="divide-y divide-ink/15">
                  {certifications.map((c) => (
                    <li key={`${c.title}-${c.issuer}`} className="py-3 first:pt-0 last:pb-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        {c.url ? (
                          <a
                            href={c.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-bold text-ink underline-offset-4 hover:text-vermilion hover:underline"
                          >
                            <span>{c.title}</span>
                            <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden />
                          </a>
                        ) : (
                          <p className="font-bold text-ink">{c.title}</p>
                        )}
                        <div className="flex items-center gap-2">
                          <span className="bg-ink px-2 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-yamabuki">
                            {c.issuer}
                          </span>
                          {c.year && (
                            <span className="font-mono text-xs font-bold text-cobalt">{c.year}</span>
                          )}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-ink/80">
                  Consulta l&apos;elenco completo delle certificazioni professionali verificate direttamente sul profilo LinkedIn.
                </p>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Cases() {
  const [active, setActive] = useState<CaseStudy | null>(null);
  return (
    <section id="casi-studio" className="border-b-2 border-ink bg-yamabuki py-24 text-ink md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionTitle index="03" kicker="Casi studio" title="Progetti, dall'idea al risultato." />
        <div className="grid gap-8 sm:grid-cols-2">
          {caseStudies.map((c, i) => (
            <Reveal key={c.id} delay={(i % 2) * 120}>
              <button
                type="button"
                onClick={() => setActive(c)}
                className="group flex h-full w-full flex-col overflow-hidden border-2 border-ink bg-washi text-left shadow-[6px_6px_0px_0px_var(--ink)] transition-all hover:-translate-x-1 hover:-translate-y-1 hover:shadow-[10px_10px_0px_0px_var(--vermilion)] focus-visible:outline-3 focus-visible:outline-cobalt"
              >
                {c.image ? (
                  <img
                    src={c.image}
                    alt={c.title}
                    loading="lazy"
                    className="aspect-[16/10] w-full border-b-2 border-ink object-cover"
                  />
                ) : (
                  <div className="flex aspect-[16/10] w-full items-center justify-center border-b-2 border-ink bg-ink font-mono text-sm font-bold uppercase tracking-widest text-yamabuki transition-colors group-hover:bg-vermilion group-hover:text-washi">
                    [CASE 0{i + 1} // IMMAGINE]
                  </div>
                )}
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="bg-cobalt px-2.5 py-0.5 font-mono text-xs font-bold uppercase tracking-wider text-washi">
                        {c.sector}
                      </span>
                      <span className="font-mono text-xs font-bold text-ink/60">0{i + 1}</span>
                    </div>
                    <h3 className="mt-3 text-2xl font-black">{c.title}</h3>
                    <p className="mt-3 text-sm">
                      <span className="font-bold">Obiettivo:</span> {c.goal}
                    </p>
                    <p className="mt-1 text-sm">
                      <span className="font-bold">Risultato:</span> {c.result}
                    </p>
                  </div>
                  <p className="mt-6 inline-flex items-center gap-1.5 font-mono text-sm font-bold uppercase tracking-wider text-vermilion group-hover:underline">
                    Leggi il caso <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </p>
                </div>
              </button>
            </Reveal>
          ))}
        </div>
      </div>

      <Dialog open={active !== null} onOpenChange={(o) => !o && setActive(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-none border-2 border-ink bg-washi shadow-[8px_8px_0px_0px_var(--vermilion)] sm:max-w-xl">
          {active && (
            <>
              <DialogHeader>
                <p className="inline-block w-fit bg-cobalt px-2.5 py-0.5 font-mono text-xs font-bold uppercase tracking-wider text-washi">
                  {active.sector}
                </p>
                <DialogTitle className="mt-2 font-display text-3xl font-black">{active.title}</DialogTitle>
                <DialogDescription className="sr-only">Dettagli del caso studio</DialogDescription>
              </DialogHeader>
              <div className="space-y-5 border-t-2 border-ink pt-4">
                <div>
                  <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-vermilion">Obiettivo</h4>
                  <p className="mt-1">{active.goal}</p>
                </div>
                <div>
                  <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-vermilion">Strategia</h4>
                  <p className="mt-1">{active.strategy}</p>
                </div>
                <div>
                  <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-vermilion">Risultati</h4>
                  <ul className="mt-1 list-disc space-y-1 pl-5">
                    {active.results.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}

function Services() {
  return (
    <section id="servizi" className="border-b-2 border-ink bg-ink py-24 text-washi md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionTitle index="04" kicker="Servizi" title="Come posso aiutarti." dark />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s, i) => (
            <Reveal key={s.n} delay={i * 100}>
              <div className="flex h-full flex-col justify-between border-2 border-washi/25 bg-ink p-7 transition-all hover:-translate-y-1 hover:border-yamabuki hover:shadow-[6px_6px_0px_0px_var(--vermilion)]">
                <div>
                  <div className="flex items-center justify-between">
                    <p className="font-display text-5xl font-black text-yamabuki">{s.n}</p>
                    <span className="h-3 w-3 bg-vermilion" aria-hidden="true" />
                  </div>
                  <h3 className="mt-6 text-2xl font-black text-washi">{s.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-washi/85">{s.text}</p>
                </div>
                <p className="mt-6 border-t border-washi/15 pt-3 font-mono text-[11px] uppercase tracking-widest text-wasabi">
                  MODULE // {s.n}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function SpeakerCard({ event, index }: { event: SpeakerEvent; index: number }) {
  const [playing, setPlaying] = useState(false);
  const aspectClass = event.aspect === "9/16" ? "aspect-[9/16]" : "aspect-video";
  const youtubePoster = event.youtubeId
    ? event.photo || `https://i.ytimg.com/vi/${event.youtubeId}/hqdefault.jpg`
    : undefined;

  return (
    <article className="flex h-full flex-col overflow-hidden border-2 border-ink bg-washi shadow-[6px_6px_0px_0px_var(--ink)] transition-transform hover:-translate-y-1">
      <div className="flex items-center justify-between border-b-2 border-ink bg-ink px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-washi">
        <span className="flex items-center gap-2">
          <span className="inline-block h-2 w-2 bg-vermilion" aria-hidden="true" />
          SPEECH // {event.name}
        </span>
        <span className="text-yamabuki">0{index + 1}</span>
      </div>

      {event.youtubeId ? (
        playing ? (
          <div className={`w-full border-b-2 border-ink bg-ink ${aspectClass}`}>
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${event.youtubeId}?autoplay=1&rel=0`}
              title={`${event.talk} — ${event.name}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className="h-full w-full border-0"
            />
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`Riproduci lo speech: ${event.talk}`}
            className={`group relative block w-full overflow-hidden border-b-2 border-ink bg-ink text-left ${aspectClass}`}
          >
            <img
              src={youtubePoster}
              alt={`${event.talk} — ${event.name}`}
              loading="lazy"
              className="h-full w-full object-cover opacity-90 transition-transform duration-300 group-hover:scale-105 group-hover:opacity-100"
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-ink/40 px-4 text-center transition-colors group-hover:bg-ink/25">
              <span className="flex h-16 w-16 items-center justify-center border-2 border-washi bg-vermilion text-washi shadow-[4px_4px_0px_0px_var(--yamabuki)] transition-transform group-hover:scale-105">
                <Play className="ml-1 h-7 w-7 fill-current" aria-hidden />
              </span>
              <span className="border border-ink bg-yamabuki px-3 py-1 font-mono text-xs font-bold uppercase tracking-widest text-ink">
                Guarda l&apos;intervento
              </span>
              <span className="bg-ink/85 px-2.5 py-0.5 font-mono text-[10px] text-washi/90">
                Avviando il video accetti i cookie di YouTube
              </span>
            </div>
          </button>
        )
      ) : event.videoSrc ? (
        <video
          src={event.videoSrc}
          poster={event.photo}
          controls
          playsInline
          preload="metadata"
          className={`w-full border-b-2 border-ink bg-ink object-cover ${aspectClass}`}
        />
      ) : event.photo ? (
        <img
          src={event.photo}
          alt={event.name}
          loading="lazy"
          className="aspect-[4/3] w-full border-b-2 border-ink object-cover"
        />
      ) : (
        <div className="flex aspect-[4/3] items-center justify-center border-b-2 border-ink bg-yamabuki font-mono text-sm font-bold uppercase tracking-widest text-ink">
          [FOTO EVENTO 0{index + 1}]
        </div>
      )}

      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <p className="inline-flex items-center gap-2 bg-vermilion px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-wider text-washi">
            <Mic className="h-3.5 w-3.5" aria-hidden />
            {event.name}
            {event.date ? ` · ${event.date}` : ""}
          </p>
          <h3 className="mt-4 text-2xl font-black">{event.talk}</h3>
        </div>
      </div>
    </article>
  );
}

function Speaker() {
  const gridCols =
    events.length === 1
      ? "max-w-3xl"
      : events.length === 2
        ? "md:grid-cols-2"
        : "md:grid-cols-2 lg:grid-cols-3";

  return (
    <section id="speaker" className="border-b-2 border-ink bg-washi py-24 text-ink md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionTitle index="05" kicker="Speaker" title="Sul palco." />
        <div className={`grid gap-8 ${gridCols}`}>
          {events.map((e, i) => (
            <Reveal key={i} delay={i * 100}>
              <SpeakerCard event={e} index={i} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function BlogPreview() {
  const featured = blogPosts.slice(0, 3);

  return (
    <section id="blog" className="border-b-2 border-ink bg-washi py-24 text-ink md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="mb-12 flex flex-col justify-between gap-6 md:mb-16 md:flex-row md:items-end">
          <Reveal>
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <span className="inline-block border border-ink bg-ink px-2.5 py-0.5 font-mono text-xs font-bold tracking-widest text-yamabuki">
                [06]
              </span>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-vermilion">
                Insight &amp; Blog
              </p>
            </div>
            <h2 className="text-4xl font-black leading-[1.03] md:text-6xl">
              Idee, dati e metodo.
            </h2>
          </Reveal>

          <Reveal delay={100}>
            <Link
              to="/blog"
              className="inline-flex items-center gap-2 border-2 border-ink bg-yamabuki px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider text-ink shadow-[4px_4px_0px_0px_var(--ink)] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5"
            >
              Esplora tutti gli articoli <ArrowUpRight className="h-4 w-4" aria-hidden />
            </Link>
          </Reveal>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          {featured.map((post, i) => (
            <Reveal key={post.slug} delay={i * 110}>
              <article className="flex h-full flex-col justify-between border-2 border-ink bg-washi shadow-[6px_6px_0px_0px_var(--ink)] transition-transform hover:-translate-y-1">
                <div>
                  <div className="flex items-center justify-between border-b-2 border-ink bg-ink px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-washi">
                    <span className="text-yamabuki">{post.category}</span>
                    <span>0{i + 1}</span>
                  </div>

                  <div className="p-6">
                    <div className="flex items-center gap-3 font-mono text-xs font-bold text-ink/70">
                      <time dateTime={post.publishedAt}>{post.publishedLabel}</time>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1 text-cobalt">
                        <Clock className="h-3.5 w-3.5" aria-hidden /> {post.readingTime}
                      </span>
                    </div>

                    <h3 className="mt-3 text-2xl font-black leading-snug text-ink">
                      <Link
                        to="/blog/$slug"
                        params={{ slug: post.slug }}
                        className="hover:text-vermilion"
                      >
                        {post.title}
                      </Link>
                    </h3>

                    <p className="mt-3 text-sm leading-relaxed text-ink/85">{post.excerpt}</p>
                  </div>
                </div>

                <div className="border-t-2 border-ink px-6 py-4">
                  <Link
                    to="/blog/$slug"
                    params={{ slug: post.slug }}
                    className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-vermilion hover:underline"
                  >
                    Leggi l&apos;articolo <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </Link>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Cv() {
  return (
    <section id="cv" className="border-b-2 border-ink bg-ink py-24 text-washi md:py-32">
      <div className="mx-auto max-w-4xl px-5 md:px-8">
        <SectionTitle index="07" kicker="CV" title="Esperienze." dark />
        <ol className="relative border-l-2 border-vermilion">
          {experiences.map((x, i) => (
            <li key={i} className="relative mb-12 pl-8 last:mb-0">
              <span
                aria-hidden="true"
                className="absolute -left-[9px] top-1.5 h-4 w-4 border-2 border-ink bg-yamabuki"
              />
              <Reveal delay={i * 100}>
                <p className="font-mono text-sm font-bold uppercase tracking-wider text-yamabuki">
                  {x.years}
                </p>
                <h3 className="mt-1 text-2xl font-black text-washi">{x.role}</h3>
                <p className="font-bold text-wasabi">{x.company}</p>
                {x.description && <p className="mt-2 text-washi/85">{x.description}</p>}
              </Reveal>
            </li>
          ))}
        </ol>
        <Reveal className="mt-14">
          <a
            href={cvPdfUrl}
            download
            className="inline-flex items-center gap-2 border-2 border-yamabuki bg-yamabuki px-7 py-3.5 font-bold uppercase tracking-wider text-ink shadow-[5px_5px_0px_0px_var(--vermilion)] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[7px_7px_0px_0px_var(--vermilion)]"
          >
            <Download className="h-5 w-5" aria-hidden /> Scarica il CV (PDF)
          </a>
        </Reveal>
      </div>
    </section>
  );
}

const contactSchema = z.object({
  name: z.string().trim().min(1, "Inserisci il tuo nome").max(100, "Massimo 100 caratteri"),
  email: z.string().trim().email("Email non valida").max(255),
  message: z.string().trim().min(1, "Scrivi un messaggio").max(2000, "Massimo 2000 caratteri"),
  privacy: z.literal(true, { message: "Devi accettare l'informativa privacy" }),
});

function Contact() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedMode, setSubmittedMode] = useState<"api" | "mailto" | null>(null);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      toast.success("Indirizzo email copiato negli appunti!");
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error("Copia non riuscita: seleziona manualmente l'indirizzo email.");
    }
  };

  const openMailtoFallback = (name: string, email: string, message: string) => {
    const subject = encodeURIComponent(`Contatto dal sito: ${name}`);
    const body = encodeURIComponent(`${message}\n\n${name}\n${email}`);
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
    setSubmittedMode("mailto");
    toast.success("Ho aperto il tuo programma di posta con il messaggio già pronto: premi Invia per spedirlo.");
  };

  const onSubmit = async (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const formEl = ev.currentTarget;
    const fd = new FormData(formEl);

    if (fd.get("botcheck")) return;

    const res = contactSchema.safeParse({
      name: fd.get("name"),
      email: fd.get("email"),
      message: fd.get("message"),
      privacy: fd.get("privacy") === "on",
    });
    if (!res.success) {
      const e: Record<string, string> = {};
      for (const issue of res.error.issues) {
        const k = String(issue.path[0]);
        e[k] ??= issue.message;
      }
      setErrors(e);
      return;
    }

    setErrors({});
    const { name, email, message } = res.data;
    const accessKey = WEB3FORMS_ACCESS_KEY.trim();

    if (!accessKey) {
      openMailtoFallback(name, email, message);
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: accessKey,
          subject: `Nuovo contatto dal sito: ${name}`,
          from_name: name,
          name,
          email,
          replyto: email,
          message,
        }),
      });
      const result = (await response.json()) as { success?: boolean };
      if (response.ok && result.success) {
        formEl.reset();
        setSubmittedMode("api");
        toast.success("Messaggio inviato! Ti rispondo in 24 ore lavorative.");
      } else {
        openMailtoFallback(name, email, message);
      }
    } catch {
      openMailtoFallback(name, email, message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const field =
    "mt-2 w-full border-2 border-ink bg-washi px-4 py-3 outline-hidden focus:border-vermilion focus:bg-white";
  const err = (k: string) =>
    errors[k] && (
      <p className="mt-1 text-sm font-bold text-vermilion" role="alert">
        {errors[k]}
      </p>
    );

  return (
    <section id="contatti" className="bg-washi py-24 text-ink md:py-32">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 md:grid-cols-2 md:px-8">
        <div>
          <SectionTitle index="08" kicker="Contatti" title="Lavoriamo insieme." />
          <Reveal>
            <p className="text-lg">Raccontami il tuo progetto: ti rispondo in 24 ore lavorative.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="inline-flex items-center gap-2 border-2 border-ink bg-yamabuki px-5 py-3 font-bold text-ink shadow-[4px_4px_0px_0px_var(--ink)] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5"
              >
                <Mail className="h-5 w-5" aria-hidden /> {CONTACT_EMAIL}
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                aria-label="Copia indirizzo email negli appunti"
                className="inline-flex items-center gap-2 border-2 border-ink bg-washi px-4 py-3 font-mono text-xs font-bold uppercase tracking-wider text-ink shadow-[4px_4px_0px_0px_var(--ink)] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-ink hover:text-yamabuki focus-visible:outline-3 focus-visible:outline-cobalt"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-vermilion" aria-hidden /> Copiata
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden /> Copia email
                  </>
                )}
              </button>
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              {socialChannels.map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border-2 border-ink bg-washi px-5 py-3 font-bold text-ink shadow-[4px_4px_0px_0px_var(--ink)] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-cobalt hover:text-washi"
                >
                  <Icon className="h-5 w-5" aria-hidden /> {label}
                </a>
              ))}
            </div>
          </Reveal>
        </div>

        <Reveal>
          <form
            onSubmit={onSubmit}
            noValidate
            className="space-y-5 border-2 border-ink bg-washi p-6 shadow-[8px_8px_0px_0px_var(--ink)] md:p-8"
          >
            <input
              type="checkbox"
              name="botcheck"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="hidden"
            />

            <div>
              <label htmlFor="name" className="font-mono text-xs font-bold uppercase tracking-wider">
                Nome
              </label>
              <input id="name" name="name" autoComplete="name" maxLength={100} className={field} />
              {err("name")}
            </div>
            <div>
              <label htmlFor="email" className="font-mono text-xs font-bold uppercase tracking-wider">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                maxLength={255}
                className={field}
              />
              {err("email")}
            </div>
            <div>
              <label htmlFor="message" className="font-mono text-xs font-bold uppercase tracking-wider">
                Messaggio
              </label>
              <textarea id="message" name="message" rows={5} maxLength={2000} className={field} />
              {err("message")}
            </div>
            <div>
              <label className="flex items-start gap-3 text-sm">
                <input type="checkbox" name="privacy" required className="mt-1 h-5 w-5 accent-vermilion" />
                <span>
                  Ho letto e accetto l&apos;
                  <button
                    type="button"
                    onClick={() => setPrivacyOpen(true)}
                    className="font-bold text-vermilion underline decoration-2 underline-offset-4 hover:text-cobalt focus-visible:outline-3 focus-visible:outline-cobalt"
                  >
                    informativa privacy
                  </button>{" "}
                  *
                </span>
              </label>
              {err("privacy")}
            </div>
            <button type="submit" disabled={isSubmitting} className={`${btnVermilion} w-full`}>
              {isSubmitting ? "Invio in corso..." : "Invia messaggio"}
            </button>

            {submittedMode === "api" && (
              <div
                role="status"
                aria-live="polite"
                className="border-2 border-ink bg-yamabuki p-4 text-sm font-bold text-ink"
              >
                Messaggio ricevuto! Ti risponderò entro 24 ore lavorative all&apos;indirizzo email indicato.
              </div>
            )}
            {submittedMode === "mailto" && (
              <div
                role="status"
                aria-live="polite"
                className="border-2 border-ink bg-yamabuki p-4 text-sm font-bold text-ink"
              >
                Si è aperto il tuo programma di posta con il messaggio già compilato: premi Invia per spedirlo (ti rispondo in 24 ore lavorative).
              </div>
            )}
          </form>
        </Reveal>
      </div>

      <Dialog open={privacyOpen} onOpenChange={setPrivacyOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-none border-2 border-ink bg-washi shadow-[8px_8px_0px_0px_var(--vermilion)] sm:max-w-lg">
          <DialogHeader>
            <p className="inline-block w-fit bg-cobalt px-2.5 py-0.5 font-mono text-xs font-bold uppercase tracking-wider text-washi">
              GDPR // ART. 13 REG. UE 2016/679
            </p>
            <DialogTitle className="mt-2 font-display text-2xl font-black">
              Informativa sintetica privacy
            </DialogTitle>
            <DialogDescription className="sr-only">
              Informativa privacy per il modulo di contatto
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 border-t-2 border-ink pt-4 text-sm leading-relaxed text-ink/90">
            <p>
              <strong>Titolare del trattamento:</strong> {site.name} ({CONTACT_EMAIL}).
            </p>
            <p>
              <strong>Finalità:</strong> i dati inseriti (nome, email e messaggio) sono trattati esclusivamente per rispondere alla tua richiesta entro 24 ore lavorative (art. 6.1.b GDPR), senza cessione a terzi né invio di newsletter.
            </p>
            <p>
              Per l&apos;informativa completa sui fornitori tecnici e sui tuoi diritti consulta la{" "}
              <Link
                to="/privacy-policy"
                onClick={() => setPrivacyOpen(false)}
                className="font-bold text-vermilion underline"
              >
                Privacy Policy completa
              </Link>
              .
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t-2 border-ink bg-ink py-12 text-washi">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 md:px-8">
        <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <HankoStamp size="sm" />
            <div>
              <p className="font-display text-2xl font-bold">{site.name}</p>
              <p className="font-mono text-xs text-washi/70">Pescara, Italia · {CONTACT_EMAIL}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <Link
              to="/blog"
              className="font-mono text-xs font-bold uppercase tracking-wider text-yamabuki hover:underline"
            >
              Blog
            </Link>
            {socialChannels.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="hover:text-yamabuki"
              >
                <Icon aria-hidden />
              </a>
            ))}
          </div>
          <a
            href="#top"
            className="inline-flex items-center gap-2 font-mono text-sm font-bold uppercase tracking-wider hover:text-yamabuki"
          >
            <ArrowUp className="h-4 w-4" aria-hidden /> Torna su
          </a>
        </div>

        <div className="flex flex-col justify-between gap-4 border-t border-washi/15 pt-6 font-mono text-xs text-washi/70 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} {site.name} — Tutti i diritti riservati.</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/privacy-policy" className="hover:text-yamabuki hover:underline">
              Privacy Policy
            </Link>
            <Link to="/cookie-policy" className="hover:text-yamabuki hover:underline">
              Cookie Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

function Index() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <KineticTicker />
        <Results />
        <About />
        <Cases />
        <Services />
        <Speaker />
        <BlogPreview />
        <Cv />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
