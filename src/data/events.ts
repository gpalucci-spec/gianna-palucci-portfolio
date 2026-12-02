// Eventi come speaker. photo: URL della foto (facoltativa).
export type SpeakerEvent = { name: string; talk: string; date?: string; photo?: string };

export const events: SpeakerEvent[] = [
  { name: "Innovative Days", talk: "[TITOLO SPEECH]", date: "[DATA]" },
];
