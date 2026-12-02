// Esperienze per la timeline del CV, dalla più recente. Fonte: CV di Gianna Palucci.
export type Experience = { role: string; company: string; years: string; description?: string };

export const experiences: Experience[] = [
  {
    role: "Social Media Manager",
    company: "Webshop Pescara",
    years: "Marzo 2023 – oggi",
    description:
      "Agenzia di web marketing che aiuta PMI e brand locali a far crescere il fatturato online. Parto dall'analisi (content audit, social listening, analisi SWOT) per definire o ridefinire l'identità dei clienti, poi progetto e coordino i piani editoriali per Facebook, Instagram e LinkedIn, con visual, video brevi e copy ottimizzati SEO. Gestisco le campagne Meta Ads, monitoro i KPI e ottimizzo il budget. Creo e automatizzo newsletter e flussi di email marketing, dalla segmentazione all'A/B test.",
  },
  {
    role: "Social Media Manager freelance",
    company: "Le Freak Studio",
    years: "2021 – 2023",
    description:
      "Kipy, Aida S.r.l. (app per digitalizzare e archiviare documenti personali): Facebook, Instagram, LinkedIn, newsletter e articoli del blog. Food Lovery, The Digital Company Srls (app italiana di food delivery): Facebook, Instagram ed email marketing. Neroni Group S.r.l. (logistica e trasporti internazionali): Facebook e Instagram.",
  },
  {
    role: "Digital creator, Collage Distopici",
    company: "Progetto personale",
    years: "2020 – oggi",
    description:
      "Collage digitali che esplorano mondi visionari e distorti, specchio della crisi economica, climatica e identitaria del nuovo millennio. Mostra personale a Casa Arcobaleno, Pescara (12–27 giugno 2021). Collaborazioni con Umberto Palazzo, Adriana Civitarese, IMURI, Progetto Anticorpi ed Enrico Lombardi.",
  },
  {
    role: "Assistente curatela (tirocinio post-laurea)",
    company: "Museo Temporaneo Navile, Bologna",
    years: "Novembre 2019 – gennaio 2020",
    description:
      "Ho affiancato il direttore del museo nell'organizzazione della mostra «Attilio Tono — Project Room Territori»: comunicazione social, rapporti con testate di settore come Artribune, logistica dell'allestimento e rapporti con gli artisti.",
  },
];

// CV in PDF (versione senza numero di telefono), caricato in public/.
export const cvPdfUrl = "/palucci-gianna-cv.pdf";
