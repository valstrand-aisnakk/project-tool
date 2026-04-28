# 04 — Sider og navigasjon

## URL-struktur

URL-mønsteret bruker området som første segment etter domenet, slik at det er tydelig hvilket område du er i.

```
/login                                     Magic link-innlogging
/invite/[token]                            Akseptere invitasjon
/                                          Redirect til siste brukte område, eller /areas
/areas                                     Liste over dine områder
/areas/new                                 Opprett nytt område

/[areaSlug]                                Dashboard for området
/[areaSlug]/sprint                         Aktiv sprint — Kanban på tvers
/[areaSlug]/sprint/planning                Sprint-planlegging
/[areaSlug]/sprint/retro                   Retrospektiv for inneværende sprint
/[areaSlug]/sprint/history                 Tidligere sprinter
/[areaSlug]/priorities                     Prioriterings-oversikt på tvers
/[areaSlug]/projects                       Liste over alle prosjekter
/[areaSlug]/projects/[id]                  Prosjektside med tabs
/[areaSlug]/projects/[id]/[subId]          Delprosjektside
/[areaSlug]/projects/[id]/tasks/[taskId]   Oppgave-detaljside
/[areaSlug]/budget                         Budsjett-oversikt
/[areaSlug]/files                          Alle filer
/[areaSlug]/search?q=...                   Globalt søk innen området
/[areaSlug]/settings                       Områdeinnstillinger
/[areaSlug]/settings/members               Medlemmer + invitasjoner
/[areaSlug]/settings/danger                Slett område (kun owner)
```

**Identifikatorer i URL:** For prosjekter brukes UUID i v1. Senere kan vi vurdere slugs hvis det blir behov.

## Sidebar (desktop, ≥ 768px)

Persistent venstre-sidebar (200px bred) på alle sider innenfor et område.

**Struktur (ovenfra-ned):**

1. **Områdevelger** — viser nåværende område med ikon og navn, klikkbar dropdown for å bytte. Inkluderer "Opprett nytt område" og "Mine områder" som siste valg.
2. **Hovedmeny:**
   - 📊 Dashboard (`/[areaSlug]`)
   - ⚡ Sprint (`/[areaSlug]/sprint`)
   - 🎯 Prioriteringer (`/[areaSlug]/priorities`)
   - 📁 Prosjekter (`/[areaSlug]/projects`)
   - 💰 Budsjett (`/[areaSlug]/budget`)
   - 📎 Filer (`/[areaSlug]/files`)
   - 🔍 Søk (`/[areaSlug]/search`) — med ⌘K-hint
3. **Annet:**
   - ⚙️ Innstillinger (`/[areaSlug]/settings`)
4. **Profil-blokk** (nederst) — avatar + navn, klikkbar for å logge ut

**Aktiv-state:** Pågående side får bakgrunnsfarge `var(--background-info)` og tekstfarge `var(--text-info)`.

**Brødsmuler:** Vises i topp-bar over hovedinnhold for nivåer dypere enn én (delprosjekt, oppgave).

## Mobil-navigasjon (< 768px)

Bottom navigation med 5 ikoner (touch-targets ≥ 44px):

| Ikon | Tekst | Lenke |
|---|---|---|
| 📊 | Hjem | `/[areaSlug]` |
| ⚡ | Sprint | `/[areaSlug]/sprint` |
| 📁 | Prosjekt | `/[areaSlug]/projects` |
| 🔍 | Søk | `/[areaSlug]/search` |
| ☰ | Mer | Åpner full sidebar som overlay |

**"Mer"-overlay** viser hele desktop-sidebaren som drawer fra venstre — inkludert Prioriteringer, Budsjett, Filer og Innstillinger som ikke har egen plass i bottom nav.

**Topp-bar på mobil:** Områdeikon + navn (klikkbar for å bytte), brødsmuler, og søk-ikon.

## Dashboard (`/[areaSlug]`)

Forsiden gir umiddelbar puls — hva er status nå, hva venter på meg, hva har skjedd nylig.

### Layout

Tre seksjoner stablet vertikalt:

1. **KPI-rad** (4 kort på desktop, 2x2 grid på mobil)
2. **Aktiv sprint** (én linje med fremdriftsbar)
3. **To-kolonne bunn** (mine oppgaver + aktivitet) — stables på mobil

### KPI-kortene (4 stk)

Hvert kort er klikkbart og leder til relevant filtrert visning:

| Kort | Hovedtall | Subtekst | Klikk leder til |
|---|---|---|---|
| Aktive prosjekter | Antall prosjekter med status `active` | "av X totalt" | `/[areaSlug]/projects?status=active` |
| Mine åpne oppgaver | Antall oppgaver tildelt meg, status ≠ `done`/`parked` | "X i denne sprinten" | `/[areaSlug]/sprint?assignee=me` |
| Sprint-fremdrift | % oppgaver i `done` av aktiv sprint | "X dager igjen" | `/[areaSlug]/sprint` |
| Budsjett / margin | Avhenger av `area.tracks_income` (se under) | Avhenger av `area.tracks_income` | `/[areaSlug]/budget` |

