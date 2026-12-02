# Gianna Palucci Portfolio

Crea il sito personale di Gianna Palucci, Social Media Strategist & Marketer. Sito one-page a scorrimento lungo, solo in italiano, responsive e curato su mobile. Serve a tre cose: personal brand/portfolio, trovare clienti freelance, CV online.

RIFERIMENTO DI STILE: landing di un'agenzia social-first (tipo darencurtis.sk): blocchi grandi e decisi, video protagonisti, numeri dei risultati molto in evidenza, sezioni che alternano sfondi chiari e scuri, griglie di card, titoli grandi. NON copiare testi, loghi o immagini di quel sito.

PALETTE (usare solo questi colori più un quasi-nero #1A1A1A per il testo e un bianco caldo #FFFDF5 per gli sfondi chiari):
- Verde oliva #6B8F24
- Senape #E6B65B
- Rosso scuro #8A0000 (sezioni scure, CTA principali)
- Giallo chiaro #F0E78E (sfondi di sezione, evidenziazioni)
- Corallo #CD5B5B (accenti, hover)
Verifica che il contrasto testo/sfondo sia leggibile (WCAG AA).

FONT: Fraunces per i titoli, DM Sans per il testo (Google Fonts).

SEZIONI, in quest'ordine:
1. Header fisso con nome "Gianna Palucci" e menu: Risultati, Chi sono, Casi studio, Servizi, Speaker, CV, Contatti. Menu hamburger su mobile.
2. Hero: nome, ruolo "Social Media Strategist & Marketer", frase segnaposto [FRASE DI PRESENTAZIONE], pulsante "Contattami" che scorre ai contatti.
3. Risultati in evidenza: 3 card verticali con un video reel 9:16 (player con poster, muto, autoplay in loop quando visibile) affiancato a 2-3 metriche grandi. Metriche e nomi come segnaposto: [METRICA], [VALORE], [CLIENTE/SETTORE].
4. Chi sono: foto segnaposto + testo segnaposto [BIO]. Riquadro formazione: Laurea in Beni Culturali (Università dell'Aquila), Laurea magistrale in Arti Visive (Università di Bologna).
5. Casi studio: griglia di 4 card (immagine, settore, obiettivo, risultato principale), tutto segnaposto. Ogni card apre un modale con Obiettivo / Strategia / Risultati.
6. Servizi: 4 riquadri numerati 01-04: Strategia social, Contenuti e copy, Meta Ads, Analisi e report. Descrizioni brevi segnaposto [DESCRIZIONE].
7. Speaker: card con foto, nome evento ("Innovative Days" come primo evento), titolo dell'intervento segnaposto [TITOLO SPEECH].
8. CV: timeline delle esperienze con voci segnaposto [RUOLO] [AZIENDA] [ANNI], pulsante "Scarica il CV (PDF)" con link segnaposto.
9. Contatti: modulo (nome, email, messaggio, checkbox privacy obbligatoria), link a LinkedIn e Instagram segnaposto.
10. Footer semplice con nome, link social, "Torna su".

REGOLE:
- Tutti i contenuti non forniti devono restare segnaposto ben visibili tra parentesi quadre. Non inventare numeri, clienti, esperienze o citazioni.
- Animazioni leggere: fade/slide all'ingresso delle sezioni, contatori animati per i numeri, hover sulle card. Niente effetti pesanti.
- Struttura i contenuti (casi, reel, esperienze, eventi) in file di dati separati, così si aggiornano facilmente.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/a6930e08-dca9-4581-b35c-eb0558bf01a8).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
