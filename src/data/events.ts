export interface SpeakerEvent {
  name: string;
  date?: string;
  talk: string;
  photo?: string;
  youtubeId?: string;
  videoSrc?: string;
  aspect?: "16/9" | "9/16";
}

export const events: SpeakerEvent[] = [
  {
    name: "Innovative Days — Pescara",
    date: "Novembre 2023",
    talk: "Strategie di Successo nei Social Media",
    youtubeId: "4MJxrwt5U5g",
    aspect: "16/9",
  },
];
