export type ReelMetric = {
  value: string;
  label: string;
  detail: string;
};

export type ReelItem = {
  id: string;
  platform: "instagram" | "facebook";
  client: string;
  handle: string;
  agency: string;
  funnelStage: string;
  objective: string;
  title: string;
  summary: string;
  /** Link diretto al Reel Instagram o Facebook */
  permalink: string;
  /** Facoltativo: URL /embed esplicito; se vuoto viene generato automaticamente da permalink */
  embedUrl?: string;
  metrics: ReelMetric[];
  source: string;
};

/**
 * Converte automaticamente un permalink standard di Instagram o Facebook
 * nell'URL ufficiale /embed, evitando il caricamento di script esterni bloccanti.
 */
export function resolveMetaEmbedUrl(item: ReelItem): string | null {
  const raw = (item.embedUrl || item.permalink || "").trim();
  if (!raw || raw.includes("SOSTITUISCI_CON_ID")) {
    return null;
  }

  // Instagram Reel / Post -> https://www.instagram.com/reel/<ID>/embed/
  const igMatch = raw.match(/instagram\.com\/(?:reel|reels|p)\/([A-Za-z0-9_-]+)/i);
  if (igMatch?.[1]) {
    return `https://www.instagram.com/reel/${igMatch[1]}/embed/`;
  }

  // Facebook Embed già pronto
  if (raw.includes("facebook.com/plugins/video.php")) {
    return raw;
  }

  // Facebook Reel / Video standard -> plugins/video.php
  if (raw.includes("facebook.com/") || raw.includes("fb.watch/")) {
    const cleanFbUrl = raw.split("?")[0] ?? raw;
    return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(
      cleanFbUrl
    )}&show_text=false&width=360`;
  }

  return null;
}

export const reels: ReelItem[] = [
  {
    id: "reel-mastrangeli-awareness",
    platform: "instagram",
    client: "Mastrangeli Aldo S.r.l.",
    handle: "@mastrangeli_aldo_srl",
    agency: "Webshop",
    funnelStage: "01 // AWARENESS",
    objective: "Awareness & Copertura Locale",
    title: "Lavoro finito: Reel di Avezzano",
    summary:
      "Racconto visivo di un'abitazione in legno ultimata sul territorio: formato verticale pensato per massimizzare copertura locale e qualità percepita.",
    permalink: "https://www.instagram.com/reel/Dadl9egIDeg/",
    embedUrl: "",
    metrics: [
      {
        value: "81.053",
        label: "Persone raggiunte",
        detail: "Campagna Reel Avezzano (€ 110,63)",
      },
      {
        value: "28.325",
        label: "ThruPlay (≥ 15s)",
        detail: "Costo € 0,004 per visualizzazione",
      },
      {
        value: "3 / 3",
        label: "Valutazioni Meta",
        detail: "Sopra la media per qualità ed engagement",
      },
    ],
    source: "Meta Ads Manager & Business Suite · Mastrangeli Aldo S.r.l. (Webshop)",
  },
  {
    id: "reel-mastrangeli-leads",
    platform: "instagram",
    client: "Mastrangeli Aldo S.r.l.",
    handle: "@mastrangeli_aldo_srl",
    agency: "Webshop",
    funnelStage: "02 // LEAD GEN",
    objective: "Lead Generation da sito",
    title: "Dal reparto: Spazzolatura delle travi",
    summary:
      "Ripresa verticale dal reparto produttivo per valorizzare la lavorazione artigianale del legno e convertire l'interesse tecnico in richieste di preventivo.",
    permalink: "https://www.instagram.com/reel/DbfeB1HE1QY/",
    embedUrl: "",
    metrics: [
      {
        value: "18",
        label: "Contatti dal sito",
        detail: "Lead generati direttamente dal Reel",
      },
      {
        value: "€ 6,04",
        label: "Costo per contatto",
        detail: "Acquisizione su prodotto high-ticket",
      },
      {
        value: "97,1%",
        label: "Views da non-follower",
        detail: "Su Facebook (161.992 views mensili)",
      },
    ],
    source: "Meta Ads Manager & Insights · Mastrangeli Aldo S.r.l. (Webshop)",
  },
  {
    id: "reel-taxifyt",
    platform: "instagram",
    client: "TaxiFyt",
    handle: "@taxifyt",
    agency: "Webshop",
    funnelStage: "03 // LANCIO APP",
    objective: "Lancio App & Notorietà",
    title: "Lancio app TaxiFyt: il taxi per le tue cose",
    summary:
      "Reel verticale di lancio per il trasporto on-demand di oggetti ingombranti in Abruzzo con vettori verificati e prezzo chiaro prima di prenotare.",
    permalink: "https://www.instagram.com/reel/DfmiiMblEdI/",
    embedUrl: "",
    metrics: [
      {
        value: "61.466",
        label: "Persone raggiunte",
        detail: "Campagna Lancio App (11–29 nov 2026)",
      },
      {
        value: "12.786",
        label: "ThruPlay (≥ 15s)",
        detail: "Visualizzazioni ≥ 15s o complete a € 0,02",
      },
      {
        value: "52%",
        label: "Visualizzazioni ≥ 3s",
        detail: "Tenuta dell'hook · 88 condivisioni IG",
      },
    ],
    source: "Meta Ads Manager & IG Insights · TaxiFyt (Webshop, 30 ott – 29 nov 2026)",
  },
];
