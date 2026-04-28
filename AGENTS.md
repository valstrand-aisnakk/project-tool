# AGENTS.md

Instrukser for AI-agenter (Claude Code, Cursor, etc.) som jobber i denne kodebasen.

## Hva dette er

Furunes er et multi-tenant prosjektstyringsverktøy. Sprint-basert (to-ukers sprinter), med prosjekter, oppgaver, filer, bilder og budsjett. Mobilvennlig.

**Multi-tenant = områder (areas).** Hver bruker kan tilhøre flere områder. All data er isolert per område. URL-mønster: `/[areaSlug]/...`. Dette er kjernen i datamodellen og må alltid respekteres.

## Dokumentasjons-struktur

Detaljert spesifikasjon ligger i `docs/`-mappen, splittet i ti seksjoner. **Les bare seksjonene som er relevante for oppgaven du jobber med — ikke last hele dokumentasjonen ved hver økt.**

| Fil | Innhold | Når lese |
|---|---|---|
| `docs/01-overview.md` | Mål, prinsipper, eksempel | Alltid (kort) |
| `docs/02-stack-and-setup.md` | Stack-valg, miljø | Ved oppsett |
| `docs/03-data-model.md` | DB-skjema, RLS, søk | Ved DB-arbeid |
| `docs/04-pages-and-navigation.md` | Sidestruktur, sidebar, dashboard | Ved UI-arbeid |
| `docs/05-features.md` | Filer, sprint-flyt, auth | Ved feature-arbeid |
| `docs/06-components.md` | Komponenter | Ved bygging av UI |
| `docs/07-folder-structure.md` | Repo-struktur | Ved opprettelse av filer |
| `docs/08-phases.md` | Faseplan | Ved planlegging |
| `docs/09-testing.md` | Test-strategi | Ved testing |
| `docs/10-working-with-agents.md` | Tips for AI-arbeid | Ved usikkerhet |

## Stack

- Next.js 15 (App Router) + TypeScript + Tailwind + shadcn/ui
- Supabase (Postgres + Auth + Storage)
- Hosting: Vercel
- Pakkebehandler: **pnpm** (ikke npm)

## Arbeidsregler

- **Følg fase-planen i `docs/08-phases.md`.** Ikke implementer på tvers av faser uten å spørre.
- **Områder er kjernen.** Alle queries må respektere `area_id` (enten direkte eller via JOIN gjennom `projects`). RLS er den siste forsvarslinjen, men app-koden må også være riktig.
- **URL-er for app-funksjoner skal alltid inkludere `[areaSlug]`** — unntak er `/login`, `/areas`, `/areas/new`, `/invite/[token]`.
- **Spør før du installerer nye dependencies** utover det som står i `docs/02-stack-and-setup.md`.
- **Database-endringer skjer via migrasjons-filer** i `supabase/migrations/` med tidsstempel-prefiks. Aldri endre skjema direkte i dashboard.
- **Generer TypeScript-typer** etter hver migrasjon: `pnpm gen:types`. Typene ligger i `lib/types.ts`.
- **Bruk Server Components som default.** Marker `"use client"` kun når nødvendig (interaktivitet, hooks, browser-APIer).
- **Mobil først.** Test alle nye sider med mobilvisning. Touch-targets ≥ 44px, bottom nav for hovedseksjoner.

## Stilkonvensjoner

- Følg eksisterende mønster i kodebasen — ikke introduser nye stiler uten grunn.
- Bruk shadcn-komponenter framfor å bygge egne.
- Norsk i UI-tekster, engelsk i kode (variabler, funksjoner, kommentarer).
- Sentence case i UI ("Nytt prosjekt", ikke "Nytt Prosjekt" eller "NYTT PROSJEKT").

## Pre-godkjente dependencies

Disse kan installeres uten å spørre:

- `@supabase/supabase-js`, `@supabase/ssr`
- `@dnd-kit/core`, `@dnd-kit/sortable` (drag-and-drop)
- `@uiw/react-md-editor` (markdown-editor)
- `react-markdown`, `remark-gfm` (markdown-visning)
- `browser-image-compression` (bildekomprimering før upload)
- `react-hook-form`, `zod`, `@hookform/resolvers` (skjemaer)
- `date-fns` (dato-håndtering, ikke moment)
- `lucide-react` (ikoner)
- `sonner` (toasts)
- `resend` (epost for invitasjoner)
- `@playwright/test` (e2e-testing)

Alt annet — spør først.

## Workflow per oppgave

1. Les relevant seksjon(er) i `docs/`
2. Lag plan før implementering ved større endringer — del med brukeren
3. Implementer trinnvis
4. Verifiser at det bygger (`pnpm build`), linter (`pnpm lint`) og typer (`pnpm typecheck`) før du melder ferdig
5. Kjør relevante Playwright-tester (`pnpm test`)
6. Commit med tydelig melding, gjerne med fase-prefiks: `Fase 4: Kanban med drag-and-drop`

## Når du er usikker

- Spør brukeren før du gjør antakelser om datamodell eller UX
- Ikke bygg "ekstra" funksjonalitet som ikke står i dokumentasjonen
- Hvis du oppdager noe som bør endres i dokumentasjonen, foreslå det — ikke endre uten godkjenning
- **Ved tvil om hvor data hører hjemme: tenk område-først.** Hver tabell-rad må kunne knyttes til ett (og kun ett) område. Hvis ikke, er noe galt med modellen.

## Bruk av Playwright

Playwright kjøres på to måter — som vanlige tester (`pnpm test`) og som MCP-server for at agenten skal kunne åpne nettleseren og verifisere visuelt under utvikling. Se `docs/09-testing.md` for full strategi. MCP-serveren konfigureres via `.cursor/mcp.json` (allerede i repoet).


## Hold dokumentasjonen oppdatert

Når du implementerer en fase, oppdater relevant docs-fil hvis du:
- Tar en arkitektur-beslutning som ikke står der
- Legger til/endrer en tabell, kolonne eller relasjon
- Oppretter en ny komponent som blir gjenbrukt
- Avviker fra spesifikasjonen (med god grunn — forklar hvorfor)
- Legger til en ny dependency

**Ikke oppdater docs/** for små implementasjonsdetaljer (variabelnavn, 
konkret CSS, lokal logikk). De hører hjemme i koden.

**Aldri rediger AGENTS.md** uten eksplisitt godkjenning fra brukeren — 
den styrer all fremtidig agent-atferd.

Etter du har oppdatert docs, nevn det i commit-meldingen:
"Fase 4: Kanban med drag-and-drop. Oppdaterte docs/06-components.md."