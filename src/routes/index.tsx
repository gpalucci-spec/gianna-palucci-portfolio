import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { z } from "zod";
import { toast } from "sonner";
import {
  ArrowUp,
  ArrowUpRight,
  Award,
  Check,
  ChevronDown,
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
import { Reveal } from "@/components/site/motion";
import { Diagnostic } from "@/components/site/Diagnostic";
import { Button } from "@/components/ui/button";
import { ads, adsSection } from "@/data/ads";
import { reels, type ReelItem } from "@/data/reels";
import { caseStudies } from "@/data/caseStudies";
import { experiences, cvPdfUrl } from "@/data/experiences";
import { events, type SpeakerEvent } from "@/data/events";
import { blogPosts } from "@/data/posts";
import {
  site,
  education,
  certifications,
  certificationsUrl,
  continuousTraining,
  services,
  navItems,
} from "@/data/site";
import portraitImg from "../gianna-palucci.jpeg";

const SITE_URL = "https://gianna-palucci-portfolio.lovable.app";
const CONTACT_EMAIL = "giannapalucci88@gmail.com";
const WEB3FORMS_ACCESS_KEY = "ab530cb4-8c6e-4283-9212-0fdd0c7bf914";

type CardFlipPhase = "facedown" | "flipping" | "revealed";

type BrowserAudioWindow = Window & {
  webkitAudioContext?: typeof AudioContext;
};

type NavigatorWithUserActivation = Navigator & {
  userActivation?: {
    hasBeenActive: boolean;
    isActive: boolean;
  };
};

type AudioDebugSnapshot = {
  contextState: AudioContextState | "none";
  userActivation: string;
  mp3Status: "idle" | "loading" | "fetched" | "decoding" | "ready" | "failed";
  mp3Http: string;
  mp3ContentType: string;
  lastEvent: string;
};

const SWOOSH_AUDIO_URL = "/audio/card-swoosh.mp3";
const SWOOSH_PLAYBACK_RATES = [0.96, 1.0, 1.05] as const;

let sharedAudioContext: AudioContext | null = null;
let sharedCompressor: DynamicsCompressorNode | null = null;
let sharedNoiseBuffer: AudioBuffer | null = null;
let htmlAudioPool: HTMLAudioElement[] = [];

let rawSwooshBytes: ArrayBuffer | null = null;
let rawFetchStatus: "idle" | "loading" | "ready" | "failed" = "idle";
let rawFetchPromise: Promise<ArrayBuffer | null> | null = null;

let swooshSampleBuffer: AudioBuffer | null = null;
let swooshSampleStatus: "idle" | "decoding" | "ready" | "failed" = "idle";
let swooshDecodePromise: Promise<AudioBuffer | null> | null = null;

let debugMp3Http = "-";
let debugMp3ContentType = "-";
let debugLastEvent = "idle";
const debugSubscribers = new Set<(snapshot: AudioDebugSnapshot) => void>();

function getAudioContextConstructor(): typeof AudioContext | null {
  if (typeof window === "undefined") return null;
  const win = window as BrowserAudioWindow;
  return window.AudioContext ?? win.webkitAudioContext ?? null;
}

function readUserActivationStatus(): "true" | "false" | "n/a" {
  if (typeof navigator === "undefined") return "n/a";
  const nav = navigator as NavigatorWithUserActivation;
  if (!nav.userActivation) return "n/a";
  return nav.userActivation.hasBeenActive ? "true" : "false";
}

function computeMp3DebugStatus(): AudioDebugSnapshot["mp3Status"] {
  if (swooshSampleStatus === "ready") return "ready";
  if (rawFetchStatus === "failed" || swooshSampleStatus === "failed") return "failed";
  if (swooshSampleStatus === "decoding") return "decoding";
  if (rawFetchStatus === "ready") return "fetched";
  if (rawFetchStatus === "loading") return "loading";
  return "idle";
}

function getAudioDebugSnapshot(): AudioDebugSnapshot {
  return {
    contextState: sharedAudioContext ? sharedAudioContext.state : "none",
    userActivation: readUserActivationStatus(),
    mp3Status: computeMp3DebugStatus(),
    mp3Http: debugMp3Http,
    mp3ContentType: debugMp3ContentType,
    lastEvent: debugLastEvent,
  };
}

function emitAudioDebug(event?: string): void {
  if (event) {
    debugLastEvent = event;
  }
  if (debugSubscribers.size === 0) return;
  const snapshot = getAudioDebugSnapshot();
  debugSubscribers.forEach((listener) => listener(snapshot));
}

function subscribeAudioDebug(listener: (snapshot: AudioDebugSnapshot) => void): () => void {
  debugSubscribers.add(listener);
  listener(getAudioDebugSnapshot());
  return () => {
    debugSubscribers.delete(listener);
  };
}

function isAudioDebugQueryEnabled(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return new URLSearchParams(window.location.search).get("debug-audio") === "1";
  } catch {
    return false;
  }
}

function getOrCreateHtmlAudioPool(): HTMLAudioElement[] {
  if (typeof Audio === "undefined" || rawFetchStatus === "failed") return [];
  if (htmlAudioPool.length === 0) {
    htmlAudioPool = SWOOSH_PLAYBACK_RATES.map(() => {
      const audio = new Audio(SWOOSH_AUDIO_URL);
      audio.preload = "auto";
      return audio;
    });
  }
  return htmlAudioPool;
}

// Fase 1: Pre-fetch disaccoppiato con validazione MIME anti SPA fallback (text/html)
function preloadRawSwooshBytes(): Promise<ArrayBuffer | null> {
  if (rawFetchStatus === "ready") {
    return Promise.resolve(rawSwooshBytes);
  }
  if (rawFetchStatus === "failed") {
    return Promise.resolve(null);
  }
  if (rawFetchPromise) {
    return rawFetchPromise;
  }

  rawFetchStatus = "loading";
  emitAudioDebug();

  rawFetchPromise = fetch(SWOOSH_AUDIO_URL)
    .then((response) => {
      debugMp3Http = String(response.status);
      const contentType = (response.headers.get("content-type") ?? "").toLowerCase();
      debugMp3ContentType = contentType || "unknown";

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      if (contentType.includes("text/html")) {
        throw new Error("SPA HTML fallback detected");
      }
      return response.arrayBuffer();
    })
    .then((buffer) => {
      if (buffer.byteLength === 0) {
        throw new Error("Empty audio payload");
      }
      rawSwooshBytes = buffer;
      rawFetchStatus = "ready";
      getOrCreateHtmlAudioPool();
      emitAudioDebug();
      return buffer;
    })
    .catch(() => {
      rawFetchStatus = "failed";
      rawFetchPromise = null;
      emitAudioDebug();
      return null;
    });

  return rawFetchPromise;
}

function getOrCreateAudioContext(): AudioContext | null {
  if (sharedAudioContext) return sharedAudioContext;
  const AudioCtx = getAudioContextConstructor();
  if (!AudioCtx) return null;
  try {
    const ctx = new AudioCtx();
    ctx.addEventListener("statechange", () => emitAudioDebug());
    sharedAudioContext = ctx;
    emitAudioDebug();
    return ctx;
  } catch {
    return null;
  }
}

// Sblocco sincrono hardware Safari macOS/iOS tramite buffer silenzioso da 1 campione
function playSilentOneSample(ctx: AudioContext): void {
  try {
    const silentBuffer = ctx.createBuffer(1, 1, 22050);
    const source = ctx.createBufferSource();
    source.buffer = silentBuffer;
    source.connect(ctx.destination);
    source.onended = () => source.disconnect();
    source.start(0);
  } catch {
    // Ignora silenziosamente
  }
}

function getAudioDestination(ctx: AudioContext): AudioNode {
  if (sharedCompressor) return sharedCompressor;
  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.setValueAtTime(-12, ctx.currentTime);
  compressor.knee.setValueAtTime(18, ctx.currentTime);
  compressor.ratio.setValueAtTime(6, ctx.currentTime);
  compressor.attack.setValueAtTime(0.003, ctx.currentTime);
  compressor.release.setValueAtTime(0.15, ctx.currentTime);
  compressor.connect(ctx.destination);
  sharedCompressor = compressor;
  return compressor;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (sharedNoiseBuffer && sharedNoiseBuffer.sampleRate === ctx.sampleRate) {
    return sharedNoiseBuffer;
  }
  const durationSec = 0.3;
  const frameCount = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, frameCount, ctx.sampleRate);
  const channelData = buffer.getChannelData(0);

  for (let i = 0; i < frameCount; i++) {
    const progress = i / frameCount;
    const shape = Math.sin(Math.PI * progress);
    channelData[i] = (Math.random() * 2 - 1) * shape;
  }

  sharedNoiseBuffer = buffer;
  return buffer;
}

function decodeSwooshSample(ctx: AudioContext): Promise<AudioBuffer | null> {
  if (swooshSampleStatus === "ready") {
    return Promise.resolve(swooshSampleBuffer);
  }
  if (swooshSampleStatus === "failed") {
    return Promise.resolve(null);
  }
  if (swooshDecodePromise) {
    return swooshDecodePromise;
  }

  swooshSampleStatus = "decoding";
  emitAudioDebug();

  swooshDecodePromise = preloadRawSwooshBytes()
    .then((bytes) => {
      if (!bytes) {
        throw new Error("Missing audio bytes");
      }
      return ctx.decodeAudioData(bytes.slice(0));
    })
    .then((decodedBuffer) => {
      swooshSampleBuffer = decodedBuffer;
      swooshSampleStatus = "ready";
      emitAudioDebug();
      return decodedBuffer;
    })
    .catch(() => {
      swooshSampleStatus = "failed";
      swooshDecodePromise = null;
      emitAudioDebug();
      return null;
    });

  return swooshDecodePromise;
}

// Livello 1: Web Audio API con sample MP3 decodificato in RAM
function scheduleSampleSwoosh(
  ctx: AudioContext,
  buffer: AudioBuffer,
  cardIndex: number
): void {
  const now = ctx.currentTime;
  const rate = SWOOSH_PLAYBACK_RATES[cardIndex % SWOOSH_PLAYBACK_RATES.length] ?? 1.0;

  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.playbackRate.setValueAtTime(rate, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.85, now);

  source.connect(gain);
  gain.connect(getAudioDestination(ctx));

  source.onended = () => {
    source.disconnect();
    gain.disconnect();
  };

  source.start(now);
  emitAudioDebug("played: webaudio-mp3");
}

// Livello 2: Pool di 3 HTMLAudioElement (fallback immediato MP3 / Safari iOS)
function playHtmlAudioSwoosh(cardIndex: number): Promise<boolean> {
  if (rawFetchStatus === "failed") return Promise.resolve(false);
  const pool = getOrCreateHtmlAudioPool();
  const audioEl = pool[cardIndex % pool.length];
  if (!audioEl) return Promise.resolve(false);

  try {
    audioEl.pause();
    audioEl.currentTime = 0;
    audioEl.playbackRate = SWOOSH_PLAYBACK_RATES[cardIndex % SWOOSH_PLAYBACK_RATES.length] ?? 1.0;
    audioEl.volume = 0.9;
    const playPromise = audioEl.play();
    if (playPromise && typeof playPromise.then === "function") {
      return playPromise
        .then(() => {
          emitAudioDebug("played: html-audio");
          return true;
        })
        .catch(() => false);
    }
    emitAudioDebug("played: html-audio");
    return Promise.resolve(true);
  } catch {
    return Promise.resolve(false);
  }
}

