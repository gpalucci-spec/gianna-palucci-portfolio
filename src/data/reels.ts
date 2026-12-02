// Reel dei risultati in evidenza. Sostituisci i segnaposto con i dati reali.
// videoSrc: URL del file MP4 verticale (9:16). poster: URL dell'immagine di anteprima.
export type Metric = { value: string; label: string };
export type Reel = { id: string; client: string; videoSrc?: string; poster?: string; metrics: Metric[] };

export const reels: Reel[] = [
  { id: "reel-1", client: "[CLIENTE/SETTORE]", metrics: [{ value: "[VALORE]", label: "[METRICA]" }, { value: "[VALORE]", label: "[METRICA]" }, { value: "[VALORE]", label: "[METRICA]" }] },
  { id: "reel-2", client: "[CLIENTE/SETTORE]", metrics: [{ value: "[VALORE]", label: "[METRICA]" }, { value: "[VALORE]", label: "[METRICA]" }] },
  { id: "reel-3", client: "[CLIENTE/SETTORE]", metrics: [{ value: "[VALORE]", label: "[METRICA]" }, { value: "[VALORE]", label: "[METRICA]" }, { value: "[VALORE]", label: "[METRICA]" }] },
];