**Det fjerde KPI-kortet tilpasser seg området:**

- **`tracks_income = false` (typisk husprosjekter, f.eks. Vestnes):**
  - Hovedtall: % faktisk kostnad / estimert kostnad
  - Subtekst: "Xk av Yk brukt"

- **`tracks_income = true` (typisk jobb-områder):**
  - Hovedtall: estimert margin i kr (eller faktisk margin hvis prosjektene er ferdige)
  - Subtekst: "X% margin på Yk omsetning"

Server Component beregner dette ved å summere alle aktive prosjekters `project_estimated_cost()`/`project_actual_cost()` og — for jobb-områder — `project_estimated_income()`/`project_actual_income()` (se `03-data-model.md`).

**Beregning:** En Server Component med en SQL-spørring per kort (kan kombineres til én med CTEs hvis ytelse blir et problem).

### Aktiv sprint-blokk

Vises kun hvis det finnes en sprint med status `active`:
- Sprint-navn og dato-range
- Sprint-mål (én setning)
- Stripebar med fire farger: ferdig (grønn) / aktiv (gul) / review (blå) / skal gjøres (grå)
- Tall under: "X ferdig · Y aktive · Z review · W skal gjøres"
- "Se full sprint →" lenke

Hvis ingen aktiv sprint: kort "Ingen aktiv sprint. [Planlegg neste sprint →]"

### Mine oppgaver

Liste over oppgaver der `assigned_to = current_user` og status ∈ `{planned, active, review}`. Sortert etter:
1. Status (`active` først, så `review`, så `planned`)
2. Due date (stigende, null sist)

Begrenset til 5 oppgaver med "Vis alle (N)"-lenke nederst. Hver rad viser avatar med initialer (22px, bakgrunn = `profiles.color`) — selv om alle radene er tildelt deg, holder det visuell konsistens med øvrige oppgavelister.

### Aktivitets-feed

Siste 10 hendelser hentet via `get_area_activity()` (se `03-data-model.md`). Format: avatar (initialer) + setning + relativ tid.

Eksempler:
- "Samboer fullførte 'Avtale med Sylteosen' · 2 t siden"
- "Du lastet opp tilbud-sylteosen.pdf · 4 t siden"
- "Ørjan opprettet oppgaven 'Bestille betong' · i går"

Bruker `date-fns` med norsk locale: `formatDistanceToNow(date, { locale: nb, addSuffix: true })`.

## Prioriterings-side (`/[areaSlug]/priorities`)

Samlet visning av alt med prioritet på tvers av prosjekter, delprosjekter og oppgaver. Hovedformål: vise hva som haster og hva totalkostnaden ville vært hvis man bare jobbet med høy-prioritet-elementer (eller høy + normal). På jobb-områder vises også tilhørende inntekt og margin.

Tre seksjoner stablet vertikalt:

### 1. Oppsummering øverst (`<PrioritySummary>`)

Tre linjer med kumulative summer.

**`tracks_income = false` (typisk husprosjekter):**
- "Høy prioritet: 45 000 kr i kostnad (3 prosjekter, 8 oppgaver)"
- "Pluss normal: 78 000 kr totalt (5 prosjekter, 14 oppgaver)"
- "Pluss lav: 92 000 kr totalt"

**`tracks_income = true` (typisk jobb-områder):**
- "Høy prioritet: 320k inntekt, 180k kostnad, margin 140k (3 prosjekter)"
- "Pluss normal: 500k inntekt, 290k kostnad, margin 210k"
- "Pluss lav: 580k inntekt, 340k kostnad, margin 240k"

Tallene henter rollup-funksjonene fra `03-data-model.md`. Filterstatusen i seksjon 2 (over/under) påvirker IKKE oppsummeringen — den er alltid kumulativ over alle ikke-fullførte/parkerte elementer.

### 2. Filter-rad

- **Type:** Alle / Prosjekter / Delprosjekter / Oppgaver (segmented control)
- **Status:** "Skjul ferdige og parkerte" (toggle, default på)
- **Tildelt:** Alle / Mine (kun relevant for oppgaver — viser hele området når Prosjekter eller Delprosjekter er valgt)
- Områdefilter er implisitt — kun aktive områder vises (bestemmes av URL-en og RLS)

### 3. Liste (`<PriorityList>`)

Sortering: `priority` DESC (high → normal → low) → `status` → `due_date`.

