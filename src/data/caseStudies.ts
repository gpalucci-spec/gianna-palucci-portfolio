// Casi studio. image: URL dell'immagine di copertina (facoltativa).
export type CaseStudy = { id: string; image?: string; sector: string; title: string; goal: string; result: string; strategy: string; results: string[] };

const placeholder = (n: number): CaseStudy => ({
  id: `caso-${n}`,
  sector: "[SETTORE]",
  title: `[NOME PROGETTO ${n}]`,
  goal: "[OBIETTIVO]",
  result: "[RISULTATO PRINCIPALE]",
  strategy: "[STRATEGIA]",
  results: ["[RISULTATO 1]", "[RISULTATO 2]", "[RISULTATO 3]"],
});

export const caseStudies: CaseStudy[] = [placeholder(1), placeholder(2), placeholder(3), placeholder(4)];