// Livello 3: Synth procedurale multi-strato (aria bandpass + corpo lowpass)
function scheduleSynthSwoosh(ctx: AudioContext, cardIndex: number): void {
  const now = ctx.currentTime;
  const pitchScale = SWOOSH_PLAYBACK_RATES[cardIndex % SWOOSH_PLAYBACK_RATES.length] ?? 1.0;
  const destination = getAudioDestination(ctx);
  const noiseBuffer = getNoiseBuffer(ctx);

  // Layer 1: fruscio d'aria (bandpass sweep)
  const airSource = ctx.createBufferSource();
  airSource.buffer = noiseBuffer;

  const airFilter = ctx.createBiquadFilter();
  airFilter.type = "bandpass";
  airFilter.Q.setValueAtTime(1.3, now);
  airFilter.frequency.setValueAtTime(320 * pitchScale, now);
  airFilter.frequency.exponentialRampToValueAtTime(1750 * pitchScale, now + 0.095);
  airFilter.frequency.exponentialRampToValueAtTime(450 * pitchScale, now + 0.28);

  const airGain = ctx.createGain();
  airGain.gain.setValueAtTime(0.0001, now);
  airGain.gain.linearRampToValueAtTime(0.55, now + 0.045);
  airGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.29);

  airSource.connect(airFilter);
  airFilter.connect(airGain);
  airGain.connect(destination);

  airSource.onended = () => {
    airSource.disconnect();
    airFilter.disconnect();
    airGain.disconnect();
  };

  // Layer 2: corpo caldo medio-basso (lowpass sweep)
  const bodySource = ctx.createBufferSource();
  bodySource.buffer = noiseBuffer;

  const bodyFilter = ctx.createBiquadFilter();
  bodyFilter.type = "lowpass";
  bodyFilter.Q.setValueAtTime(0.9, now);
  bodyFilter.frequency.setValueAtTime(240 * pitchScale, now);
  bodyFilter.frequency.exponentialRampToValueAtTime(540 * pitchScale, now + 0.08);
  bodyFilter.frequency.exponentialRampToValueAtTime(150 * pitchScale, now + 0.25);

  const bodyGain = ctx.createGain();
  bodyGain.gain.setValueAtTime(0.0001, now);
  bodyGain.gain.linearRampToValueAtTime(0.45, now + 0.035);
  bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);

  bodySource.connect(bodyFilter);
  bodyFilter.connect(bodyGain);
  bodyGain.connect(destination);

  bodySource.onended = () => {
    bodySource.disconnect();
    bodyFilter.disconnect();
    bodyGain.disconnect();
  };

  airSource.start(now);
  airSource.stop(now + 0.3);
  bodySource.start(now);
  bodySource.stop(now + 0.27);
  emitAudioDebug("played: synth");
}

function playWithRunningContext(ctx: AudioContext, cardIndex: number): void {
  // Priorità 1: Web Audio MP3 già decodificato in RAM
  if (swooshSampleStatus === "ready" && swooshSampleBuffer) {
    scheduleSampleSwoosh(ctx, swooshSampleBuffer, cardIndex);
    return;
  }

  // Priorità 2: HTMLAudioElement se MP3 valido ma non ancora decodificato
  if (rawFetchStatus !== "failed") {
    void decodeSwooshSample(ctx);
    void playHtmlAudioSwoosh(cardIndex).then((playedHtml) => {
      if (!playedHtml && ctx.state === "running") {
        scheduleSynthSwoosh(ctx, cardIndex);
      }
    });
    return;
  }

  // Priorità 3: Synth procedurale multi-strato
  scheduleSynthSwoosh(ctx, cardIndex);
}

// Sblocco sincrono per listener globali in fase di cattura (Safari macOS/iOS + Chrome)
function unlockCardAudioSync(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return Promise.resolve(false);
  }

  const ctx = getOrCreateAudioContext();
  if (!ctx) return Promise.resolve(false);

  playSilentOneSample(ctx);
  void decodeSwooshSample(ctx);

  if (ctx.state === "running") {
    emitAudioDebug("unlocked");
    return Promise.resolve(true);
  }

  return ctx
    .resume()
    .then(() => {
      const running = ctx.state === "running";
      emitAudioDebug(running ? "unlocked" : undefined);
      return running;
    })
    .catch(() => {
      emitAudioDebug();
      return false;
    });
}

function playCardSwoosh(cardIndex: number, fromUserGesture = false): void {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // Caso A: click/tap/tastiera diretto sulla card o sul pulsante Test Audio
  if (fromUserGesture) {
    const ctx = getOrCreateAudioContext();
    if (ctx) {
      playSilentOneSample(ctx);
      void decodeSwooshSample(ctx);
    }

    if (ctx && ctx.state === "running") {
      playWithRunningContext(ctx, cardIndex);
      return;
    }

    const resumePromise = ctx ? ctx.resume().catch(() => undefined) : Promise.resolve(undefined);

    if (rawFetchStatus !== "failed") {
      void playHtmlAudioSwoosh(cardIndex).then((playedHtml) => {
        if (playedHtml) return;
        void resumePromise.then(() => {
          if (ctx && ctx.state === "running") {
            playWithRunningContext(ctx, cardIndex);
          } else {
            emitAudioDebug("blocked-by-autoplay");
          }
        });
      });
      return;
    }

    void resumePromise.then(() => {
      if (ctx && ctx.state === "running") {
        playWithRunningContext(ctx, cardIndex);
      } else {
        emitAudioDebug("blocked-by-autoplay");
      }
    });
    return;
  }

  // Caso B: hover (mouseenter) o auto-reveal a 5s — zero Promise appese su ctx.resume()
  let ctx = sharedAudioContext;
  if (!ctx && readUserActivationStatus() !== "false") {
    ctx = getOrCreateAudioContext();
  }

  if (ctx && ctx.state === "running") {
    playWithRunningContext(ctx, cardIndex);
    return;
  }

  if (rawFetchStatus !== "failed") {
    void playHtmlAudioSwoosh(cardIndex).then((playedHtml) => {
      if (!playedHtml) {
        emitAudioDebug("blocked-by-autoplay");
      }
    });
    return;
  }

  emitAudioDebug("blocked-by-autoplay");
}

function AudioDebugPanel() {
  const [snapshot, setSnapshot] = useState<AudioDebugSnapshot>(() => getAudioDebugSnapshot());

  useEffect(() => {
    return subscribeAudioDebug(setSnapshot);
  }, []);

  return (
    <aside
      aria-label="Diagnostica audio"
      className="fixed right-4 bottom-4 z-50 w-72 border-2 border-yamabuki bg-ink p-3.5 font-mono text-[11px] leading-relaxed text-washi shadow-[6px_6px_0px_0px_var(--ink)]"
    >
      <div className="mb-2 flex items-center justify-between border-b border-washi/20 pb-2">
        <span className="font-bold uppercase tracking-wider text-yamabuki">
          AUDIO DEBUG
        </span>
        <span className="bg-vermilion px-1.5 py-0.5 text-[10px] font-bold text-washi">
          OPT-IN
        </span>
      </div>

      <dl className="space-y-1 text-[10px]">
        <div className="flex justify-between gap-2">
          <dt className="text-washi/70">AudioContext:</dt>
          <dd className="font-bold text-yamabuki">{snapshot.contextState}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-washi/70">userActivation:</dt>
          <dd className="font-bold text-washi">{snapshot.userActivation}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-washi/70">MP3 status:</dt>
          <dd className="font-bold text-wasabi">
            {snapshot.mp3Status} ({snapshot.mp3Http})
          </dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-washi/70">Content-Type:</dt>
          <dd className="truncate font-bold text-washi/90">{snapshot.mp3ContentType}</dd>
        </div>
        <div className="flex justify-between gap-2 border-t border-washi/15 pt-1.5">
          <dt className="text-washi/70">Last event:</dt>
          <dd className="font-bold text-yamabuki">{snapshot.lastEvent}</dd>
        </div>
      </dl>

      <button
        type="button"
        onClick={() => {
          void preloadRawSwooshBytes();
          playCardSwoosh(1, true);
        }}
        className="mt-3 w-full border-2 border-yamabuki bg-yamabuki px-3 py-1.5 text-center font-mono text-[11px] font-bold uppercase tracking-wider text-ink transition-colors hover:bg-vermilion hover:text-washi"
      >
        Test Audio
      </button>
    </aside>
  );
}

function getAbsoluteOgImageUrl(): string {
  if (portraitImg.startsWith("http")) return portraitImg;
  return `${SITE_URL}${portraitImg.startsWith("/") ? "" : "/"}${portraitImg}`;
}

export const Route = createFileRoute("/")({
  head: () => {
    const ogImageUrl = getAbsoluteOgImageUrl();

    return {
      meta: [
        { title: "Gianna Palucci — Social Media Strategist & Marketer | Pescara" },
        {
          name: "description",
          content:
            "Strategia social, contenuti verticali, Meta Ads e analisi dati a Pescara e da remoto. Risultati misurabili, casi studio reali, blog e CV di Gianna Palucci.",
        },
        { name: "robots", content: "index, follow, max-image-preview:large" },
        { property: "og:site_name", content: "Gianna Palucci" },
        { property: "og:locale", content: "it_IT" },
        { property: "og:type", content: "website" },
        { property: "og:url", content: `${SITE_URL}/` },
        {
          property: "og:title",
          content: "Gianna Palucci — Social Media Strategist & Marketer",
        },
        {
          property: "og:description",
          content:
            "Strategia social, contenuti, Meta Ads e analisi. Risultati, casi studio, blog e CV.",
        },
        { property: "og:image", content: ogImageUrl },
        {
          property: "og:image:alt",
          content: "Gianna Palucci — Social Media Strategist & Marketer",
        },
        { name: "twitter:card", content: "summary_large_image" },
        {
          name: "twitter:title",
          content: "Gianna Palucci — Social Media Strategist & Marketer",
        },
        {
          name: "twitter:description",
          content:
            "Strategia social, contenuti, Meta Ads e analisi. Risultati, casi studio, blog e CV.",
        },
        { name: "twitter:image", content: ogImageUrl },
      ],
      links: [{ rel: "canonical", href: `${SITE_URL}/` }],
    };
  },
  component: Index,
});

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
  "inline-flex items-center justify-center gap-2 border-2 border-ink bg-vermilion px-7 py-3.5 font-bold uppercase tracking-wider text-washi shadow-[4px_4px_0px_0px_var(--ink)] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_0px_var(--ink)] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:pointer-events-none disabled:opacity-60";

