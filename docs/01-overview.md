# 01 — Mål, prinsipper og referanse-eksempel

## Hva dette er

Furunes er et multi-tenant prosjektstyringsverktøy. Sprint-basert (to-ukers sprinter), med prosjekter, oppgaver, filer, bilder og budsjett. Først bygget for et to-personers privat husprosjekt (Vestnes), arkitektonisk forberedt for jobb-team og kunder.

## Hovedmål

Felles oversikt over prosjekter med klare oppgaver, fremdrift, dokumenter, bilder og budsjett. Lavt friksjon nok til at det faktisk brukes over tid. Skalerbart fra to-personers privat bruk til jobb-team.

## Designprinsipper

1. **Mobil først.** Alt må fungere bra på telefon — oppdatering skjer ute i hagen, i bua, på byggevarehuset, eller i møter.
2. **Få klikk til vanlige handlinger.** Endre status på en oppgave skal være ett klikk. Legge til kostnad to klikk.
3. **Aldri tom skjerm.** Onboarding/eksempeldata fra start. Ingen "lag ditt første prosjekt"-skjermer som blokkerer.
4. **Sprint-rytme.** To-ukers sprinter strukturerer arbeidet, men oppgaver kan eksistere uten å være i en sprint (backlog).
5. **Hierarki uten kompleksitet.** Maks tre nivåer: Prosjekt → Delprosjekt → Oppgave. Ikke ubegrenset dybde.
6. **Områdebasert isolasjon.** Hver bruker kan ha tilgang til flere områder (privat hus, jobb, etc.) som er fullstendig isolert fra hverandre. Data lekker aldri på tvers.

## Eksplisitt utenfor scope for v1

- AI-funksjoner (legges til senere som egen modul)
- Gantt/tidslinje-visning
- Påminnelser via epost/push (kun invitasjons-epost)
- Eksterne integrasjoner (kalender, etc.)
- Fakturering / betalt plan (multi-tenant er forberedt for det, men ikke aktivt)

## Referanse-eksempel: Garasje → Fundament → Betong

Dette er det kanoniske eksempelet som viser hvordan datamodellen brukes. Bruk det som mental sjekk når UI-valg tas.

**Område:** "Vestnes" (slug: `vestnes`)
- Medlemmer: Ørjan (owner), samboer (member)

**Prosjekt** (level 0, area = Vestnes): "Garasje"
- Status: `active`
- Beskrivelse: "Bygge ny garasje 6x8m på vestsiden av huset"
- Notater (markdown-felt på prosjekt): overordnede tegninger, kommune-info, hovedplan

**Delprosjekt** (level 1, parent = Garasje, area = Vestnes): "Fundament"
- Status: `active`
- Beskrivelse: "Plate på mark med kantisolasjon"
- Notater: tekniske krav, dimensjoner

**Oppgave** (project_id = Fundament): "Bestille og motta betong"
- Status: `active`
- Tildelt: Ørjan
- Estimert: 4 timer
- **Notes (markdown):**
  ```
  ## Leverandører vurdert
  - Sylteosen Betong: 12 000 kr, levering 28. mai, B30 M60
  - NorBetong: 14 500 kr, levering 30. mai
  - Veidekke: 13 200 kr, levering 5. juni
  
  ## Beslutning
  Valgte Sylteosen 14. mai — best pris og tidligst levering.
  
  ## Status
  Bestilt, venter levering.
  ```
- **Filer på oppgaven:** `tilbud-sylteosen.pdf`, `tilbud-norbetong.pdf`, `bestillingsbekreftelse.pdf`
- **Bilder på oppgaven:** Bilde av leveringsplass, måltagning av plate
- **Kommentarer:** "Husk å avtale plassering med sjåføren — Ørjan, 14. mai"
- **Budsjettpost (på Garasje-prosjektet):** "Betong fundament", estimert 12 000, faktisk 12 450 (+ leveringstillegg)

**URL til oppgaven:** `furunes.no/vestnes/projects/{garasje-uuid}/tasks/{betong-uuid}`

**Søk på "betong" innen Vestnes** finner:
- Oppgaven "Bestille og motta betong" (treff i tittel og notater)
- Eventuelle kommentarer som nevner betong
- Filer med "betong" i navnet

Søk fra et annet område (f.eks. Vektra) finner *ingenting* relatert til denne betong-oppgaven — områdene er fullstendig isolerte.

**Visning på Garasje-prosjektet (toppnivå):** Filer-tabben viser default *alle* filer fra Garasje + Fundament + alle oppgaver — så betong-tilbudene dukker opp her, selv om de er knyttet direkte til oppgaven.