Hver rad:
- Type-ikon til venstre: 📁 prosjekt, 📂 delprosjekt, ✓ oppgave
- Navn (klikkbar — navigerer til prosjektet/delprosjektet/oppgaven)
- Brødsmuler-kontekst under navnet (f.eks. "Garasje › Fundament" for en oppgave på Fundament)
- `<StatusPill>`
- `<PriorityPill>` (rød = high, gul = normal, grå = low)
- *(kun for oppgaver)* avatar med initialer for tildelt person (22px)
- Estimert kostnad til høyre
- *(kun ved tracks_income)* også estimert inntekt og margin

Klikk på rad → router push til relevant detaljside.

## Prosjektside (`/[areaSlug]/projects/[id]`)

Tabs (i denne rekkefølgen):

1. **Oppgaver** (default) — alle oppgaver gruppert etter status (Kanban). Hvert TaskCard viser avatar med initialer (24px) for tildelt person — `null` skjuler avataren.
2. **Delprosjekter** — vises kun hvis prosjektet har children
3. **Filer** — opplastede dokumenter
4. **Bilder** — galleri med caption og dato
5. **Budsjett** — se "Budsjett-tab" under
6. **Notater** — fritekst markdown-felt på prosjektet

**Arv av filer/bilder oppover i hierarkiet:** På et prosjekt vises som default *alle* filer og bilder som tilhører prosjektet selv, dets delprosjekter, og oppgavene under disse. Toggle "Vis kun for dette prosjektet" filtrerer ned.

### Budsjett-tab

Tre vertikale seksjoner. Inntekt og margin vises kun hvis `area.tracks_income = true`.

**1. Sammendrag (kort med tall, øverst):**

- Estimert kostnad: `kr X` (fra `project_estimated_cost()`)
- Faktisk kostnad: `kr Y` (fra `project_actual_cost()`)
- Avvik: `±Z` (gul hvis over estimat, grønt hvis under)
- *(kun ved tracks_income)* Estimert/faktisk inntekt og margin (fra `project_estimated_margin()` / `project_actual_margin()`)

**2. Oppgavekostnader rullet opp:**

Tabell gruppert per delprosjekt:
- Hver rad: oppgavetittel, estimert kostnad, faktisk kostnad, status, avatar for tildelt person (22px)
- Subtotaler per delprosjekt
- Direkte oppgaver under prosjektet (uten delprosjekt) i egen gruppe "Direkte oppgaver"

**3. Andre kostnader:**

Eksisterende `budget_items`-tabell — for kostnader som ikke er knyttet til en oppgave (kommunale gebyrer, generelle materialer, etc.). Inline-redigering, kvittering kan knyttes til som fil.

## Oppgave-detaljside (`/[areaSlug]/projects/[id]/tasks/[taskId]`)

Oppgaver er rikere enn et tittel-felt — de er arbeidspakker som kan inneholde research, beslutninger og dokumenter.

### Desktop-layout (to kolonner)

**Header (full bredde):**
- Brødsmuler: `Vestnes / Garasje / Fundament / Bestille og motta betong`
- Tittel (inline-redigerbar)
- Status-pill (klikkbar dropdown)
- Tildelt person (avatar med initialer 24-32px, `profiles.color` som bakgrunn — klikkbar dropdown for å bytte tildeling)
- Sprint-tilknytning, due date, estimert/faktisk timer
- **Økonomi-rad:** estimert kostnad + faktisk kostnad (alltid synlig); estimert inntekt + faktisk inntekt (kun hvis `area.tracks_income = true`). Fire kompakte tall-inputs med `kr`-suffix på rad på desktop, 2×2 grid på mobil. Inline-lagres ved blur.

**Hovedkolonne (venstre):**
- Beskrivelse: kort tekst (inline-redigerbar)
- **Notater (markdown-editor) — hovedfeltet:**
  ```
  ## Leverandører vurdert
  - Sylteosen Betong: 12 000 kr
  - NorBetong: 14 500 kr
  - Veidekke: 13 200 kr
  
  ## Beslutning
  Valgte Sylteosen — best pris og leveringstid.
  ```
- Kommentar-tråd (med "Skriv kommentar"-felt nederst)

**Sidekolonne (høyre, 240px):**
- Dokumenter (filer knyttet til oppgaven)
- Bilder (thumbnails)

### Mobil-layout

Alt stables vertikalt:
1. Header med brødsmuler, tittel
2. Status, sprint-info, frist (kompakt grid)
3. Beskrivelse
4. Notater (kollapsbar accordion på små skjermer)
5. Dokumenter
6. Bilder
7. Kommentarer

### Markdown-editor

Bruker `@uiw/react-md-editor`:
- Toggle mellom skrive-modus og forhåndsvisning
- Toolbar med bold, italic, lister, lenker, kodeblokker
- Kort-katter: ⌘B, ⌘I, ⌘K (lenke)
- Auto-save på blur (debounced 2 sek)