function StructuredData() {
  const ogImageUrl = getAbsoluteOgImageUrl();

  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        "@id": `${SITE_URL}/#profilepage`,
        url: `${SITE_URL}/`,
        name: "Gianna Palucci — Social Media Strategist & Marketer",
        inLanguage: "it-IT",
        mainEntity: { "@id": `${SITE_URL}/#person` },
      },
      {
        "@type": "Person",
        "@id": `${SITE_URL}/#person`,
        name: site.name,
        jobTitle: site.role,
        description: site.tagline,
        url: `${SITE_URL}/`,
        image: ogImageUrl,
        email: CONTACT_EMAIL,
        address: {
          "@type": "PostalAddress",
          addressLocality: "Pescara",
          addressRegion: "Abruzzo",
          addressCountry: "IT",
        },
        worksFor: {
          "@type": "Organization",
          name: "Webshop",
        },
        knowsAbout: [
          "Social Media Strategy",
          "Meta Ads",
          "Instagram Reels",
          "Content Marketing",
          "Digital Analytics",
          "Social Media Marketing",
          "Artificial Intelligence in Marketing",
          "AI Content & Strategy Workflows",
        ],
        sameAs: socialChannels.map((c) => c.href),
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: "Gianna Palucci — Portfolio",
        inLanguage: "it-IT",
        publisher: { "@id": `${SITE_URL}/#person` },
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }}
    />
  );
}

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
  className = "mb-12 md:mb-16",
}: {
  index: string;
  kicker: string;
  title: string;
  dark?: boolean;
  className?: string;
}) {
  return (
    <Reveal className={className}>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span
          className={`inline-block border px-2.5 py-0.5 font-mono text-xs font-bold tracking-widest ${
            dark ? "border-yamabuki bg-yamabuki text-ink" : "border-ink bg-yamabuki text-ink"
          }`}
        >
          [{index}]
        </span>
        <p
          className={`font-mono text-xs font-bold uppercase tracking-[0.22em] ${
            dark ? "text-washi/75" : "text-ink/75"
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
                  className="inline-flex items-center gap-1.5 py-2 text-ink underline-offset-8 decoration-vermilion decoration-2 hover:text-vermilion hover:underline"
                >
                  <span className="font-mono text-[11px] text-ink/65">0{i + 1}</span>
                  <span>{n.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <button
          type="button"
          className="-mr-2 flex h-11 w-11 items-center justify-center border-2 border-ink bg-washi text-ink transition-colors hover:bg-yamabuki lg:hidden"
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
                  className="flex items-center justify-between py-3.5 font-display text-xl font-bold text-ink"
                >
                  <span>{n.label}</span>
                  <span className="font-mono text-xs text-ink/70">[0{i + 1}]</span>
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
  const metadata = [
    { label: "BASE", value: "Pescara · Remoto" },
    { label: "FOCUS", value: "Social Strategy · Content · Meta Ads" },
    { label: "ESPERIENZA", value: "Dal 2021" },
  ];

  return (
    <section
      id="top"
      className="border-b-2 border-ink bg-ink pt-32 pb-20 text-washi md:pt-40 md:pb-24"
    >
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <Reveal>
          <div className="mb-8 flex flex-wrap items-center gap-3.5">
            <HankoStamp text="GP" size="md" />
            <div className="inline-flex items-center gap-2.5 border border-yamabuki/60 bg-yamabuki/10 px-3.5 py-1.5 font-mono text-xs font-bold uppercase tracking-widest text-yamabuki">
              <span>[00]</span>
              <span>{site.role}</span>
            </div>
          </div>

          <h1 className="max-w-4xl text-washi">
            Gianna
            <br />
            <span className="inline-block">
              Palucci
              <span className="text-vermilion" aria-hidden="true">.</span>
            </span>
            <span className="sr-only"> — {site.role}</span>
          </h1>

          <p className="mt-8 max-w-2xl border-l-4 border-yamabuki pl-5 text-xl leading-relaxed text-washi/90 md:text-2xl">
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
              className="inline-flex items-center justify-center gap-2 border-2 border-washi/40 bg-transparent px-7 py-4 text-base font-bold uppercase tracking-wider text-washi transition-colors hover:border-yamabuki hover:text-yamabuki focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-yamabuki"
            >
              Vedi i risultati
            </a>
          </div>

          <dl className="mt-16 grid gap-4 border-t border-washi/15 pt-6 font-mono text-xs uppercase tracking-wider sm:grid-cols-3 sm:gap-6">
            {metadata.map((item) => (
              <div key={item.label} className="flex flex-wrap items-baseline gap-2">
                <dt className="font-bold text-yamabuki">{item.label} //</dt>
                <dd className="text-washi/85">{item.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}

function KineticTicker() {
  const items = [
    "SOCIAL MEDIA STRATEGY",
    "REELS & SHORT-FORM CONTENT",
    "AI-POWERED WORKFLOWS",
    "META ADS PERFORMANCE",
    "CREATIVE DIRECTION",
    "DATA & ANALYTICS",
  ];
  return (
    <div
      aria-hidden="true"
      className="marquee overflow-hidden border-b-2 border-ink bg-yamabuki py-3 text-ink"
    >
      <div className="marquee-track flex w-max items-center gap-8 whitespace-nowrap font-display text-sm font-black uppercase tracking-wider md:text-base">
        {[...items, ...items].map((label, idx) => (
          <span key={idx} className="inline-flex items-center gap-8">
            <span>{label}</span>
            <span className="inline-block h-2.5 w-2.5 rotate-45 bg-ink" />
          </span>
        ))}
      </div>
    </div>
  );
}

function CardBack({
  index,
  item,
  isCounting,
  isFlipping,
  onReveal,
}: {
  index: number;
  item: ReelItem;
  isCounting: boolean;
  isFlipping: boolean;
  onReveal: (fromUserGesture?: boolean) => void;
}) {
  return (
    <div
      role="button"
      tabIndex={isFlipping ? -1 : 0}
      aria-label={`Scopri i risultati e il Reel di ${item.client}`}
      onMouseEnter={() => onReveal(false)}
      onClick={() => onReveal(true)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onReveal(true);
        }
      }}
      className={`reel-card-face reel-card-back relative flex cursor-pointer flex-col justify-between overflow-hidden border-2 border-ink bg-ink p-5 text-washi shadow-[6px_6px_0px_0px_var(--ink)] transition-transform duration-200 hover:-translate-y-1 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-yamabuki md:p-6 ${
        isFlipping ? "pointer-events-none" : ""
      }`}
    >
      <div className="flex items-center justify-between border-b border-washi/20 pb-3.5 font-mono text-[11px] font-bold uppercase tracking-widest">
        <span className="bg-yamabuki px-2 py-0.5 text-ink">CARTA 0{index + 1}</span>
        <span className="text-washi/75">CLIENTE WEBSHOP</span>
      </div>

      <div className="my-auto flex flex-col items-center justify-center border border-washi/20 bg-washi/[0.03] px-5 py-10 text-center">
        <div className="mb-5 flex items-center gap-3">
          <span className="h-0.5 w-8 bg-washi/30" />
          <HankoStamp text="GP" size="md" />
          <span className="h-0.5 w-8 bg-washi/30" />
        </div>
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-yamabuki">
          RISULTATI VERIFICATI
        </p>
        <p className="mt-2 font-display text-2xl font-black uppercase tracking-tight text-washi">
          0{index + 1} · {item.client}
        </p>
        <p className="mt-4 inline-block border border-washi/30 bg-washi/5 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-washi/90">
          PASSA IL CURSORE O TOCCA PER SCOPRIRE
        </p>
      </div>

      <div className="flex items-center justify-between border-t border-washi/20 pt-3.5 font-mono text-[10px] font-bold uppercase tracking-widest text-washi/75">
        <span>{item.funnelStage}</span>
        <span className="text-yamabuki">AUTO-REVEAL 5S</span>
      </div>

      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-1.5 overflow-hidden bg-washi/15"
      >
        <span
          className={`reel-countdown-bar block h-full w-full bg-yamabuki ${
            isCounting ? "is-counting" : ""
          }`}
        />
      </div>
    </div>
  );
}

function ReelEmbedCard({
  item,
  index,
  phase,
  isSectionInView,
  onReveal,
}: {
  item: ReelItem;
  index: number;
  phase: CardFlipPhase;
  isSectionInView: boolean;
  onReveal: (fromUserGesture?: boolean) => void;
}) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [shouldLoadEmbed, setShouldLoadEmbed] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const heroMetric = item.metrics[0];
  const secondaryMetrics = item.metrics.slice(1);
  const detailsPanelId = `reel-details-${item.id}`;

  // Richiude la tendina quando la carta torna coperta allo scroll verso il basso
  useEffect(() => {
    if (phase === "facedown") {
      setIsDetailsOpen(false);
    }
  }, [phase]);

  // Preload anticipato (350px prima della viewport) mentre la carta è ancora coperta;
  // resta montato anche dopo il reset direzionale per evitare ricaricamenti e layout shift.
  useEffect(() => {
    const node = wrapperRef.current;
    if (!node || shouldLoadEmbed) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoadEmbed(true);
          observer.disconnect();
        }
      },
      { rootMargin: "350px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [shouldLoadEmbed]);

  useEffect(() => {
    if (!shouldLoadEmbed || item.platform !== "instagram") return;

    const processInstagramEmbeds = () => {
      const win = window as unknown as {
        instgrm?: { Embeds?: { process?: () => void } };
      };
      win.instgrm?.Embeds?.process?.();
    };

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src*="instagram.com/embed.js"]'
    );

    if (existingScript) {
      processInstagramEmbeds();
    } else {
      const script = document.createElement("script");
      script.src = "https://www.instagram.com/embed.js";
      script.async = true;
      script.onload = processInstagramEmbeds;
      document.body.appendChild(script);
    }

    const retryTimer = window.setTimeout(processInstagramEmbeds, 600);
    return () => window.clearTimeout(retryTimer);
  }, [shouldLoadEmbed, item.permalink, item.platform]);

  const cardStateClass =
    phase === "revealed"
      ? "is-revealed"
      : phase === "flipping"
        ? "is-flipping"
        : "is-facedown";

  return (
    <div className="reel-card-stage">
      <div className={`reel-card-3d relative ${cardStateClass}`}>
        {phase !== "revealed" && (
          <CardBack
            index={index}
            item={item}
            isCounting={isSectionInView && phase === "facedown"}
            isFlipping={phase === "flipping"}
            onReveal={onReveal}
          />
        )}

        <article
          className={`reel-card-face reel-card-front flex flex-col border-2 border-ink bg-white p-4 text-ink shadow-[6px_6px_0px_0px_var(--ink)] md:p-5 ${
            phase === "facedown" ? "is-facedown-front" : ""
          }`}
        >
          <div className="mb-3 flex items-center justify-between gap-2 border-b border-ink/20 pb-2.5">
            <span className="truncate font-mono text-[11px] font-bold uppercase tracking-wider text-ink">
              {item.client}
            </span>
            <span className="shrink-0 border border-ink/25 bg-washi px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-ink/80">
              {item.funnelStage}
            </span>
          </div>

          <div
            ref={wrapperRef}
            className="mx-auto min-h-[480px] w-full max-w-[360px] overflow-hidden border-2 border-ink bg-white"
          >
            {item.platform === "facebook" ? (
              shouldLoadEmbed ? (
                <iframe
                  src={`https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(
                    item.permalink.split("?")[0] ?? item.permalink
                  )}&show_text=false&width=360`}
                  title={`${item.title} — ${item.client}`}
                  loading="lazy"
                  allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                  allowFullScreen
                  className="h-[480px] w-full border-0 bg-ink"
                />
              ) : (
                <div className="flex min-h-[480px] flex-col justify-between bg-ink p-6 text-washi">
                  <span className="font-mono text-xs font-bold uppercase tracking-widest text-yamabuki">
                    0{index + 1} · FACEBOOK REEL
                  </span>
                  <div className="my-auto py-4">
                    <p className="font-display text-xl font-black text-washi">{item.title}</p>
                    <p className="mt-2 text-xs leading-relaxed text-washi/80">{item.summary}</p>
                  </div>
                  <a
                    href={item.permalink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 border-2 border-yamabuki bg-yamabuki px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-ink"
                  >
                    Guarda su Facebook <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </a>
                </div>
              )
            ) : (
              <blockquote
                className="instagram-media"
                data-instgrm-permalink={item.permalink}
                data-instgrm-version="14"
                style={{
                  background: "#FFF",
                  border: 0,
                  margin: 0,
                  padding: 0,
                  width: "100%",
                  minWidth: "326px",
                }}
              >
                <div className="flex min-h-[480px] flex-col justify-between bg-ink p-6 text-washi">
                  <span className="font-mono text-xs font-bold uppercase tracking-widest text-yamabuki">
                    0{index + 1} · INSTAGRAM REEL
                  </span>
                  <div className="my-auto py-4">
                    <p className="font-display text-xl font-black text-washi">{item.title}</p>
                    <p className="mt-2 text-xs leading-relaxed text-washi/80">{item.summary}</p>
                  </div>
                  <a
                    href={item.permalink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 border-2 border-yamabuki bg-yamabuki px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-ink"
                  >
                    Guarda su Instagram <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </a>
                </div>
              </blockquote>
            )}
          </div>

          <div className="mx-auto mt-2 flex w-full max-w-[360px] items-center justify-between font-mono text-[11px] text-ink/75">
            <span>{item.handle}</span>
            <a
              href={item.permalink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-bold text-ink underline decoration-ink/35 underline-offset-4 transition-colors hover:text-vermilion hover:decoration-vermilion"
            >
              Apri su {item.platform === "facebook" ? "Facebook" : "Instagram"}{" "}
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </a>
          </div>

          <div className="mt-3 border-t-2 border-ink pt-3">
            <p className="truncate font-mono text-[10px] font-bold uppercase tracking-wider text-ink/65">
              Cliente {item.agency} · {item.objective}
            </p>
            <h3 className="mt-1 font-display text-lg font-black leading-snug text-ink">
              {item.title}
            </h3>

            {/* 1 KPI Hero sempre visibile con verde calibrato WCAG AA */}
            {heroMetric && (
              <div className="mt-3 flex items-baseline justify-between gap-3 border-y border-ink/20 py-2.5">
                <div className="min-w-0">
                  <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink">
                    {heroMetric.label}
                  </p>
                  <p className="truncate text-xs text-ink/70">{heroMetric.detail}</p>
                </div>
                <span className="shrink-0 font-display text-2xl font-black tabular-nums text-jade">
                  {heroMetric.value}
                </span>
              </div>
            )}

            {/* Trigger a tendina per dettagli secondari e fonte */}
            <button
              type="button"
              aria-expanded={isDetailsOpen}
              aria-controls={detailsPanelId}
              onClick={() => setIsDetailsOpen((prev) => !prev)}
              className="mt-2 flex w-full items-center justify-between py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-ink/75 transition-colors hover:text-ink focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              <span>{isDetailsOpen ? "Chiudi dettagli" : "Dettagli & fonte"}</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-200 ${
                  isDetailsOpen ? "rotate-180" : ""
                }`}
                aria-hidden
              />
            </button>

            {/* Pannello espandibile sempre presente nel DOM per SEO e screen reader */}
            <div
              id={detailsPanelId}
              hidden={!isDetailsOpen}
              className="mt-2 border-t border-ink/15 pt-2.5"
            >
              {secondaryMetrics.length > 0 && (
                <dl className="divide-y divide-ink/15">
                  {secondaryMetrics.map((m, idx) => (
                    <div
                      key={idx}
                      className="flex items-baseline justify-between gap-3 py-2 first:pt-0"
                    >
                      <div className="min-w-0">
                        <dt className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink">
                          {m.label}
                        </dt>
                        <dd className="text-xs text-ink/70">{m.detail}</dd>
                      </div>
                      <span className="shrink-0 font-display text-xl font-black tabular-nums text-jade">
                        {m.value}
                      </span>
                    </div>
                  ))}
                </dl>
              )}

              <p className="mt-2.5 border-t border-ink/15 pt-2 font-mono text-[10px] leading-relaxed text-ink/70">
                Fonte: {item.source}
              </p>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}

