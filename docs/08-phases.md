# 08 — Implementasjonsfaser

Hver fase er en avgrenset enhet du kan be Claude Code om å implementere isolert. Test og commit etter hver fase før du går videre.

## Fase 0 — Oppsett (manuelt)

Dette gjør du selv før Claude Code starter — se `02-stack-and-setup.md` for detaljer.

- Opprett Supabase-prosjekt
- Opprett Git-repo og Vercel-prosjekt
- Sett miljøvariabler
- Opprett tomt Next.js 15-prosjekt: `pnpm create next-app furunes --typescript --tailwind --app`
- Installer shadcn: `pnpm dlx shadcn@latest init`
- Lim inn `AGENTS.md`, `CLAUDE.md`, `README.md`, `.cursor/mcp.json` og `docs/`-mappen i repoet

## Fase 1 — Datamodell og auth

- Kjør SQL-migrasjonene fra `03-data-model.md` (alle tabeller)
- Sett opp RLS-policyene fra start (helper-funksjoner + policyer)
- Sett opp Supabase JS-client (server + client + middleware)
- Bygg `/login`-siden med magic link-flyt
- Implementer Supabase trigger som oppretter `profiles`-rad ved ny `auth.users`
- Generer TypeScript-typer fra Supabase

**Akseptanse:** Du kan logge inn med din epost og lande på en placeholder-side. Postgres viser ingen feil ved RLS-aktivering. Typer er generert.

## Fase 2 — Områder (areas) og navigasjon

- `/areas`-side: liste over dine områder (tom-tilstand for nye brukere)
- `/areas/new`: opprett område (navn, slug auto-generert, ikon-velger)
- `/[areaSlug]/layout.tsx`: validerer medlemskap, henter `areaId`
- `<AppShell>` med komponentene fra `06-components.md`:
  - `<Sidebar>` (desktop) med `<AreaSwitcher>` øverst, hovedmeny, profil
  - `<TopBar>` med breadcrumbs og søkeikon
  - `<MobileBottomNav>` med 5 ikoner + "Mer"-drawer
- Cookie-håndtering for sist brukte område
- `/[areaSlug]`: placeholder-dashboard "Velkommen til [navn]"
- `/[areaSlug]/settings`: rediger navn, ikon, slug + "Spor inntekt"-toggle (`area.tracks_income`)
- `/[areaSlug]/settings/members`: liste medlemmer + roller
- Invitasjons-flyt:
  - Owner inviterer via epost fra members-side
  - Server-side route som genererer token og sender epost (via Resend)
  - `/invite/[token]`-side validerer og legger til medlem
- `/[areaSlug]/settings/danger`: slett område (kun owner, krever bekreftelse)

**Akseptanse:** Du kan opprette område "Vestnes" med deg som owner, invitere samboeren via epost, og hun kan akseptere. Du kan opprette et til område "Test" og switche mellom dem. Sidebar er synlig på desktop og bottom nav på mobil.

## Fase 3 — Prosjekter (CRUD)

- `/[areaSlug]/projects`-side med kort-grid (kun toppnivå-prosjekter, level 0)
- Opprett/rediger/slett prosjekt (dialog) — alltid med implisitt `area_id` fra context
- Hierarki: opprett delprosjekt fra prosjektsiden ("Nytt delprosjekt"-knapp). Får `level=1` og `parent_id`
- Delprosjekter kan ikke ha egne delprosjekter (UI skjuler knapp på delprosjektsider, DB-constraint hindrer)
- Prosjektside med tabs (kun "Notater" og "Delprosjekter" virker så langt)
- Brødsmuler øverst: `Vestnes / Garasje / Fundament`
- Prioritet (low/normal/high) som felt på opprettelse-dialog og synlig som `<PriorityPill>` på prosjektkort
- `estimated_income`/`actual_income`-felt på prosjektsiden — kun synlig hvis `area.tracks_income = true`

**Akseptanse:** Du kan opprette prosjektet "Garasje" med delprosjekter "Fundament", "Reisverk" og "Tak". Du kan ikke opprette et delprosjekt under "Fundament". Hvis du oppretter et prosjekt i Vestnes, ser du det ikke i Test-området.

## Fase 4 — Oppgaver og Kanban

- Oppgave-CRUD koblet til prosjekt
- Tab "Oppgaver" på prosjektside med fire kolonner (planned/active/review/done)
- Drag-and-drop med dnd-kit
- Tildel til person (kun medlemmer av området), priority, due date, timer
- `estimated_cost`/`actual_cost`-felt på oppgave-detaljsiden (alltid synlig)
- `estimated_income`/`actual_income`-felt på oppgave-detaljsiden (kun hvis `area.tracks_income = true`)
- **Oppgave-detaljside (`/[areaSlug]/projects/[id]/tasks/[taskId]`)** med:
  - Inline-redigering av tittel/status
  - Markdown-editor for `notes`-feltet
  - Live preview-toggle
  - Kommentar-tråd med tidsstempler
- `<TaskDetailDrawer>` for raskt-trykk fra Kanban (slide-in på desktop, full-screen på mobil)
- `<StatusPill>`-komponent gjenbrukes overalt

**Akseptanse:** Du kan opprette oppgaven "Bestille og motta betong" under Garasje → Fundament, skrive research om tre leverandører i markdown-notatfeltet, og se det fint formattert i preview-modus. Du kan dra oppgaven mellom kolonner.

## Fase 5 — Sprinter

