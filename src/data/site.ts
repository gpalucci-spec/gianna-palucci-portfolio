export interface EducationItem {
  title: string;
  school: string;
  year?: string;
}

export interface CertificationItem {
  title: string;
  issuer: string;
  year?: string;
  url?: string;
}

export const site = {
  name: "Gianna Palucci",
  role: "Social Media Strategist & Marketer",
  tagline: "Unisco sensibilità artistica e pensiero data-driven per dare voce a chi vuole distinguersi online.",
  bio: "Sono una Social Media Strategist con una laurea magistrale in Arti Visive e una tesi in Semiotica del Visibile. Dal 2021 trasformo dati e insight in strategie social, campagne Meta Ads, blog e newsletter, prima da freelance e oggi in Webshop Pescara, per brand di settori molto diversi tra loro. Lavoro per far crescere community, engagement e vendite.",
  linkedin: "https://www.linkedin.com/in/gianna-palucci-217820176/",
  facebook: "https://www.facebook.com/profile.php?id=61566656033816",
};

export const education: EducationItem[] = [
  {
    title: "Laurea magistrale in Arti Visive",
    school: "Università di Bologna",
    year: "2019",
  },
  {
    title: "Laurea triennale in Beni Culturali e Ambientali",
    school: "Università dell'Aquila",
    year: "2015",
  },
];

export const certificationsUrl =
  "https://www.linkedin.com/in/gianna-palucci-217820176/details/certifications/";

export const certifications: CertificationItem[] = [
  {
    title: "Attestato Social Media Manager",
    issuer: "CIFAP Formazione",
    year: "2021",
  },
  // Per aggiungere altri attestati da LinkedIn, duplica un blocco qui sotto:
  // {
  //   title: "Nome della certificazione",
  //   issuer: "Ente emittente (es. Meta, Google, HubSpot)",
  //   year: "2024",
  // },
];

export const services = [
  { n: "01", title: "Strategia social", text: "[DESCRIZIONE]" },
  { n: "02", title: "Contenuti e copy", text: "[DESCRIZIONE]" },
  { n: "03", title: "Meta Ads", text: "[DESCRIZIONE]" },
  { n: "04", title: "Analisi e report", text: "[DESCRIZIONE]" },
];

export const navItems = [
  { id: "risultati", label: "Risultati" },
  { id: "chi-sono", label: "Chi sono" },
  { id: "casi-studio", label: "Casi studio" },
  { id: "servizi", label: "Servizi" },
  { id: "speaker", label: "Speaker" },
  { id: "cv", label: "CV" },
  { id: "contatti", label: "Contatti" },
];
