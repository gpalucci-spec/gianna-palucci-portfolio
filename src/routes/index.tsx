import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { ArrowUp, Download, GraduationCap, Instagram, Linkedin, Menu, Mic, X } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Reveal, Counter } from "@/components/site/motion";
import { ReelPlayer } from "@/components/site/ReelPlayer";
import { reels } from "@/data/reels";
import { caseStudies, type CaseStudy } from "@/data/caseStudies";
import { experiences, cvPdfUrl } from "@/data/experiences";
import { events } from "@/data/events";
import { site, education, services, navItems } from "@/data/site";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Gianna Palucci — Social Media Strategist & Marketer" },
      { name: "description", content: "Strategia social, contenuti, Meta Ads e analisi. Risultati, casi studio e CV di Gianna Palucci." },
      { property: "og:title", content: "Gianna Palucci — Social Media Strategist & Marketer" },
      { property: "og:description", content: "Strategia social, contenuti, Meta Ads e analisi. Risultati, casi studio e CV." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const btnPrimary =
  "inline-flex items-center justify-center gap-2 rounded-full bg-wine px-7 py-3.5 font-bold text-cream transition-all hover:-translate-y-0.5 hover:bg-ink focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-coral";

function SectionTitle({ kicker, title, dark = false }: { kicker: string; title: string; dark?: boolean }) {
  return (
    <Reveal className="mb-12 md:mb-16">
      <p className={`mb-3 text-sm font-bold uppercase tracking-[0.2em] ${dark ? "text-mustard" : "text-wine"}`}>{kicker}</p>
      <h2 className="text-4xl font-black leading-[1.05] md:text-6xl">{title}</h2>
    </Reveal>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-border bg-cream/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:px-8">
        <a href="#top" className="font-display text-xl font-bold text-ink">{site.name}</a>
        <nav className="hidden lg:block" aria-label="Principale">
          <ul className="flex gap-6 text-sm font-medium">
            {navItems.map((n) => (
              <li key={n.id}>
                <a href={`#${n.id}`} className="underline-offset-8 decoration-coral decoration-2 hover:underline">{n.label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <button className="lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? "Chiudi menu" : "Apri menu"}>
          {open ? <X className="h-7 w-7" /> : <Menu className="h-7 w-7" />}
        </button>
      </div>
      {open && (
        <nav className="border-t border-border bg-cream lg:hidden" aria-label="Mobile">
          <ul className="flex flex-col px-5 py-4">
            {navItems.map((n) => (
              <li key={n.id}>
                <a href={`#${n.id}`} onClick={() => setOpen(false)} className="block py-3 font-display text-2xl font-bold">{n.label}</a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}

function Hero() {
  return (
    <section id="top" className="relative overflow-hidden bg-butter pt-32 pb-24 md:pt-44 md:pb-36">
      <div aria-hidden className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-mustard/70" />
      <div aria-hidden className="absolute -bottom-32 right-1/4 h-72 w-72 rounded-full bg-coral/40" />
      <div className="relative mx-auto max-w-7xl px-5 md:px-8">
        <Reveal>
          <p className="mb-6 inline-block rounded-full bg-ink px-4 py-1.5 text-sm font-bold text-butter">{site.role}</p>
          <h1 className="text-6xl font-black leading-[0.95] tracking-tight sm:text-7xl md:text-[9rem]">
            Gianna<br />Palucci<span className="text-wine">.</span>
          </h1>
          <p className="mt-8 max-w-xl text-xl md:text-2xl">{site.tagline}</p>
          <a href="#contatti" className={`${btnPrimary} mt-10 text-lg`}>Contattami</a>
        </Reveal>
      </div>
    </section>
  );
}

function Results() {
  return (
    <section id="risultati" className="bg-wine py-24 text-cream md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionTitle kicker="Risultati in evidenza" title="Numeri che parlano." dark />
        <div className="grid gap-8 lg:grid-cols-3">
          {reels.map((r, i) => (
            <Reveal key={r.id} delay={i * 120}>
              <article className="grid h-full grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-5 rounded-3xl bg-ink/40 p-5 transition-transform hover:-translate-y-1">
                <ReelPlayer src={r.videoSrc} poster={r.poster} label={`Reel ${r.client}`} />
                <div className="flex min-w-0 flex-col justify-center gap-6">
                  {r.metrics.map((m, j) => (
                    <div key={j} className="min-w-0">
                      <p className="break-words font-display text-3xl font-black text-mustard md:text-4xl"><Counter value={m.value} /></p>
                      <p className="text-sm">{m.label}</p>
                    </div>
                  ))}
                  <p className="border-t border-cream/30 pt-3 text-sm font-bold">{r.client}</p>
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
    <section id="chi-sono" className="py-24 md:py-32">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 md:grid-cols-2 md:px-8">
        <Reveal>
          <div className="flex aspect-[4/5] items-center justify-center rounded-3xl border-2 border-dashed border-ink/40 bg-mustard text-lg font-bold">[FOTO]</div>
        </Reveal>
        <div>
          <SectionTitle kicker="Chi sono" title="Strategia, creatività, dati." />
          <Reveal><p className="text-lg leading-relaxed">{site.bio}</p></Reveal>
          <Reveal delay={150}>
            <div className="mt-10 rounded-3xl bg-olive p-7 text-ink">
              <h3 className="mb-5 flex items-center gap-2 text-2xl font-bold"><GraduationCap aria-hidden /> Formazione</h3>
              <ul className="space-y-4">
                {education.map((e) => (
                  <li key={e.title}><p className="font-bold">{e.title}</p><p>{e.school}</p></li>
                ))}
              </ul>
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
    <section id="casi-studio" className="bg-butter py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionTitle kicker="Casi studio" title="Progetti, dall'idea al risultato." />
        <div className="grid gap-6 sm:grid-cols-2">
          {caseStudies.map((c, i) => (
            <Reveal key={c.id} delay={(i % 2) * 120}>
              <button onClick={() => setActive(c)} className="group block w-full overflow-hidden rounded-3xl bg-cream text-left transition-all hover:-translate-y-1 hover:shadow-xl focus-visible:outline-3 focus-visible:outline-coral">
                {c.image ? (
                  <img src={c.image} alt={c.title} loading="lazy" className="aspect-[16/10] w-full object-cover" />
                ) : (
                  <div className="flex aspect-[16/10] items-center justify-center bg-mustard font-bold transition-colors group-hover:bg-coral">[IMMAGINE]</div>
                )}
                <div className="p-6">
                  <p className="text-sm font-bold uppercase tracking-wider text-wine">{c.sector}</p>
                  <h3 className="mt-2 text-2xl font-bold">{c.title}</h3>
                  <p className="mt-3"><span className="font-bold">Obiettivo:</span> {c.goal}</p>
                  <p className="mt-1"><span className="font-bold">Risultato:</span> {c.result}</p>
                  <p className="mt-4 font-bold text-wine underline decoration-coral decoration-2 underline-offset-4">Leggi il caso →</p>
                </div>
              </button>
            </Reveal>
          ))}
        </div>
      </div>
      <Dialog open={active !== null} onOpenChange={(o) => !o && setActive(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto bg-cream sm:max-w-xl">
          {active && (
            <>
              <DialogHeader>
                <p className="text-sm font-bold uppercase tracking-wider text-wine">{active.sector}</p>
                <DialogTitle className="font-display text-3xl">{active.title}</DialogTitle>
                <DialogDescription className="sr-only">Dettagli del caso studio</DialogDescription>
              </DialogHeader>
              <div className="space-y-5">
                <div><h4 className="text-xl font-bold">Obiettivo</h4><p>{active.goal}</p></div>
                <div><h4 className="text-xl font-bold">Strategia</h4><p>{active.strategy}</p></div>
                <div><h4 className="text-xl font-bold">Risultati</h4><ul className="list-disc pl-5">{active.results.map((r, i) => <li key={i}>{r}</li>)}</ul></div>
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
    <section id="servizi" className="bg-ink py-24 text-cream md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionTitle kicker="Servizi" title="Come posso aiutarti." dark />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s, i) => (
            <Reveal key={s.n} delay={i * 100}>
              <div className="h-full rounded-3xl border-2 border-cream/20 p-7 transition-all hover:-translate-y-1 hover:border-coral">
                <p className="font-display text-6xl font-black text-mustard">{s.n}</p>
                <h3 className="mt-6 text-2xl font-bold">{s.title}</h3>
                <p className="mt-3">{s.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Speaker() {
  return (
    <section id="speaker" className="py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionTitle kicker="Speaker" title="Sul palco." />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {events.map((e, i) => (
            <Reveal key={i} delay={i * 100}>
              <article className="overflow-hidden rounded-3xl bg-mustard transition-transform hover:-translate-y-1">
                {e.photo ? (
                  <img src={e.photo} alt={e.name} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                ) : (
                  <div className="flex aspect-[4/3] items-center justify-center border-b-2 border-dashed border-ink/30 bg-butter font-bold">[FOTO EVENTO]</div>
                )}
                <div className="p-6">
                  <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider"><Mic className="h-4 w-4" aria-hidden /> {e.name}{e.date ? ` · ${e.date}` : ""}</p>
                  <h3 className="mt-3 text-2xl font-bold">{e.talk}</h3>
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
    <section id="cv" className="bg-wine py-24 text-cream md:py-32">
      <div className="mx-auto max-w-4xl px-5 md:px-8">
        <SectionTitle kicker="CV" title="Esperienze." dark />
        <ol className="relative border-l-2 border-mustard">
          {experiences.map((x, i) => (
            <li key={i} className="mb-12 ml-8 last:mb-0">
              <Reveal delay={i * 100}>
                <span aria-hidden className="absolute -left-[9px] mt-2 h-4 w-4 rounded-full bg-mustard" />
                <p className="font-bold text-mustard">{x.years}</p>
                <h3 className="mt-1 text-2xl font-bold">{x.role}</h3>
                <p className="font-medium">{x.company}</p>
                {x.description && <p className="mt-2">{x.description}</p>}
              </Reveal>
            </li>
          ))}
        </ol>
        <Reveal className="mt-14">
          <a href={cvPdfUrl} className="inline-flex items-center gap-2 rounded-full bg-mustard px-7 py-3.5 font-bold text-ink transition-all hover:-translate-y-0.5 hover:bg-butter">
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
  const onSubmit = (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const fd = new FormData(ev.currentTarget);
    const res = contactSchema.safeParse({
      name: fd.get("name"), email: fd.get("email"), message: fd.get("message"), privacy: fd.get("privacy") === "on",
    });
    if (!res.success) {
      const e: Record<string, string> = {};
      for (const issue of res.error.issues) { const k = String(issue.path[0]); e[k] ??= issue.message; }
      setErrors(e);
      return;
    }
    setErrors({});
    ev.currentTarget.reset();
    toast.success("Grazie! Il tuo messaggio è pronto. [INVIO DA COLLEGARE]");
  };
  const field = "mt-2 w-full rounded-xl border-2 border-ink/30 bg-cream px-4 py-3 outline-hidden focus:border-wine";
  const err = (k: string) => errors[k] && <p className="mt-1 text-sm font-bold text-wine" role="alert">{errors[k]}</p>;
  return (
    <section id="contatti" className="bg-butter py-24 md:py-32">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 md:grid-cols-2 md:px-8">
        <div>
          <SectionTitle kicker="Contatti" title="Lavoriamo insieme." />
          <Reveal>
            <p className="text-lg">Raccontami il tuo progetto: ti rispondo al più presto.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={site.linkedin} className="inline-flex items-center gap-2 rounded-full border-2 border-ink px-5 py-2.5 font-bold transition-colors hover:bg-ink hover:text-cream"><Linkedin className="h-5 w-5" aria-hidden /> LinkedIn</a>
              <a href={site.instagram} className="inline-flex items-center gap-2 rounded-full border-2 border-ink px-5 py-2.5 font-bold transition-colors hover:bg-ink hover:text-cream"><Instagram className="h-5 w-5" aria-hidden /> Instagram</a>
            </div>
          </Reveal>
        </div>
        <Reveal>
          <form onSubmit={onSubmit} noValidate className="space-y-5 rounded-3xl bg-cream p-6 md:p-8">
            <div><label htmlFor="name" className="font-bold">Nome</label><input id="name" name="name" maxLength={100} className={field} />{err("name")}</div>
            <div><label htmlFor="email" className="font-bold">Email</label><input id="email" name="email" type="email" maxLength={255} className={field} />{err("email")}</div>
            <div><label htmlFor="message" className="font-bold">Messaggio</label><textarea id="message" name="message" rows={5} maxLength={2000} className={field} />{err("message")}</div>
            <div>
              <label className="flex items-start gap-3">
                <input type="checkbox" name="privacy" required className="mt-1 h-5 w-5 accent-wine" />
                <span>Ho letto e accetto l'informativa privacy [LINK INFORMATIVA] *</span>
              </label>
              {err("privacy")}
            </div>
            <button type="submit" className={`${btnPrimary} w-full`}>Invia messaggio</button>
          </form>
        </Reveal>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-ink py-12 text-cream">
      <div className="mx-auto flex max-w-7xl flex-col items-start gap-6 px-5 sm:flex-row sm:items-center sm:justify-between md:px-8">
        <p className="font-display text-2xl font-bold">{site.name}</p>
        <div className="flex gap-5">
          <a href={site.linkedin} aria-label="LinkedIn" className="hover:text-mustard"><Linkedin /></a>
          <a href={site.instagram} aria-label="Instagram" className="hover:text-mustard"><Instagram /></a>
        </div>
        <a href="#top" className="inline-flex items-center gap-2 font-bold hover:text-mustard"><ArrowUp className="h-4 w-4" aria-hidden /> Torna su</a>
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
        <Results />
        <About />
        <Cases />
        <Services />
        <Speaker />
        <Cv />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
