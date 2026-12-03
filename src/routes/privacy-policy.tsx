import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { SITE_URL } from "@/data/posts";
import { site } from "@/data/site";

export const Route = createFileRoute("/privacy-policy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — Gianna Palucci" },
      {
        name: "description",
        content:
          "Informativa sul trattamento dei dati personali ai sensi dell'art. 13 del Regolamento (UE) 2016/679 (GDPR) per il sito di Gianna Palucci.",
      },
      { name: "robots", content: "noindex, follow" },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/privacy-policy` }],
  }),
  component: PrivacyPolicyPage,
});

const CONTACT_EMAIL = "giannapalucci88@gmail.com";

function PrivacyPolicyPage() {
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
            to="/cookie-policy"
            className="font-mono text-xs font-bold uppercase tracking-wider text-cobalt hover:underline"
          >
            Cookie Policy
          </Link>
        </div>
      </header>

      <section className="border-b-2 border-ink bg-ink py-14 text-washi md:py-20">
        <div className="mx-auto max-w-4xl px-5 md:px-8">
          <div className="mb-4 inline-flex items-center gap-2 border border-yamabuki bg-yamabuki/10 px-3 py-1 font-mono text-xs font-bold uppercase tracking-widest text-yamabuki">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
            <span>ART. 13 REG. (UE) 2016/679</span>
          </div>
          <h1 className="text-4xl font-black leading-[1.05] text-washi md:text-5xl">
            Privacy Policy<span className="text-vermilion">.</span>
          </h1>
          <p className="mt-4 font-mono text-xs uppercase tracking-wider text-washi/75">
            Ultimo aggiornamento: Dicembre 2026
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-4xl space-y-10 px-5 py-14 leading-relaxed text-ink/90 md:px-8 md:py-20">
        <section className="space-y-3">
          <h2 className="text-2xl font-black text-ink">1. Titolare del trattamento</h2>
          <p>
            Il Titolare del trattamento dei dati personali raccolti tramite il sito{" "}
            <strong>{SITE_URL}</strong> è <strong>{site.name}</strong> (persona fisica, Pescara — Italia), contattabile all&apos;indirizzo email{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className="font-bold text-vermilion underline">
              {CONTACT_EMAIL}
            </a>
            .
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-black text-ink">2. Tipologia di dati trattati</h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong>Dati conferiti volontariamente dall&apos;utente:</strong> nome, indirizzo email e contenuto del messaggio inviati tramite il modulo di contatto o scrivendo direttamente all&apos;indirizzo email indicato.
            </li>
            <li>
              <strong>Dati tecnici di navigazione:</strong> parametri tecnici trasmessi implicitamente dai protocolli Internet (es. indirizzo IP, tipo di browser, orario della richiesta) necessari all&apos;erogazione e alla sicurezza dell&apos;infrastruttura web.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-black text-ink">3. Finalità, base giuridica e tempi di conservazione</h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong>Risposta a richieste di contatto e confronto professionale:</strong> il trattamento è necessario all&apos;esecuzione di misure precontrattuali adottate su richiesta dell&apos;interessato (art. 6, par. 1, lett. b, GDPR). I dati sono conservati per il tempo strettamente necessario a gestire la conversazione e comunque non oltre 12 mesi dall&apos;ultimo contatto.
            </li>
            <li>
              <strong>Sicurezza e funzionamento del sito:</strong> il trattamento si fonda sul legittimo interesse del Titolare (art. 6, par. 1, lett. f, GDPR) a garantire l&apos;integrità tecnica delle pagine.
            </li>
          </ul>
          <p>
            I dati raccolti non vengono utilizzati per profilazione automatizzata, marketing massivo né ceduti a terzi per finalità commerciali.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-black text-ink">4. Destinatari e fornitori tecnici (art. 28 GDPR)</h2>
          <p>
            Per l&apos;erogazione tecnica del sito e l&apos;inoltro dei messaggi inviati dal modulo di contatto, il Titolare si avvale di fornitori selezionati che operano in qualità di Responsabili del trattamento:
          </p>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong>Lovable:</strong> infrastruttura di hosting e pubblicazione del sito web.
            </li>
            <li>
              <strong>Web3Forms:</strong> servizio tecnico di inoltro delle comunicazioni inviate tramite il modulo contatti verso la casella email del Titolare.
            </li>
          </ul>
          <p>
            Qualora taluni fornitori trattino dati al di fuori dello Spazio Economico Europeo, il trasferimento avviene nel rispetto del Capo V del GDPR (Decisioni di adeguatezza della Commissione Europea o Clausole Contrattuali Standard).
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-black text-ink">5. Diritti dell&apos;interessato</h2>
          <p>
            Ai sensi degli articoli 15–22 del GDPR, puoi chiedere in qualsiasi momento l&apos;accesso ai tuoi dati personali, la rettifica, la cancellazione, la limitazione o l&apos;opposizione al trattamento scrivendo a{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className="font-bold text-vermilion underline">
              {CONTACT_EMAIL}
            </a>
            . Hai inoltre il diritto di proporre reclamo all&apos;Autorità Garante per la protezione dei dati personali (
            <span className="font-mono text-sm">www.garanteprivacy.it</span>).
          </p>
        </section>
      </main>
    </div>
  );
}