function Results() {
  const deckGridRef = useRef<HTMLDivElement | null>(null);
  const flipTimersRef = useRef<number[]>([]);
  const [isSectionInView, setIsSectionInView] = useState(false);
  const [showAudioDebug, setShowAudioDebug] = useState(false);
  const [cardPhases, setCardPhases] = useState<CardFlipPhase[]>(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return reels.map(() => (prefersReduced ? "revealed" : "facedown"));
  });

  // Nasconde automaticamente eventuali card Meta Ads ancora con segnaposto [SCRIVI QUI...]
  const configuredAds = ads.filter(
    (ad) => !ad.client.includes("[SCRIVI QUI") && !ad.summary.includes("[SCRIVI QUI")
  );

  // Stato modale smartphone 3D per le campagne Meta Ads
  const [activeAdIndex, setActiveAdIndex] = useState<number | null>(null);
  const [adPhase, setAdPhase] = useState<"closed" | "opening" | "open" | "closing">("closed");
  const [adOrigin, setAdOrigin] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const adScrollRef = useRef<HTMLDivElement | null>(null);
  const adCardRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const activeAd = activeAdIndex !== null ? configuredAds[activeAdIndex] : null;
  const isAdAnimating3D = adPhase === "opening" || adPhase === "closing";

  const cardPhasesRef = useRef<CardFlipPhase[]>(cardPhases);
  cardPhasesRef.current = cardPhases;

  // Attiva pannello telemetria solo se presente ?debug-audio=1 nell'URL
  useEffect(() => {
    const enabled = isAudioDebugQueryEnabled();
    setShowAudioDebug(enabled);
    if (enabled) {
      void preloadRawSwooshBytes();
    }
  }, []);

  // Listener globali invisibili in fase di cattura (sblocco sincrono Safari/iOS) + visibilitychange
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const addOpts: AddEventListenerOptions = { capture: true, passive: true };
    const removeOpts: EventListenerOptions = { capture: true };
    const gestureEvents = ["pointerdown", "mousedown", "touchstart", "click", "keydown"] as const;
    let listenersAttached = false;

    const removeGestureListeners = () => {
      if (!listenersAttached) return;
      listenersAttached = false;
      gestureEvents.forEach((evt) => {
        window.removeEventListener(evt, handleUserGesture, removeOpts);
      });
    };

    const attachGestureListeners = () => {
      if (listenersAttached) return;
      listenersAttached = true;
      gestureEvents.forEach((evt) => {
        window.addEventListener(evt, handleUserGesture, addOpts);
      });
    };

    const handleUserGesture = () => {
      void unlockCardAudioSync().then((isRunning) => {
        if (isRunning) {
          removeGestureListeners();
        }
      });
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState !== "visible") return;
      if (sharedAudioContext && sharedAudioContext.state !== "running") {
        attachGestureListeners();
        void sharedAudioContext
          .resume()
          .then(() => {
            if (sharedAudioContext?.state === "running") {
              removeGestureListeners();
            }
            emitAudioDebug();
          })
          .catch(() => emitAudioDebug());
      }
    };

    attachGestureListeners();
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      removeGestureListeners();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  // Funzione idempotente: svela la singola carta Reel solo se è ancora "facedown"
  const revealCard = (idx: number, fromUserGesture = false) => {
    if (cardPhasesRef.current[idx] !== "facedown") return;

    playCardSwoosh(idx, fromUserGesture);

    const next = [...cardPhasesRef.current];
    next[idx] = "flipping";
    cardPhasesRef.current = next;
    setCardPhases(next);

    const settleTimer = window.setTimeout(() => {
      setCardPhases((prev) =>
        prev.map((phase, i) => (i === idx ? "revealed" : phase))
      );
    }, 780);

    flipTimersRef.current.push(settleTimer);
  };

  useEffect(() => {
    return () => {
      flipTimersRef.current.forEach((id) => window.clearTimeout(id));
      flipTimersRef.current = [];
    };
  }, []);

  // Pre-fetch audio (350px) + Observer A (Ingresso & Countdown 5s) + Observer B (Reset direzionale verso il basso)
  useEffect(() => {
    const gridNode = deckGridRef.current;
    if (!gridNode) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCardPhases(reels.map(() => "revealed"));
      return;
    }

    const audioPreloadObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          void preloadRawSwooshBytes();
          audioPreloadObserver.disconnect();
        }
      },
      { rootMargin: "350px 0px" }
    );

    const observerA = new IntersectionObserver(
      (entries) => {
        const inView = entries.some((entry) => entry.isIntersecting);
        setIsSectionInView(inView);
      },
      { rootMargin: "-20% 0px -20% 0px", threshold: 0.05 }
    );

    const observerB = new IntersectionObserver(
      (entries) => {
        const latestEntry = entries[entries.length - 1];
        if (!latestEntry) return;

        // Reset solo quando l'intera griglia è uscita completamente SOPRA la viewport (scroll verso il basso)
        if (!latestEntry.isIntersecting && latestEntry.boundingClientRect.bottom < 0) {
          flipTimersRef.current.forEach((id) => window.clearTimeout(id));
          flipTimersRef.current = [];

          if (cardPhasesRef.current.some((phase) => phase !== "facedown")) {
            const resetPhases: CardFlipPhase[] = reels.map(() => "facedown");
            cardPhasesRef.current = resetPhases;
            setCardPhases(resetPhases);
          }
          setIsSectionInView(false);
        }
      },
      { rootMargin: "80px 0px 80px 0px", threshold: 0 }
    );

    audioPreloadObserver.observe(gridNode);
    observerA.observe(gridNode);
    observerB.observe(gridNode);

    return () => {
      audioPreloadObserver.disconnect();
      observerA.disconnect();
      observerB.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!isSectionInView) return;
    if (!cardPhasesRef.current.some((phase) => phase === "facedown")) return;

    const autoRevealTimer = window.setTimeout(() => {
      const remainingIndices = cardPhasesRef.current
        .map((phase, idx) => (phase === "facedown" ? idx : -1))
        .filter((idx) => idx !== -1);

      remainingIndices.forEach((cardIdx, staggerPos) => {
        const staggerTimer = window.setTimeout(() => {
          revealCard(cardIdx, false);
        }, staggerPos * 220);
        flipTimersRef.current.push(staggerTimer);
      });
    }, 5000);

    return () => window.clearTimeout(autoRevealTimer);
  }, [isSectionInView]);

  // Gestione modale smartphone 3D per le campagne Meta Ads
  const updateAdOrigin = (el: HTMLElement | null) => {
    if (!el) {
      setAdOrigin({ x: 0, y: 0 });
      return;
    }
    const rect = el.getBoundingClientRect();
    const x = Math.round(rect.left + rect.width / 2 - window.innerWidth / 2);
    const y = Math.round(rect.top + rect.height / 2 - window.innerHeight / 2);
    setAdOrigin({ x, y });
  };

  const openAd = (index: number, triggerEl: HTMLElement | null) => {
    updateAdOrigin(triggerEl);
    setActiveAdIndex(index);
    setAdPhase("opening");
  };

  const switchAd = (nextIndex: number) => {
    updateAdOrigin(adCardRefs.current[nextIndex] ?? null);
    setActiveAdIndex(nextIndex);
  };

  const closeAd = () => {
    if (adPhase === "closing" || adPhase === "closed") return;
    if (activeAdIndex !== null) {
      updateAdOrigin(adCardRefs.current[activeAdIndex] ?? null);
    }
    setAdPhase("closing");
  };

  useEffect(() => {
    if (adPhase === "opening") {
      const timer = window.setTimeout(() => setAdPhase("open"), 730);
      return () => window.clearTimeout(timer);
    }
    if (adPhase === "closing") {
      const timer = window.setTimeout(() => {
        setAdPhase("closed");
        setActiveAdIndex(null);
      }, 530);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [adPhase]);

  useEffect(() => {
    if (adPhase === "closed" || activeAdIndex === null || configuredAds.length === 0) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeAd();
      } else if (e.key === "ArrowRight" && adPhase === "open") {
        switchAd((activeAdIndex + 1) % configuredAds.length);
      } else if (e.key === "ArrowLeft" && adPhase === "open") {
        switchAd((activeAdIndex - 1 + configuredAds.length) % configuredAds.length);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [adPhase, activeAdIndex, configuredAds.length]);

  useEffect(() => {
    if (adScrollRef.current) {
      adScrollRef.current.scrollTop = 0;
    }
  }, [activeAdIndex]);

  const handleAdContactJump = () => {
    setAdPhase("closed");
    setActiveAdIndex(null);
    setTimeout(() => {
      document.getElementById("contatti")?.scrollIntoView({ behavior: "smooth" });
    }, 80);
  };

  return (
    <section id="risultati" className="border-b-2 border-ink bg-washi py-24 text-ink md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionTitle
          index="01"
          kicker="Numeri che parlano"
          title="Contenuti verticali, risultati misurabili."
        />

        <div ref={deckGridRef} className="grid items-start gap-8 lg:grid-cols-3">
          {reels.map((item, i) => (
            <ReelEmbedCard
              key={item.id}
              item={item}
              index={i}
              phase={cardPhases[i] ?? "revealed"}
              isSectionInView={isSectionInView}
              onReveal={(fromUserGesture) => revealCard(i, fromUserGesture)}
            />
          ))}
        </div>

        {configuredAds.length > 0 && (
          <div className="mt-16 border-t-2 border-ink pt-12 md:mt-20">
            <Reveal>
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-ink/75">
                {adsSection.kicker}
              </p>
              <h3 className="mt-2 font-display text-2xl font-black leading-tight text-ink md:text-3xl">
                {adsSection.title}
              </h3>
            </Reveal>

            <div className="mt-8 grid gap-8 lg:grid-cols-3">
              {configuredAds.map((ad, i) => (
                <Reveal key={ad.id} delay={i * 120} className="h-full min-w-0">
                  <article className="h-full min-w-0">
                    <button
                      ref={(el) => {
                        adCardRefs.current[i] = el;
                      }}
                      type="button"
                      onClick={(e) => openAd(i, e.currentTarget)}
                      className="group flex h-full w-full flex-col justify-between border-2 border-ink bg-white p-6 text-left shadow-[6px_6px_0px_0px_var(--ink)] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[8px_8px_0px_0px_var(--ink)] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink md:p-7"
                    >
                      <div className="w-full min-w-0">
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-ink/20 pb-3">
                          <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink/75">
                            {adsSection.attribution}
                          </span>
                          <span className="font-mono text-xs font-bold text-ink/65">
                            0{i + 1}
                          </span>
                        </div>

                        <p className="break-words font-mono text-xs font-bold uppercase tracking-wider text-ink">
                          {ad.client}
                        </p>
                        <h4 className="mt-2 font-display text-xl font-black leading-snug text-ink md:text-2xl">
                          {ad.title}
                        </h4>
                        <p className="mt-4 line-clamp-3 break-words text-sm leading-relaxed text-ink/85">
                          {ad.summary}
                        </p>
                      </div>

                      <div className="mt-6 flex w-full items-center justify-between gap-3 border-t border-ink/15 pt-4">
                        <span className="truncate font-mono text-[11px] font-bold uppercase text-ink/65">
                          Meta Ad Library
                        </span>
                        <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-ink group-hover:text-vermilion group-hover:underline">
                          Apri campagna <ArrowUpRight className="h-4 w-4" aria-hidden />
                        </span>
                      </div>
                    </button>

                    {/* Contenuto completo sempre presente nel DOM per indicizzazione SEO e screen reader */}
                    <div className="sr-only">
                      <p>
                        {adsSection.attribution} · {ad.client}
                      </p>
                      <h4>{ad.title}</h4>
                      <p>{ad.summary}</p>
                      <p>{ad.verification}</p>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        )}
      </div>

      {showAudioDebug && <AudioDebugPanel />}

      {/* MODALE FLIP 3D + SCOCCA SMARTPHONE PER CAMPAGNE META ADS */}
      {adPhase !== "closed" && activeAd && activeAdIndex !== null && (
        <div
          ref={(el) => {
            if (el) {
              el.style.setProperty("--origin-x", `${adOrigin.x}px`);
              el.style.setProperty("--origin-y", `${adOrigin.y}px`);
            }
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="phone-ad-title"
          onClick={closeAd}
          className={`case-flip-stage fixed inset-0 z-50 flex items-center justify-center bg-ink/85 p-4 backdrop-blur-xs sm:p-6 ${
            adPhase === "closing" ? "case-backdrop-out" : "case-backdrop-in"
          }`}
        >
          <div
            data-phone-shell
            onClick={(e) => e.stopPropagation()}
            className={`relative h-[min(84dvh,740px)] w-full max-w-[355px] sm:h-[min(85vh,780px)] sm:max-w-[395px] ${
              isAdAnimating3D ? "case-flip-card pointer-events-none" : ""
            } ${adPhase === "opening" ? "case-flip-opening" : ""} ${
              adPhase === "closing" ? "case-flip-closing" : ""
            }`}
          >
            {isAdAnimating3D && (
              <div
                aria-hidden="true"
                className="case-flip-face case-flip-front absolute inset-0 flex flex-col justify-between rounded-[36px] border-[4px] border-ink bg-washi p-6 text-ink shadow-[10px_10px_0px_0px_var(--ink)] sm:rounded-[40px] sm:p-7"
              >
                <div className="flex items-center justify-between border-b-2 border-ink pb-4">
                  <span className="border border-ink bg-yamabuki px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-widest text-ink">
                    [AD 0{activeAdIndex + 1}]
                  </span>
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink/75">
                    PAID MEDIA
                  </span>
                </div>

                <div className="my-auto py-6">
                  <p className="font-mono text-xs font-bold uppercase tracking-widest text-ink/70">
                    {adsSection.attribution} · {activeAd.client}
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-black leading-tight text-ink sm:text-3xl">
                    {activeAd.title}
                  </h3>
                </div>

                <div className="border-t-2 border-ink pt-4 font-mono text-[11px] font-bold uppercase tracking-wider text-ink/80 sm:text-xs">
                  Social Media Strategist @ Webshop Pescara
                </div>
              </div>
            )}

            <div
              className={`flex h-full w-full flex-col overflow-hidden rounded-[36px] border-[4px] border-ink bg-ink p-2 shadow-[10px_10px_0px_0px_var(--ink)] sm:rounded-[40px] sm:p-2.5 ${
                isAdAnimating3D ? "case-flip-face case-flip-back" : ""
              }`}
            >
              <div className="flex flex-1 flex-col overflow-hidden rounded-[28px] border-2 border-ink bg-washi text-ink sm:rounded-[30px]">
                <div className="flex shrink-0 select-none items-center justify-between bg-ink px-5 pt-2 pb-1.5 font-mono text-[10px] font-bold text-washi sm:px-6 sm:pt-2.5 sm:pb-2 sm:text-[11px]">
                  <span>9:41</span>
                  <div className="h-3.5 w-20 rounded-full border border-washi/20 bg-black sm:h-4 sm:w-24" />
                  <span>5G · 100%</span>
                </div>

                <header className="flex shrink-0 items-center justify-between gap-2.5 border-b-2 border-ink bg-washi px-3.5 py-2.5 sm:gap-3 sm:px-4 sm:py-3">
                  <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center border-2 border-ink bg-yamabuki font-display text-xs font-black text-ink sm:h-9 sm:w-9">
                      0{activeAdIndex + 1}
                    </span>
                    <div className="min-w-0">
                      <p
                        id="phone-ad-title"
                        className="truncate font-display text-xs font-black text-ink sm:text-sm"
                      >
                        {activeAd.client}
                      </p>
                      <p className="mt-0.5 font-mono text-[9px] font-bold uppercase text-ink/70 sm:text-[10px]">
                        {adsSection.attribution} · Meta Ad Library
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                    <span className="font-mono text-[10px] font-bold text-ink/65 sm:text-[11px]">
                      0{activeAdIndex + 1}/0{configuredAds.length}
                    </span>
                    <button
                      type="button"
                      onClick={closeAd}
                      aria-label="Chiudi dettagli campagna"
                      className="flex h-8 w-8 items-center justify-center border-2 border-ink bg-washi text-ink transition-colors hover:bg-yamabuki"
                    >
                      <X className="h-4 w-4" aria-hidden />
                    </button>
                  </div>
                </header>

                <div
                  ref={adScrollRef}
                  className="flex-1 space-y-3.5 overflow-y-auto overscroll-contain bg-washi p-3.5 sm:space-y-4 sm:p-4"
                >
                  <div className="case-feed-item border-2 border-ink bg-ink p-3.5 text-washi sm:p-4">
                    <span className="inline-block bg-yamabuki px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-ink">
                      PAID MEDIA // META ADS
                    </span>
                    <h4 className="mt-2 font-display text-base font-black leading-snug text-washi sm:text-lg">
                      {activeAd.title}
                    </h4>
                  </div>

                  <div className="case-feed-item border-2 border-ink bg-white p-3.5 sm:p-4">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-ink/70">
                      [01 // OBIETTIVO &amp; ANGOLO CREATIVO]
                    </p>
                    <p className="mt-1.5 break-words text-xs leading-relaxed text-ink/90 sm:text-sm">
                      {activeAd.summary}
                    </p>
                  </div>

                  <div className="case-feed-item border-2 border-ink bg-muted p-3.5 sm:p-4">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-ink">
                      [02 // VERIFICA PUBBLICA META]
                    </p>
                    <p className="mt-1.5 break-words font-mono text-xs leading-relaxed text-ink/85">
                      {activeAd.verification}
                    </p>
                    <Button
                      asChild
                      variant="secondary"
                      className="mt-3.5 h-auto w-full rounded-none border-2 border-ink bg-white px-3 py-2.5 whitespace-normal text-left font-mono text-xs font-bold leading-relaxed text-ink hover:bg-yamabuki"
                    >
                      <a href={activeAd.url} target="_blank" rel="noopener noreferrer">
                        <span>{adsSection.action}</span>
                        <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden />
                      </a>
                    </Button>
                  </div>
                </div>

                <footer className="shrink-0 space-y-2 border-t-2 border-ink bg-washi px-3.5 py-2.5 sm:px-4 sm:py-3">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        switchAd((activeAdIndex - 1 + configuredAds.length) % configuredAds.length)
                      }
                      className="flex-1 border-2 border-ink bg-white py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-ink transition-colors hover:bg-yamabuki sm:text-[11px]"
                    >
                      ← Precedente
                    </button>
                    <button
                      type="button"
                      onClick={() => switchAd((activeAdIndex + 1) % configuredAds.length)}
                      className="flex-1 border-2 border-ink bg-white py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-ink transition-colors hover:bg-yamabuki sm:text-[11px]"
                    >
                      Successivo →
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleAdContactJump}
                    className="flex w-full items-center justify-center gap-1.5 border-2 border-ink bg-vermilion py-2 font-mono text-[11px] font-bold uppercase tracking-wider text-washi shadow-[3px_3px_0px_0px_var(--ink)] transition-transform hover:-translate-y-0.5 sm:py-2.5 sm:text-xs"
                  >
                    Parliamo del tuo progetto <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </button>
                </footer>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function About() {
  return (
    <section id="chi-sono" className="border-b-2 border-ink bg-muted py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        {/* Fascia 1: Presentazione editoriale bilanciata */}
        <div className="grid items-center gap-10 md:grid-cols-12 lg:gap-12">
          <div className="md:col-span-5">
            <Reveal>
              <div className="relative border-2 border-ink bg-washi p-3 shadow-[6px_6px_0px_0px_var(--ink)]">
                <img
                  src={portraitImg}
                  alt="Ritratto professionale di Gianna Palucci, Social Media Strategist e Marketer"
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
            <SectionTitle
              index="02"
              kicker="Chi sono"
              title="Strategia, creatività, dati."
              className="mb-6 md:mb-8"
            />
            <Reveal delay={80}>
              <p className="text-lg leading-relaxed text-ink/90">{site.bio}</p>
            </Reveal>
          </div>
        </div>

        {/* Fascia 2: Credenziali — Bento Grid coordinata su base ink/washi (zero blocchi cobalto/gialli pieni) */}
        <div className="mt-12 grid gap-6 md:mt-16 lg:grid-cols-12 lg:items-stretch">
          <div className="flex flex-col gap-6 lg:col-span-6">
            <Reveal delay={80}>
              <div className="border-2 border-ink border-l-4 border-l-yamabuki bg-ink p-6 text-washi shadow-[6px_6px_0px_0px_var(--ink)] md:p-7">
                <p className="mb-4 font-mono text-xs font-bold uppercase tracking-wider text-yamabuki">
                  {continuousTraining.label}
                </p>
                <ul className="divide-y divide-washi/15">
                  {continuousTraining.items.map((item) => (
                    <li key={item.topic} className="py-3.5 first:pt-0 last:pb-0">
                      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-yamabuki">
                          {item.topic}
                        </span>
                        {item.year && (
                          <span className="font-mono text-xs font-bold tabular-nums text-washi/80">
                            {item.year}
                          </span>
                        )}
                      </div>
                      <p className="text-sm leading-relaxed text-washi/90 md:text-base">
                        {item.introduction}
                        <strong className="font-bold text-washi">{item.trainer}</strong>
                        {item.description}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            <Reveal delay={160} className="flex flex-1 flex-col">
              <div className="flex flex-1 flex-col border-2 border-ink bg-washi p-6 text-ink shadow-[6px_6px_0px_0px_var(--ink)] md:p-7">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-ink/20 pb-4">
                  <h3 className="flex items-center gap-2.5 text-xl font-black uppercase tracking-tight md:text-2xl">
                    <GraduationCap className="h-6 w-6 text-ink" aria-hidden /> Formazione Accademica
                  </h3>
                  <span className="border border-ink bg-yamabuki/45 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest text-ink">
                    UNIVERSITÀ
                  </span>
                </div>
                <ul className="divide-y divide-ink/15">
                  {education.map((e) => (
                    <li key={e.title} className="py-3.5 first:pt-0 last:pb-0">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="font-bold text-ink">{e.title}</p>
                        {e.year && (
                          <span className="font-mono text-xs font-bold tabular-nums text-ink/75">
                            {e.year}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-sm text-ink/75">{e.school}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-6">
            <Reveal delay={120} className="h-full">
              <div className="flex h-full flex-col border-2 border-ink bg-washi p-6 text-ink shadow-[6px_6px_0px_0px_var(--ink)] md:p-7">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-ink/20 pb-4">
                  <h3 className="flex items-center gap-2.5 text-xl font-black uppercase tracking-tight md:text-2xl">
                    <Award className="h-6 w-6 text-ink" aria-hidden /> Certificazioni &amp; Attestati
                  </h3>
                  <a
                    href={certificationsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Verifica tutte le certificazioni di Gianna Palucci su LinkedIn"
                    className="inline-flex items-center gap-1.5 border-2 border-ink bg-white px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider text-ink transition-colors hover:bg-yamabuki focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  >
                    Verifica su LinkedIn <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </a>
                </div>

                {certifications.length > 0 ? (
                  <ul className="flex flex-1 flex-col divide-y divide-ink/15">
                    {certifications.map((c) => (
                      <li
                        key={`${c.title}-${c.issuer}`}
                        className="flex flex-1 flex-col justify-center py-4 first:pt-0 last:pb-0"
                      >
                        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-4">
                          {c.url ? (
                            <a
                              href={c.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-w-0 items-baseline gap-1 font-bold text-ink underline-offset-4 hover:text-vermilion hover:underline"
                            >
                              <span>{c.title}</span>
                              <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden />
                            </a>
                          ) : (
                            <p className="font-bold text-ink">{c.title}</p>
                          )}
                          {c.year && (
                            <span className="font-mono text-xs font-bold tabular-nums text-ink/75">
                              {c.year}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 font-mono text-[11px] font-bold uppercase tracking-wider text-ink/65">
                          {c.issuer}
                        </p>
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
      </div>
    </section>
  );
}

function Cases() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [phase, setPhase] = useState<"closed" | "opening" | "open" | "closing">("closed");
  const [origin, setOrigin] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const active = activeIndex !== null ? caseStudies[activeIndex] : null;
  const isAnimating3D = phase === "opening" || phase === "closing";

  const updateOriginFromElement = (el: HTMLElement | null) => {
    if (!el) {
      setOrigin({ x: 0, y: 0 });
      return;
    }
    const rect = el.getBoundingClientRect();
    const x = Math.round(rect.left + rect.width / 2 - window.innerWidth / 2);
    const y = Math.round(rect.top + rect.height / 2 - window.innerHeight / 2);
    setOrigin({ x, y });
  };

  const openCase = (index: number, triggerEl: HTMLElement | null) => {
    updateOriginFromElement(triggerEl);
    setActiveIndex(index);
    setPhase("opening");
  };

  const switchCase = (nextIndex: number) => {
    updateOriginFromElement(cardRefs.current[nextIndex] ?? null);
    setActiveIndex(nextIndex);
  };

  const closeCase = () => {
    if (phase === "closing" || phase === "closed") return;
    if (activeIndex !== null) {
      updateOriginFromElement(cardRefs.current[activeIndex] ?? null);
    }
    setPhase("closing");
  };

  useEffect(() => {
    if (phase === "opening") {
      const timer = window.setTimeout(() => setPhase("open"), 730);
      return () => window.clearTimeout(timer);
    }
    if (phase === "closing") {
      const timer = window.setTimeout(() => {
        setPhase("closed");
        setActiveIndex(null);
      }, 530);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [phase]);

  useEffect(() => {
    if (phase === "closed" || activeIndex === null) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeCase();
      } else if (e.key === "ArrowRight" && phase === "open") {
        switchCase((activeIndex + 1) % caseStudies.length);
      } else if (e.key === "ArrowLeft" && phase === "open") {
        switchCase((activeIndex - 1 + caseStudies.length) % caseStudies.length);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [phase, activeIndex]);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [activeIndex]);

  const handleContactJump = () => {
    setPhase("closed");
    setActiveIndex(null);
    setTimeout(() => {
      document.getElementById("contatti")?.scrollIntoView({ behavior: "smooth" });
    }, 80);
  };

  return (
    <section id="casi-studio" className="border-b-2 border-ink bg-washi py-24 text-ink md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionTitle index="03" kicker="Casi studio" title="Progetti, dall'idea al risultato." />

        <div className="grid gap-8 sm:grid-cols-2">
          {caseStudies.map((c, i) => (
            <Reveal
              key={c.id}
              delay={(i % 2) * 120}
              className={i === 0 ? "sm:col-span-2" : ""}
            >
              <article className="h-full">
                <button
                  ref={(el) => {
                    cardRefs.current[i] = el;
                  }}
                  type="button"
                  onClick={(e) => openCase(i, e.currentTarget)}
                  className="group flex h-full w-full flex-col justify-between border-2 border-ink bg-white p-6 text-left shadow-[6px_6px_0px_0px_var(--ink)] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[8px_8px_0px_0px_var(--ink)] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink md:p-7"
                >
                  <div>
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-ink/20 pb-3">
                      <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink/75">
                        0{i + 1} · {c.sector}
                      </span>
                      <span className="border border-ink/30 bg-yamabuki/35 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-ink">
                        {c.perimeter}
                      </span>
                    </div>

                    <h3 className="font-display text-2xl font-black text-ink md:text-3xl">
                      {c.client}
                    </h3>
                    <p className="mt-1 font-mono text-[11px] font-bold uppercase tracking-wider text-ink/65">
                      Cliente Webshop · Social Media Strategist @ Webshop Pescara
                    </p>
                    <p className="mt-2 text-base font-bold text-ink">{c.title}</p>

                    <p className="mt-4 text-sm leading-relaxed text-ink/85">
                      <span className="font-bold text-ink">Obiettivo:</span> {c.goal}
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink/85">
                      <span className="font-bold text-ink">Risultato:</span> {c.result}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between gap-4 border-t border-ink/15 pt-4">
                    <span className="font-mono text-xs font-bold text-ink/65">{c.handle}</span>
                    <span className="inline-flex items-center gap-1.5 font-mono text-sm font-bold uppercase tracking-wider text-ink transition-colors group-hover:text-vermilion group-hover:underline">
                      Leggi il caso <ArrowUpRight className="h-4 w-4" aria-hidden />
                    </span>
                  </div>
                </button>

                {/* Dettagli completi del caso studio sempre presenti nel DOM per indicizzazione SEO e screen reader */}
                <div className="sr-only">
                  <p>Cliente Webshop · {c.client}. Social Media Strategist @ Webshop Pescara.</p>
                  <h4>
                    {c.client} — {c.title} ({c.sector}, {c.perimeter})
                  </h4>
                  <p>Obiettivo: {c.goal}</p>
                  <p>Strategia applicata: {c.strategy}</p>
                  <p>Risultato: {c.result}</p>
                  <ul>
                    {c.results.map((r, idx) => (
                      <li key={idx}>{r}</li>
                    ))}
                  </ul>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>

      {/* MODALE FLIP 3D + SCOCCA SMARTPHONE VISIBILE ANCHE SU MOBILE */}
      {phase !== "closed" && active && activeIndex !== null && (
        <div
          ref={(el) => {
            if (el) {
              el.style.setProperty("--origin-x", `${origin.x}px`);
              el.style.setProperty("--origin-y", `${origin.y}px`);
            }
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="phone-case-title"
          onClick={closeCase}
          className={`case-flip-stage fixed inset-0 z-50 flex items-center justify-center bg-ink/85 p-4 backdrop-blur-xs sm:p-6 ${
            phase === "closing" ? "case-backdrop-out" : "case-backdrop-in"
          }`}
        >
          <div
            data-phone-shell
            onClick={(e) => e.stopPropagation()}
            className={`relative h-[min(84dvh,740px)] w-full max-w-[355px] sm:h-[min(85vh,780px)] sm:max-w-[395px] ${
              isAnimating3D ? "case-flip-card pointer-events-none" : ""
            } ${phase === "opening" ? "case-flip-opening" : ""} ${
              phase === "closing" ? "case-flip-closing" : ""
            }`}
          >
            {isAnimating3D && (
              <div
                aria-hidden="true"
                className="case-flip-face case-flip-front absolute inset-0 flex flex-col justify-between rounded-[36px] border-[4px] border-ink bg-washi p-6 text-ink shadow-[10px_10px_0px_0px_var(--ink)] sm:rounded-[40px] sm:p-7"
              >
                <div className="flex items-center justify-between border-b-2 border-ink pb-4">
                  <span className="border border-ink bg-yamabuki px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-widest text-ink">
                    [CASE 0{activeIndex + 1}]
                  </span>
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink/75">
                    {active.perimeter}
                  </span>
                </div>

                <div className="my-auto py-6">
                  <p className="font-mono text-xs font-bold uppercase tracking-widest text-ink/70">
                    CLIENTE WEBSHOP · {active.sector}
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-black leading-tight text-ink sm:text-3xl">
                    {active.client}
                  </h3>
                  <p className="mt-3 text-sm font-bold leading-snug text-ink/90 sm:text-base">
                    {active.title}
                  </p>
                </div>

                <div className="border-t-2 border-ink pt-4 font-mono text-[11px] font-bold uppercase tracking-wider text-ink/80 sm:text-xs">
                  Social Media Strategist @ Webshop Pescara
                </div>
              </div>
            )}

            <div
              className={`flex h-full w-full flex-col overflow-hidden rounded-[36px] border-[4px] border-ink bg-ink p-2 shadow-[10px_10px_0px_0px_var(--ink)] sm:rounded-[40px] sm:p-2.5 ${
                isAnimating3D ? "case-flip-face case-flip-back" : ""
              }`}
            >
              <div className="flex flex-1 flex-col overflow-hidden rounded-[28px] border-2 border-ink bg-washi text-ink sm:rounded-[30px]">
                <div className="flex shrink-0 select-none items-center justify-between bg-ink px-5 pt-2 pb-1.5 font-mono text-[10px] font-bold text-washi sm:px-6 sm:pt-2.5 sm:pb-2 sm:text-[11px]">
                  <span>9:41</span>
                  <div className="h-3.5 w-20 rounded-full border border-washi/20 bg-black sm:h-4 sm:w-24" />
                  <span>5G · 100%</span>
                </div>

                <header className="flex shrink-0 items-center justify-between gap-2.5 border-b-2 border-ink bg-washi px-3.5 py-2.5 sm:gap-3 sm:px-4 sm:py-3">
                  <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center border-2 border-ink bg-yamabuki font-display text-xs font-black text-ink sm:h-9 sm:w-9">
                      0{activeIndex + 1}
                    </span>
                    <div className="min-w-0">
                      <p
                        id="phone-case-title"
                        className="truncate font-display text-xs font-black text-ink sm:text-sm"
                      >
                        {active.client}
                      </p>
                      <p className="mt-0.5 font-mono text-[9px] font-bold uppercase text-ink/70 sm:text-[10px]">
                        Cliente Webshop · {active.perimeter}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                    <span className="font-mono text-[10px] font-bold text-ink/65 sm:text-[11px]">
                      0{activeIndex + 1}/0{caseStudies.length}
                    </span>
                    <button
                      type="button"
                      onClick={closeCase}
                      aria-label="Chiudi caso studio"
                      className="flex h-8 w-8 items-center justify-center border-2 border-ink bg-washi text-ink transition-colors hover:bg-yamabuki"
                    >
                      <X className="h-4 w-4" aria-hidden />
                    </button>
                  </div>
                </header>

                <div
                  ref={scrollContainerRef}
                  className="flex-1 space-y-3.5 overflow-y-auto overscroll-contain bg-washi p-3.5 sm:space-y-4 sm:p-4"
                >
                  <div className="case-feed-item border-2 border-ink bg-ink p-3.5 text-washi sm:p-4">
                    <span className="inline-block bg-yamabuki px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-ink">
                      {active.sector}
                    </span>
                    <h4 className="mt-2 font-display text-base font-black leading-snug text-washi sm:text-lg">
                      {active.title}
                    </h4>
                  </div>

                  <div className="case-feed-item border-2 border-ink bg-white p-3.5 sm:p-4">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-ink/70">
                      [01 // CONTESTO &amp; OBIETTIVO]
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-ink/90 sm:text-sm">
                      {active.goal}
                    </p>
                  </div>

                  <div className="case-feed-item border-2 border-ink bg-white p-3.5 sm:p-4">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-ink/70">
                      [02 // STRATEGIA APPLICATA]
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-ink/90 sm:text-sm">
                      {active.strategy}
                    </p>
                  </div>

                  <div className="case-feed-item border-2 border-ink bg-muted p-3.5 sm:p-4">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-ink">
                      [03 // EVIDENZE OSSERVABILI]
                    </p>
                    <p className="mt-1.5 text-xs font-bold leading-relaxed text-ink sm:text-sm">
                      {active.result}
                    </p>
                    <ul className="mt-2.5 space-y-2 border-t border-ink/20 pt-2.5 text-xs leading-relaxed text-ink/90">
                      {active.results.map((r, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="font-mono font-bold text-ink">→</span>
                          <span>{r}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {active.links && active.links.length > 0 ? (
                    <div className="case-feed-item border-2 border-ink bg-white p-3.5 sm:p-4">
                      <p className="mb-2 font-mono text-[10px] font-bold uppercase tracking-widest text-ink/70">
                        [CANALI LIVE DEL BRAND]
                      </p>
                      <div className="flex flex-col gap-2">
                        {active.links.map((link) => (
                          <a
                            key={link.url}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between border-2 border-ink bg-washi px-3 py-2 font-mono text-xs font-bold text-ink transition-colors hover:bg-yamabuki"
                          >
                            <span className="truncate">{link.label}</span>
                            <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden />
                          </a>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="case-feed-item border-2 border-ink bg-white p-3.5">
                      <p className="font-mono text-[11px] leading-relaxed text-ink/75">
                        Progetto verticale Paid Media: inserzioni consultabili nella
                        Libreria Inserzioni pubblica di Meta.
                      </p>
                    </div>
                  )}
                </div>

                <footer className="shrink-0 space-y-2 border-t-2 border-ink bg-washi px-3.5 py-2.5 sm:px-4 sm:py-3">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        switchCase(
                          (activeIndex - 1 + caseStudies.length) %
                            caseStudies.length
                        )
                      }
                      className="flex-1 border-2 border-ink bg-white py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-ink transition-colors hover:bg-yamabuki sm:text-[11px]"
                    >
                      ← Precedente
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        switchCase((activeIndex + 1) % caseStudies.length)
                      }
                      className="flex-1 border-2 border-ink bg-white py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-ink transition-colors hover:bg-yamabuki sm:text-[11px]"
                    >
                      Successivo →
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleContactJump}
                    className="flex w-full items-center justify-center gap-1.5 border-2 border-ink bg-vermilion py-2 font-mono text-[11px] font-bold uppercase tracking-wider text-washi shadow-[3px_3px_0px_0px_var(--ink)] transition-transform hover:-translate-y-0.5 sm:py-2.5 sm:text-xs"
                  >
                    Parliamo del tuo progetto <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </button>
                </footer>
              </div>
            </div>
          </div>
        </div>
      )}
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
              <div className="flex h-full flex-col justify-between border-2 border-washi/20 bg-ink p-7 transition-all hover:-translate-y-1 hover:border-yamabuki">
                <div>
                  <div className="flex items-center justify-between">
                    <p className="font-display text-5xl font-black text-yamabuki">{s.n}</p>
                    <span className="h-2.5 w-2.5 bg-yamabuki/40" aria-hidden="true" />
                  </div>
                  <h3 className="mt-6 text-2xl font-black text-washi">{s.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-washi/85">{s.text}</p>
                </div>
                <p className="mt-6 border-t border-washi/15 pt-3 font-mono text-[11px] uppercase tracking-widest text-washi/60">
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

function SpeakerCard({
  event,
  index,
  featuredHorizontal = false,
}: {
  event: SpeakerEvent;
  index: number;
  featuredHorizontal?: boolean;
}) {
  const [playing, setPlaying] = useState(false);
  const aspectClass = event.aspect === "9/16" ? "aspect-[9/16]" : "aspect-video";
  const youtubePoster = event.youtubeId
    ? event.photo || `https://i.ytimg.com/vi/${event.youtubeId}/hqdefault.jpg`
    : undefined;

  const mediaBlock = event.youtubeId ? (
    playing ? (
      <div className={`w-full bg-ink ${aspectClass}`}>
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
        className={`group relative block w-full overflow-hidden bg-ink text-left ${aspectClass}`}
      >
        <img
          src={youtubePoster}
          alt={`${event.talk} — ${event.name}`}
          loading="lazy"
          className="h-full w-full object-cover opacity-90 transition-transform duration-300 group-hover:scale-105 group-hover:opacity-100"
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-ink/45 px-4 text-center transition-colors group-hover:bg-ink/30">
          <span className="flex h-16 w-16 items-center justify-center border-2 border-washi bg-vermilion text-washi shadow-[4px_4px_0px_0px_var(--ink)] transition-transform group-hover:scale-105">
            <Play className="ml-1 h-7 w-7 fill-current" aria-hidden />
          </span>
          <span className="border border-ink bg-washi px-3 py-1 font-mono text-xs font-bold uppercase tracking-widest text-ink">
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
      className={`w-full bg-ink object-cover ${aspectClass}`}
    />
  ) : event.photo ? (
    <img
      src={event.photo}
      alt={event.name}
      loading="lazy"
      className="aspect-[4/3] w-full object-cover"
    />
  ) : (
    <div className="flex aspect-[4/3] items-center justify-center bg-washi font-mono text-sm font-bold uppercase tracking-widest text-ink">
      [FOTO EVENTO 0{index + 1}]
    </div>
  );

  if (featuredHorizontal) {
    return (
      <article className="grid overflow-hidden border-2 border-ink bg-washi shadow-[6px_6px_0px_0px_var(--ink)] lg:grid-cols-12">
        <div className="border-b-2 border-ink bg-ink lg:col-span-7 lg:border-r-2 lg:border-b-0">
          {mediaBlock}
        </div>

        <div className="flex flex-col justify-between p-6 md:p-8 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-ink/20 pb-4 font-mono text-xs font-bold uppercase tracking-wider text-ink/70">
            <span>SPEECH // 0{index + 1}</span>
            <span>{event.date || "LIVE TALK"}</span>
          </div>

          <div className="my-auto py-6">
            <p className="inline-flex items-center gap-2 border border-ink bg-yamabuki px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-wider text-ink">
              <Mic className="h-3.5 w-3.5" aria-hidden />
              <span>{event.name}</span>
            </p>
            <h3 className="mt-4 text-2xl font-black leading-tight text-ink md:text-3xl">
              {event.talk}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-ink/80 md:text-base">
              Condivisione sul palco di metodo operativo, casi reali e strategie concrete per far dialogare contenuti social, dati e performance pubblicitarie.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-ink/15 pt-4">
            {event.youtubeId && !playing ? (
              <button
                type="button"
                onClick={() => setPlaying(true)}
                className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-ink underline-offset-4 hover:text-vermilion hover:underline"
              >
                Avvia il video <Play className="h-3.5 w-3.5 fill-current" aria-hidden />
              </button>
            ) : (
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-ink/65">
                Intervento integrale
              </span>
            )}
            <a
              href="#contatti"
              className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-ink underline-offset-4 hover:text-vermilion hover:underline"
            >
              Invitami come speaker <ArrowUpRight className="h-4 w-4" aria-hidden />
            </a>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="flex h-full flex-col overflow-hidden border-2 border-ink bg-washi shadow-[6px_6px_0px_0px_var(--ink)] transition-transform hover:-translate-y-1">
      <div className="flex items-center justify-between border-b-2 border-ink bg-ink px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-washi">
        <span>SPEECH // {event.name}</span>
        <span className="text-yamabuki">0{index + 1}</span>
      </div>

      <div className="border-b-2 border-ink">{mediaBlock}</div>

      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <p className="inline-flex items-center gap-2 border border-ink bg-yamabuki px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-wider text-ink">
            <Mic className="h-3.5 w-3.5" aria-hidden />
            {event.name}
            {event.date ? ` · ${event.date}` : ""}
          </p>
          <h3 className="mt-4 text-2xl font-black text-ink">{event.talk}</h3>
        </div>
      </div>
    </article>
  );
}

function Speaker() {
  const isSingle = events.length === 1;
  const gridCols = isSingle
    ? ""
    : events.length === 2
      ? "grid gap-8 md:grid-cols-2"
      : "grid gap-8 md:grid-cols-2 lg:grid-cols-3";

  return (
    <section id="speaker" className="border-b-2 border-ink bg-muted py-24 text-ink md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionTitle index="05" kicker="Speaker" title="Sul palco." />
        <div className={gridCols}>
          {events.map((e, i) => (
            <Reveal key={i} delay={i * 100}>
              <SpeakerCard event={e} index={i} featuredHorizontal={isSingle} />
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
              <span className="inline-block border border-ink bg-yamabuki px-2.5 py-0.5 font-mono text-xs font-bold tracking-widest text-ink">
                [06]
              </span>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-ink/75">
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
              className="inline-flex items-center gap-2 border-2 border-ink bg-white px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider text-ink shadow-[4px_4px_0px_0px_var(--ink)] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-yamabuki"
            >
              Esplora tutti gli articoli <ArrowUpRight className="h-4 w-4" aria-hidden />
            </Link>
          </Reveal>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          {featured.map((post, i) => (
            <Reveal key={post.slug} delay={i * 110}>
              <article className="flex h-full flex-col justify-between border-2 border-ink bg-white shadow-[6px_6px_0px_0px_var(--ink)] transition-transform hover:-translate-y-1">
                <div>
                  <div className="flex items-center justify-between border-b border-ink/20 bg-washi px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider text-ink/75">
                    <span>{post.category}</span>
                    <span>0{i + 1}</span>
                  </div>

                  <div className="p-6">
                    <div className="flex items-center gap-3 font-mono text-xs font-bold text-ink/65">
                      <time dateTime={post.publishedAt}>{post.publishedLabel}</time>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" aria-hidden /> {post.readingTime}
                      </span>
                    </div>

                    <h3 className="mt-3 text-2xl font-black leading-snug text-ink">
                      <Link
                        to="/blog/$slug"
                        params={{ slug: post.slug }}
                        className="transition-colors hover:text-vermilion"
                      >
                        {post.title}
                      </Link>
                    </h3>

                    <p className="mt-3 text-sm leading-relaxed text-ink/85">{post.excerpt}</p>
                  </div>
                </div>

                <div className="border-t border-ink/15 px-6 py-4">
                  <Link
                    to="/blog/$slug"
                    params={{ slug: post.slug }}
                    className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-ink transition-colors hover:text-vermilion hover:underline"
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
        <ol className="relative border-l-2 border-yamabuki/45">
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
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-washi/75">
                  {x.company}
                </p>
                {x.description && <p className="mt-2 text-washi/85">{x.description}</p>}
              </Reveal>
            </li>
          ))}
        </ol>
        <Reveal className="mt-14">
          <a
            href={cvPdfUrl}
            download
            className="inline-flex items-center gap-2 border-2 border-yamabuki bg-yamabuki px-7 py-3.5 font-bold uppercase tracking-wider text-ink transition-transform hover:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-yamabuki"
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

function Contact({ message, setMessage }: { message: string; setMessage: (m: string) => void }) {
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
        setMessage("");
        setSubmittedMode("api");
        toast.success("Messaggio inviato! Ti risponderò in 24 ore lavorative.");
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
    "mt-2 w-full border-2 border-ink bg-washi px-4 py-3 outline-hidden focus:border-ink focus:bg-white";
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
            <p className="text-lg text-ink/85">
              Raccontami il tuo progetto: ti rispondo in 24 ore lavorative.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="inline-flex items-center gap-2 border-2 border-ink bg-white px-5 py-3 font-bold text-ink shadow-[4px_4px_0px_0px_var(--ink)] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-yamabuki"
              >
                <Mail className="h-5 w-5" aria-hidden /> {CONTACT_EMAIL}
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                aria-label="Copia indirizzo email negli appunti"
                className="inline-flex items-center gap-2 border-2 border-ink bg-white px-4 py-3 font-mono text-xs font-bold uppercase tracking-wider text-ink shadow-[4px_4px_0px_0px_var(--ink)] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-ink hover:text-washi focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink"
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
                  className="inline-flex items-center gap-2 border-2 border-ink bg-white px-5 py-3 font-bold text-ink shadow-[4px_4px_0px_0px_var(--ink)] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-ink hover:text-washi"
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
            className="space-y-5 border-2 border-ink bg-white p-6 shadow-[8px_8px_0px_0px_var(--ink)] md:p-8"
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
              <textarea
                id="message"
                name="message"
                rows={5}
                maxLength={2000}
                className={field}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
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
                    className="font-bold text-ink underline decoration-2 underline-offset-4 hover:text-vermilion focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink"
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
                className="border-2 border-ink bg-yamabuki/40 p-4 text-sm font-bold text-ink"
              >
                Messaggio ricevuto! Ti risponderò entro 24 ore lavorative all&apos;indirizzo email indicato.
              </div>
            )}
            {submittedMode === "mailto" && (
              <div
                role="status"
                aria-live="polite"
                className="border-2 border-ink bg-yamabuki/40 p-4 text-sm font-bold text-ink"
              >
                Si è aperto il tuo programma di posta con il messaggio già compilato: premi Invia per spedirlo (ti rispondo in 24 ore lavorative).
              </div>
            )}
          </form>
        </Reveal>
      </div>

      <Dialog open={privacyOpen} onOpenChange={setPrivacyOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-none border-2 border-ink bg-washi shadow-[8px_8px_0px_0px_var(--ink)] sm:max-w-lg">
          <DialogHeader>
            <p className="inline-block w-fit border border-ink bg-yamabuki px-2.5 py-0.5 font-mono text-xs font-bold uppercase tracking-wider text-ink">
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
                className="font-bold text-ink underline hover:text-vermilion"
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

          <div className="flex items-center gap-5">
            {socialChannels.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="text-washi transition-colors hover:text-yamabuki"
              >
                <Icon aria-hidden />
              </a>
            ))}
          </div>

          <a
            href="#top"
            className="inline-flex items-center gap-2 font-mono text-sm font-bold uppercase tracking-wider text-washi transition-colors hover:text-yamabuki"
          >
            <ArrowUp className="h-4 w-4" aria-hidden /> Torna su
          </a>
        </div>

        <div className="flex flex-col justify-between gap-4 border-t border-washi/15 pt-6 font-mono text-xs text-washi/70 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} {site.name} — Tutti i diritti riservati.</p>
          <nav aria-label="Link secondari" className="flex flex-wrap items-center gap-5">
            <Link to="/blog" className="transition-colors hover:text-yamabuki hover:underline">
              Blog
            </Link>
            <Link to="/privacy-policy" className="transition-colors hover:text-yamabuki hover:underline">
              Privacy Policy
            </Link>
            <Link to="/cookie-policy" className="transition-colors hover:text-yamabuki hover:underline">
              Cookie Policy
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}

function Index() {
  const [message, setMessage] = useState("");
  return (
    <>
      <StructuredData />
      <Header />
      <main>
        <Hero />
        <KineticTicker />
        <Results />
        <About />
        <Cases />
        <Services />
        <Diagnostic onHandoff={setMessage} />
        <Speaker />
        <BlogPreview />
        <Cv />
        <Contact message={message} setMessage={setMessage} />
      </main>
      <Footer />
    </>
  );
}
