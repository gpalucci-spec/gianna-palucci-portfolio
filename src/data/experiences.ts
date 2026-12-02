// Esperienze per la timeline del CV, dalla più recente.
export type Experience = { role: string; company: string; years: string; description?: string };

export const experiences: Experience[] = [
  { role: "[RUOLO]", company: "[AZIENDA]", years: "[ANNI]", description: "[DESCRIZIONE]" },
  { role: "[RUOLO]", company: "[AZIENDA]", years: "[ANNI]", description: "[DESCRIZIONE]" },
  { role: "[RUOLO]", company: "[AZIENDA]", years: "[ANNI]", description: "[DESCRIZIONE]" },
];

// Link al CV in PDF: sostituisci con l'URL reale (es. "/cv-gianna-palucci.pdf" in public/).
export const cvPdfUrl = "#[LINK CV PDF]";
