# Furunes

Multi-tenant prosjektstyringsverktøy bygget for sprint-basert arbeid (to-ukers sykluser). Hver bruker kan ha tilgang til flere områder (workspaces) — f.eks. ett privat for hjemmeprosjekter, ett for jobb.

## Stack

- Next.js 15 (App Router) + TypeScript
- Tailwind + shadcn/ui
- Supabase (Postgres, Auth, Storage)
- Vercel (hosting)

## Kom i gang

```bash
pnpm install
cp .env.example .env.local       # Fyll inn Supabase-nøkler
pnpm dev                          # Starter på localhost:3000
```

## Vanlige kommandoer

```bash
pnpm dev                          # Utviklingsserver
pnpm build                        # Produksjonsbygg
pnpm lint                         # Lint
pnpm typecheck                    # TypeScript-sjekk uten bygging
pnpm test                         # Playwright e2e-tester
pnpm gen:types                    # Generer TS-typer fra Supabase
```

## Database-migrasjoner

Migrasjoner ligger i `supabase/migrations/` med tidsstempel-prefiks. Kjør lokalt med Supabase CLI eller manuelt i Supabase-dashbordet.

## Deploy

Push til `main` → Vercel deployer automatisk.

## Dokumentasjon

Komplett spesifikasjon ligger i `docs/`-mappen:

- [`docs/01-overview.md`](docs/01-overview.md) — Mål, prinsipper, referanse-eksempel
- [`docs/02-stack-and-setup.md`](docs/02-stack-and-setup.md) — Stack-valg, miljøvariabler, oppsett
- [`docs/03-data-model.md`](docs/03-data-model.md) — Datamodell, statuser, indekser, søk, RLS
- [`docs/04-pages-and-navigation.md`](docs/04-pages-and-navigation.md) — Sidestruktur, sidebar, dashboard, oppgave-detaljside
- [`docs/05-features.md`](docs/05-features.md) — Filhåndtering, søk, sprint-flyt, auth
- [`docs/06-components.md`](docs/06-components.md) — Komponent-bibliotek og bruks-mønstre
- [`docs/07-folder-structure.md`](docs/07-folder-structure.md) — Mappestruktur i Next.js
- [`docs/08-phases.md`](docs/08-phases.md) — Implementasjonsfaser (0–9)
- [`docs/09-testing.md`](docs/09-testing.md) — Playwright og test-strategi
- [`docs/10-working-with-agents.md`](docs/10-working-with-agents.md) — Råd for arbeid med Claude Code

## Områder (areas)

Furunes er multi-tenant fra start. Hver bruker hører til ett eller flere områder, som er fullstendig isolerte fra hverandre. Områder identifiseres med slug i URL, f.eks. `/vestnes/projects/garasje`.

Tilgang: kun medlemmer av et område kan se eller endre data der. Roller: `owner` (full tilgang), `member` (lese + skrive), `viewer` (kun lese).

Førstegangs-bruker uten områder havner på `/areas` med valg om å opprette nytt eller akseptere en invitasjon.
