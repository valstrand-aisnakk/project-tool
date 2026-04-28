# 05 — Funksjoner

## Filhåndtering

### Storage-buckets i Supabase

- `documents` — alle dokumenter (PDF, docx, etc.)
- `photos` — originale bilder
- `thumbnails` — autogenererte thumbnails

### Path-konvensjon

```
documents/{area_id}/{project_id}/{file_id}-{filename}
photos/{area_id}/{project_id}/{photo_id}.jpg
thumbnails/{area_id}/{project_id}/{photo_id}-thumb.jpg
```

`area_id` er med for ekstra isolasjon.

### Maks-størrelse

50 MB per fil for v1. Bilder komprimeres på klient-siden før upload (`browser-image-compression`).

### Kategorisering ved opplasting

Filer må knyttes til et prosjekt eller en oppgave ved opplastning. Det finnes ingen "innboks" — dette er bevisst for å holde struktur. Upload-dialogen krever valg av prosjekt (og evt. oppgave) før knappen blir aktiv.

### Sikkerhet

Bruk signed URLs med 1 times utløp for nedlasting. Aldri eksponer storage-paths direkte.

### Thumbnail-generering

Edge Function trigget på upload til `photos`-bucket. Genererer 400px-thumbnail og lagrer i `thumbnails`-bucket.

## Globalt søk

### Hva som søkes

- Prosjekt-navn, -beskrivelse, -notater
- Oppgave-tittel, -beskrivelse, -notater
- Kommentar-tekst
- Filnavn (substring-match)

### UI

- Søkeikon i topp-bar/sidebar på alle sider innenfor et område
- Cmd/Ctrl+K åpner søk fra hvor som helst
- Result-side viser treff gruppert etter type med utdrag (`ts_headline`)
- Søk er alltid begrenset til aktivt område (RLS sørger for dette automatisk)

### Implementasjon

Bruker Postgres-funksjoner fra `03-data-model.md`. Eksempel-kall fra Server Component:

```ts
const supabase = createServerClient();
const [tasksResult, projectsResult, commentsResult] = await Promise.all([
  supabase.rpc('search_tasks', { q: query, _area_id: areaId }),
  supabase.rpc('search_projects', { q: query, _area_id: areaId }),
  supabase.rpc('search_comments', { q: query, _area_id: areaId }),
]);
```

## Sprint-flyt

### Sprint-planlegging (mandag, første dag av sprint)

1. Gå til `/[areaSlug]/sprint/planning`
2. Venstre kolonne: backlog (alle oppgaver uten sprint, gruppert per prosjekt)
3. Høyre kolonne: sprintens oppgaver
4. Drag oppgaver mellom kolonnene
5. Tildel hver oppgave til en person
6. Sett sprint-mål (kort tekst)
7. Trykk "Start sprint" — sprinten får status `active`

### Daglig bruk

1. Åpne `/[areaSlug]` på mobil — se aktiv sprint, dine oppgaver øverst
2. Trykk på en oppgave → endre status, legg til kommentar, last opp bilde
3. Eller gå direkte til prosjektet for å se helheten

### Sprint-retro (siste dag)

1. Gå til `/[areaSlug]/sprint/retro`
2. Tre felter: "Hva gikk bra", "Hva gikk ikke", "Til neste gang"
3. Trykk "Avslutt sprint" — sprinten får status `completed`
4. Oppgaver som ikke er ferdig flyttes til backlog (eller neste sprint hvis valgt)

### Legge til kostnad

1. Inne på prosjekt → Budsjett-tab → "Ny post"
2. Beskrivelse, kategori, estimert beløp
3. Når kjøpt: oppdater faktisk beløp, dato, last opp kvittering
4. Total vises øverst (estimert vs. faktisk, +/- avvik)

## Innloggings- og onboarding-flyt

### Førstegangs innlogging (uten invitasjon)

1. Bruker går til `/` (eller annen beskyttet side) → redirect til `/login`
2. På `/login`: skriv inn epost → trykk "Send lenke"
3. Supabase sender magic link
4. Klikk lenke → tilbake i appen
5. Trigger oppretter `profiles`-rad automatisk
6. Bruker har ingen områder ennå → redirect til `/areas`
7. Tom-tilstand viser to valg: "Opprett nytt område" eller "Venter du på en invitasjon?"
8. Hvis "Opprett": navn + ikon → område opprettes med bruker som `owner` → redirect til `/[slug]`

### Innlogging via invitasjon

1. Owner sender invitasjon fra `/[area]/settings/members`
2. System genererer token og sender epost (via Resend) med lenke `/invite/[token]`
3. Mottaker klikker lenke
4. Hvis ikke innlogget: `/login` → magic link → tilbake til `/invite/[token]`
5. Server validerer token, oppretter `area_members`-rad med riktig rolle
6. Marker invitasjonen som akseptert
7. Redirect til `/[areaSlug]`

### Sesjon

- Magic link-sesjon varer 30 dager
- Aktivt område lagres i httpOnly-cookie (`furunes_area`)
- Ved innlogging: hvis cookie peker på et område brukeren fortsatt er medlem av → gå dit. Ellers → `/areas`.

### Områdeskifte

1. Bruker klikker områdevelger i sidebar
2. Dropdown viser alle områder brukeren er medlem av (med ikon, navn, rolle)
3. Klikk på et område → cookie oppdateres → naviger til `/[newSlug]`

### Tilgangskontroll

- **RLS** håndterer all data-tilgangskontroll på databasenivå
- **Middleware** validerer at brukeren er medlem av området i URL-en, ellers 404 (ikke 403 — ikke avslør at området finnes)
- **UI** skjuler handlinger som krever owner-rolle for ikke-owners (RLS er den faktiske beskyttelsen)

## PWA

V1 inkluderer minimal PWA-støtte slik at appen kan installeres på mobilens hjemskjerm:
- `manifest.json` med navn, ikon, tema-farge
- Service worker for offline-fallback (kun statiske assets — ingen offline-mutering i v1)
- Apple touch icons for iOS-installering

Full offline-støtte er utenfor scope for v1.
