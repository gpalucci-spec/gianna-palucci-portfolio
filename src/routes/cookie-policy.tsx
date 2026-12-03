import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Cookie } from "lucide-react";
import { SITE_URL } from "@/data/posts";
import { site } from "@/data/site";

export const Route = createFileRoute("/cookie-policy")({
  head: () => ({
    meta: [
      { title: "Cookie Policy — Gianna Palucci" },
      {
        name: "description",
        content:
          "Informativa sull'utilizzo dei cookie e contenuti multimediali incorporati sul sito di Gianna Palucci.",
      },
      { name: "robots", content: "noindex, follow" },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/cookie-policy` }],
  }),
  component: CookiePolicyPage,
});

function CookiePolicyPage() {
  return (
    <div className="min-h-screen bg-washi text-ink">
      <header className="border-b-2 border-ink bg-washi">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-5 md:px-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-ink hover:text-vermilion"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden /> Torna alla Home
          </Link>
          <Link
            to="/privacy-policy"
            className="font-mono text-xs font-bold uppercase tracking-wider text-cobalt hover:underline"
          >
            Privacy Policy
          </Link>
        </div>
      </header>

      <section className="border-b-2 border-ink bg-ink py-14 text-washi md:py-20">
        <div className="mx-auto max-w-4xl px-5 md:px-8">
          <div className="mb-4 inline-flex items-center gap-2 border border-yamabuki bg-yamabuki/10 px-3 py-1 font-mono text-xs font-bold uppercase tracking-widest text-yamabuki">
            <Cookie className="h-3.5 w-3.5" aria-hidden />
            <span>LINEE GUIDA GARANTE PRIVACY</span>
          </div>
          <h1 className="text-4xl font-black leading-[1.05] text-washi md:text-5xl">
            Cookie Policy<span className="text-vermilion">.</span>
          </h1>
          <p className="mt-4 font-mono text-xs uppercase tracking-wider text-washi/75">
            Ultimo aggiornamento: Dicembre 2026
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-4xl space-y-10 px-5 py-14 leading-relaxed text-ink/90 md:px-8 md:py-20">
        <section className="space-y-3">
          <h2 className="text-2xl font-black text-ink">1. Assenza di cookie di profilazione proprietari</h2>
          <p>
            Il sito <strong>{SITE_URL}</strong>, gestito da <strong>{site.name}</strong>, non installa cookie di profilazione, analitici o di tracciamento pubblicitario al caricamento delle pagine. In conformità alle Linee Guida del Garante per la protezione dei dati personali, per i soli strumenti strettamente tecnici non è richiesto il banner preventivo di consenso all&apos;ingresso.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-black text-ink">2. Contenuti multimediali di terze parti (YouTube)</h2>
          <p>
            Nella sezione <em>Speaker</em> è presente un video incorporato tramite modalità con privacy avanzata (<span className="font-mono text-sm">youtube-nocookie.com</span>).
          </p>
          <p>
            Per tutelare la riservatezza dei visitatori, il player di YouTube viene caricato <strong>esclusivamente su azione esplicita dell&apos;utente</strong> al clic sul pulsante di riproduzione. Solo dopo tale attivazione Google Ireland Limited / Google LLC può trattare dati tecnici di navigazione e impostare eventuali cookie secondo la propria informativa (<span className="font-mono text-sm">policies.google.com/privacy</span>).
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-black text-ink">3. Collegamenti a social network esterni</h2>
          <p>
            Le icone e i pulsanti verso LinkedIn e Facebook presenti nel sito sono semplici collegamenti ipertestuali esterni che non trasmettono dati alle rispettive piattaforme finché l&apos;utente non sceglie volontariamente di cliccarvi.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-black text-ink">4. Gestione dei cookie dal browser</h2>
          <p>
            Puoi in ogni momento controllare o eliminare eventuali cookie memorizzati attraverso le impostazioni del tuo browser (Chrome, Safari, Firefox, Edge). Per maggiori dettagli sul trattamento dei dati personali consulta la{" "}
            <Link to="/privacy-policy" className="font-bold text-vermilion underline">
              Privacy Policy
            </Link>
            .
          </p>
        </section>
      </main>
    </div>
  );
}
