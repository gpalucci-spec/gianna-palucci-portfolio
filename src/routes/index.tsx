import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { z } from "zod";
import { toast } from "sonner";
import {
  ArrowUp,
  ArrowUpRight,
  Award,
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
        content: "Strategia social, contenuti, Meta Ads e analisi. Risultati, casi studio e CV di Gianna Palucci.",
      },
      { property: "og:title", content: "Gianna Palucci — Social Media Strategist & Marketer" },
      {
        property: "og:description",
        content: "Strategia social, contenuti, Meta Ads e analisi. Risultati, casi studio e CV.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const CONTACT_EMAIL = "giannapalucci88@gmail.com";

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
  "inline-flex items-center justify-center gap-2 border-2 border-ink bg-vermilion px-7 py-3.5 font-bold uppercase tracking-wider text-washi shadow-[4px_4px_0px_0px_var(--ink)] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_0px_var(--ink)] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-cobalt";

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
          <ul className="flex items-center gap-6 text-sm font-bold uppercase tracking-wider">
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
                <div className="flex items-center justify-between border-b-2 border-washi/20 pb-5">
                  <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-yamabuki">
                    {site.name}
                  </span>
                  <HankoStamp text="GP" />
                </div>

                <div className="my-6 border-2 border-washi/20 bg-ink p-4">
                  <svg viewBox="0 0 320 200" className="h-auto w-full" aria-hidden="true">
                    <rect width="320" height="200" fill="#0B0B10" />
                    <rect x="24" y="24" width="68" height="152" fill="#1A4BFF" />
                    <circle cx="176" cy="100" r="68" fill="#FF2E1A" />
                    <path
                      d="M 108 176 A 68 68 0 0 1 244 176"
                      fill="none"
                      stroke="#FFC800"
                      strokeWidth="10"
                    />
                    <line x1="24" y1="100" x2="296" y2="100" stroke="#F7F5F0" strokeWidth="3" />
                    <rect x="272" y="24" width="24
