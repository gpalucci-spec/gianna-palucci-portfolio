export type BlogCategory = "Analisi & KPI" | "Strategia" | "Contenuti & Semiotica";

export interface BlogSection {
  heading: string;
  paragraphs: string[];
}

export interface BlogPost {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  category: BlogCategory;
  publishedAt: string;
  publishedLabel: string;
  readingTime: string;
  excerpt: string;
  keywords: string[];
  keyTakeaways: string[];
  sections: BlogSection[];
}

export const SITE_URL = "https://gianna-palucci-social-stories.lovable.app";

export const blogPosts: BlogPost[] = [
  {
    slug: "come-definire-kpi-social-metodo-smart",
    title: "Come definire KPI social misurabili con il metodo SMART",
    metaTitle: "KPI Social con Metodo SMART: Guida Pratica | Gianna Palucci",
    metaDescription:
      "Scopri come definire KPI social specifici, misurabili e legati al business con il metodo SMART per trasformare i dati in crescita.",
    category: "Analisi & KPI",
    publishedAt: "2026-11-12",
    publishedLabel: "12 Novembre 2026",
    readingTime: "5 min",
    excerpt:
      "Avere profili attivi non basta se non misuri l'impatto sul business. Ecco come applicare il framework SMART ai social media per passare dalle metriche di vanità ai risultati reali.",
    keywords: [
      "KPI social media",
      "metodo SMART marketing",
      "metriche social media marketing",
      "analisi report social",
    ],
    keyTakeaways: [
      "Sostituisci obiettivi vaghi ('aumentare i follower') con target numerici e scadenze trimestrali precise.",
      "Collega ogni metrica social (salvataggi, condivisioni, CTR) a un obiettivo aziendale concreto come lead o vendite.",
      "Imposta checkpoint mensili sul piano editoriale per correggere budget e formati prima della fine del trimestre.",
    ],
    sections: [
      {
        heading: "Perché le metriche di vanità rallentano la crescita",
        paragraphs: [
          "Molte aziende pubblicano con costanza su Instagram, Facebook o LinkedIn ma faticano a capire se il tempo e il budget investiti stiano generando un ritorno reale. Guardare soltanto al numero totale dei follower o ai singoli like offre una fotografia incompleta: un pubblico ampio ma passivo non produce richieste di preventivo né vendite.",
          "Durante il mio intervento agli Innovative Days ho insistito su un punto chiave: i social media non sono una bacchetta magica, ma un sistema che richiede pianificazione, misurazione costante e capacità di leggere il contesto in cui opera il brand.",
        ],
      },
      {
        heading: "Applicare i 5 criteri SMART ai social media",
        paragraphs: [
          "Per trasformare un'intenzione generica in un indicatore di performance (KPI) utile alle decisioni aziendali, ogni obiettivo deve superare cinque verifiche: Specifico (definire esattamente cosa migliorare, ad esempio il tasso di interazione sui Reels), Misurabile (associare un numero verificabile tramite Meta Business Suite o Insight nativi) e Raggiungibile (calibrato sullo storico reale del profilo e sul budget ads).",
          "Gli ultimi due criteri sono spesso i più trascurati: Pertinente (ogni KPI deve contribuire agli obiettivi commerciali dell'impresa, come traffico qualificato al sito o generazione di contatti) e Definito nel tempo (fissare un orizzonte chiaro, ad esempio 90 giorni, entro cui valutare i risultati).",
        ],
      },
      {
        heading: "Checkpoint mensili e flessibilità operativa",
        paragraphs: [
          "Un buon Business Plan social funziona come una mappa con tappe intermedie. Controllare i dati una volta al mese consente di individuare in anticipo i formati che trattengono l'attenzione, riallocare il budget Meta Ads sulle inserzioni con costo per risultato migliore e ottimizzare il calendario editoriale senza aspettare la fine dell'anno.",
        ],
      },
    ],
  },
  {
    slug: "buyer-personas-value-proposition-strategia-social",
    title: "Buyer Personas e Value Proposition: perché i profili senza strategia non convertono",
    metaTitle: "Buyer Personas e Value Proposition per i Social | Palucci",
    metaDescription:
      "Pubblicare senza strategia non porta clienti: come costruire Buyer Personas reali e una Value Proposition efficace per i tuoi social.",
    category: "Strategia",
    publishedAt: "2026-11-20",
    publishedLabel: "20 Novembre 2026",
    readingTime: "6 min",
    excerpt:
      "Aprire una pagina aziendale non equivale a fare social media marketing. Come partire dai bisogni reali delle persone e dalla tua proposta di valore unica.",
    keywords: [
      "buyer personas social media",
      "value proposition canvas",
      "strategia social media marketing",
      "content audit",
    ],
    keyTakeaways: [
      "Distingui tra target demografico generico e Buyer Persona: lavora su desideri, paure e obiezioni d'acquisto.",
      "Usa il Value Proposition Canvas per allineare i vantaggi del tuo servizio ai problemi concreti del cliente.",
      "Inizia sempre da un Content Audit per capire cosa ha funzionato in passato prima di produrre nuovi contenuti.",
    ],
    sections: [
      {
        heading: "Dati di mercato prima dell'istinto creativo",
        paragraphs: [
          "In Italia oltre 44 milioni di persone utilizzano i social media ogni giorno per informarsi, cercare ispirazione e valutare prodotti o servizi. Eppure una quota rilevante di PMI presidia i canali senza una strategia documentata, limitandosi a replicare ciò che fanno i concorrenti.",
          "Il lavoro del marketing non consiste nel creare bisogni artificiali, ma nell'intercettare chi ha già un'esigenza latente e accompagnarlo alla conversione con contenuti utili, credibili e tempestivi.",
        ],
      },
      {
        heading: "Dal Target Group alla Buyer Persona",
        paragraphs: [
          "Un target group raggruppa persone accomunate da variabili demografiche (età, città, professione). Una Buyer Persona scende molto più in profondità: rappresenta un cliente tipo basato su dati reali, con obiettivi specifici, ostacoli quotidiani e domande precise che si pone prima di scegliere un fornitore.",
          "Solo quando conosci il linguaggio e le frizioni del tuo interlocutore puoi scrivere copy, newsletter e inserzioni Meta Ads che non sembrano pubblicità intrusiva ma una risposta pertinente.",
        ],
      },
      {
        heading: "Rendere visibile la tua Value Proposition",
        paragraphs: [
          "Attraverso il Value Proposition Canvas mettiamo a confronto due metà: da un lato ciò che il brand offre e i problemi che risolve, dall'altro le aspettative del cliente. Il risultato di questo incrocio deve emergere già nei primi secondi di visita al profilo: bio chiara, contenuti in evidenza strutturati e una Call To Action coerente con la fase del funnel.",
        ],
      },
    ],
  },
  {
    slug: "semiotica-del-visibile-reels-contenuti",
    title: "Semiotica del Visibile e Reels: progettare contenuti che fermano lo scroll",
    metaTitle: "Semiotica del Visibile e Reels che Conquistano | Palucci",
    metaDescription:
      "Come applicare la Semiotica del Visibile a Reels e contenuti brevi per catturare l'attenzione nei primi 3 secondi e aumentare l'engagement.",
    category: "Contenuti & Semiotica",
    publishedAt: "2026-11-28",
    publishedLabel: "28 Novembre 2026",
    readingTime: "5 min",
    excerpt:
      "Dietro ogni video breve ad alte prestazioni c'è una grammatica visiva precisa: inquadratura, ritmo, contrasto tipografico e promessa narrativa nei primi tre secondi.",
    keywords: [
      "semiotica del visibile",
      "strategia reels instagram",
      "hook video brevi",
      "visual storytelling social",
    ],
    keyTakeaways: [
      "Nei primi 3 secondi l'immagine e il testo a schermo devono comunicare subito il beneficio o la tensione narrativa.",
      "La coerenza tra segno visivo, tono di voce e montaggio rende il brand riconoscibile anche senza logo.",
      "Alterna formati educativi, casi reali e dietro le quinte per costruire autorevolezza e fiducia nel tempo.",
    ],
    sections: [
      {
        heading: "Leggere l'immagine prima ancora del testo",
        paragraphs: [
          "La mia formazione in Arti Visive e Semiotica del Visibile guida ogni progetto editoriale: sui social network l'utente decide in una frazione di secondo se fermarsi o scorrere oltre, ben prima di leggere la caption.",
          "Ogni elemento nell'inquadratura — la luce, la postura, la gerarchia dei titoli a schermo, il contrasto cromatico — produce significato. Quando segno visivo e messaggio verbale lavorano nella stessa direzione, la soglia di attenzione aumenta in modo misurabile.",
        ],
      },
      {
        heading: "La struttura di un Reel pensato per la retention",
        paragraphs: [
          "Un video verticale efficace si costruisce in tre atti rapidi: un hook visivo e verbale nei primi 3 secondi che inquadra un problema reale, uno sviluppo centrale ritmato con cambi di piano o esempi concreti, e una chiusura netta che invita al salvataggio, alla condivisione o al contatto diretto.",
          "Analizzare il grafico di fidelizzazione del pubblico permette di capire esattamente in quale secondo gli spettatori abbandonano il video e di ottimizzare gli script successivi su basi oggettive.",
        ],
      },
      {
        heading: "Dall'organico alle campagne Meta Ads",
        paragraphs: [
          "I contenuti brevi che ottengono le migliori performance organiche in termini di tempo di visualizzazione e interazioni diventano le creatività più solide da scalare in campagna. Testare diverse varianti di apertura su Meta Ads consente di abbassare il costo per clic e portare traffico qualificato verso i servizi o i casi studio del brand.",
        ],
      },
    ],
  },
];