- `/[areaSlug]/sprint`-side med Kanban på tvers av prosjekter
- `/[areaSlug]/sprint/planning` med drag fra backlog
- Start/avslutt sprint
- `/[areaSlug]/sprint/retro` med tre felter
- `/[areaSlug]/sprint/history` med tidligere sprinter

**Akseptanse:** Du kan planlegge en to-ukers sprint i Vestnes, jobbe i den, og avslutte med retro. Sprinter i Vestnes vises ikke i andre områder.

## Fase 6 — Filer og bilder

- `<FileUploader>`-komponent med Supabase Storage
- Filer-tab på prosjekt og oppgave (krever valg av prosjekt/oppgave ved opplasting)
- Bilder-tab med galleri og lightbox
- Klient-side bildekomprimering før upload
- Thumbnail-generering (Edge Function)
- Arvet visning: prosjektside viser også filer fra delprosjekter og oppgaver under
- Storage-paths inkluderer `area_id` for isolasjon

**Akseptanse:** Du kan laste opp en PDF på betong-oppgaven og se den både på oppgaven og på Garasje-prosjektet. Filer i et område er ikke tilgjengelige fra et annet område.

## Fase 7 — Globalt søk

- SQL-migrasjon med `search_vector`-kolonner og GIN-indekser
- Postgres-funksjoner `search_projects`, `search_tasks`, `search_comments`
- `<GlobalSearch>`-komponent med Cmd/Ctrl+K-trigger
- `/[areaSlug]/search`-side med grupperte resultater og treff-utdrag
- Søkeikon i topp-bar/sidebar

**Akseptanse:** Søk på "betong" innen Vestnes finner oppgaven, viser et utdrag fra notatene, og lenker direkte til oppgaven. Søk i et annet område finner ikke betong-oppgaven.

## Fase 8 — Budsjett

- Kjør `20260428000001_finance_and_priority.sql` (legger til kostnad/inntekt-kolonner på tasks/projects, `tracks_income` på areas, og rollup-funksjonene). Kan også kjøres tidligere — kolonnene er nullable og funksjonene inerte til de kalles.
- Restrukturert Budsjett-tab på prosjektsiden med tre seksjoner:
  - Sammendrag øverst (estimert/faktisk kostnad fra `project_estimated_cost()`/`project_actual_cost()`, avvik, og — hvis `tracks_income` — inntekt og margin)
  - Oppgavekostnader rullet opp (gruppert per delprosjekt, med subtotaler)
  - Andre kostnader (eksisterende `budget_items` for ikke-oppgave-knyttede utgifter; inline-redigering, kvittering kan lastes opp)
- `/[areaSlug]/budget`-side med oversikt på tvers innen området (sum av rollup-funksjoner per aktivt prosjekt)
- Dashboard-KPI "Budsjett brukt" oppdateres til å bruke rollup og bytte mellom kostnad- og margin-visning basert på `area.tracks_income`

**Akseptanse:** Du kan logge byggevareutgifter på Garasje-prosjektet (både via oppgaver med `estimated_cost`/`actual_cost` og via `budget_items` direkte på Garasje), og sammendraget viser totalsum med rollup fra Fundament + Reisverk + Tak. Hvis du slår på `tracks_income` i et test-jobb-område, vises også inntekt og margin.

## Fase 8b — Prioriterings-side

- Implementer `/[areaSlug]/priorities`
- Komponenter: `<PriorityPill>`, `<PrioritySummary>`, `<PriorityList>`, `<PriorityFilters>` (se `06-components.md`)
- Tre seksjoner på siden: oppsummering med kumulative summer (høy / +normal / +lav), filter-rad, sortert/filtrert liste over prosjekter, delprosjekter og oppgaver
- Sidebar-menypunkt "🎯 Prioriteringer" mellom Sprint og Prosjekter
- På mobil: "Prioriteringer" tilgjengelig via "Mer"-drawer (ikke egen plass i bottom nav)
- Bruker rollup-funksjonene fra fase 8 for å beregne kostnad og inntekt per element
- Visning skifter mellom kostnad og inntekt+margin basert på `area.tracks_income`

**Akseptanse:** Du kan se en samlet liste over alt med høy prioritet og se hva totalkostnaden ville vært. På et jobb-område med `tracks_income = true` ser du også margin-tall.

## Fase 9 — Dashboard og polish

- `/[areaSlug]`-dashboard med spec fra `04-pages-and-navigation.md`:
  - 4 KPI-kort (aktive prosjekter, mine åpne oppgaver, sprint-fremdrift, budsjett)
  - Aktiv sprint-blokk med fire-farget fremdriftsbar
  - Mine oppgaver-liste (5 første)
  - Aktivitets-feed (10 siste hendelser)
- Implementer `get_area_activity()` Postgres-funksjon
- Mobil-optimalisering: touch-targets, swipe-gestures der relevant
- Loading-states (skeleton screens) og tomme tilstander
- PWA-manifest så det kan installeres på hjemskjermen

**Akseptanse:** Du går inn i `/vestnes` og ser KPI-er, aktiv sprint, dine oppgaver, og hva samboeren har gjort sist. På mobil kan du installere appen på hjemskjermen.

## Anbefaling for arbeid

- **Jobb fase for fase.** Ikke be Claude Code om alt på én gang.
- **Test grundig etter hver fase.** Bruk Playwright-tester (se `09-testing.md`) som dokumentasjon på akseptansekriteriene.
- **Commit med tydelige meldinger.** "Fase 4: Kanban med drag-and-drop" — gjør det lett å rulle tilbake.
- **Etter Fase 5 har du et fungerende system.** Du kan begynne å bruke Furunes for ekte prosjekter mens du bygger fase 6-9.
