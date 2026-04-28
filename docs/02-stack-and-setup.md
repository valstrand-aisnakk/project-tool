# 02 — Stack og oppsett

## Stack-valg

| Lag | Valg | Hvorfor |
|---|---|---|
| Frontend | Next.js 15 (App Router) + TypeScript | Kjent stack, god DX |
| Styling | Tailwind + shadcn/ui | Rask utvikling, mobilvennlig |
| Database | Supabase Postgres | Auth + DB + Storage i én tjeneste |
| Auth | Supabase Auth (magic link) | Ingen passord-håndtering, mobilvennlig |
| Filer/bilder | Supabase Storage | Integrert med auth, enkel signering |
| Hosting | Vercel | Auto-deploy fra Git, gratis tier dekker tidlig bruk |
| Domene | Eget domene eller subdomene | F.eks. `furunes.no` eller `furunes.vektra.ai` |
| ORM | Supabase JS client direkte (ikke Prisma) | Enklere for dette omfanget |
| Pakkebehandler | pnpm | Raskere enn npm, lavere disk-bruk |

**Hvorfor ikke Prisma:** For et prosjekt med Supabase som backend gir Prisma mer kompleksitet enn verdi. Vi bruker Supabase sin TypeScript-generering for typer i stedet.

## Miljøvariabler

```bash
# .env.local
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=xxx
SUPABASE_SERVICE_ROLE_KEY=xxx       # kun server-side
NEXT_PUBLIC_SITE_URL=https://furunes.no
RESEND_API_KEY=xxx                  # for invitasjons-epost
```

## Oppsett-checklist (Fase 0 — gjøres manuelt før Claude Code starter)

1. **Opprett Supabase-prosjekt** på supabase.com
2. **Opprett Git-repo** (GitHub anbefalt — Vercel kobler seg lett)
3. **Opprett Vercel-prosjekt** og koble til Git-repo
4. **Sett miljøvariabler** i Vercel og lokalt i `.env.local`
5. **Opprett tomt Next.js 15-prosjekt:**
   ```bash
   pnpm create next-app furunes --typescript --tailwind --app
   cd furunes
   ```
6. **Installer shadcn:** `pnpm dlx shadcn@latest init`
7. **Opprett Resend-konto** og verifiser sender-domene (for invitasjoner)

## Pre-godkjente dependencies

Disse kan installeres uten å spørre brukeren først:

```bash
# Supabase
pnpm add @supabase/supabase-js @supabase/ssr

# UI / interaksjon
pnpm add @dnd-kit/core @dnd-kit/sortable
pnpm add @uiw/react-md-editor react-markdown remark-gfm
pnpm add browser-image-compression
pnpm add lucide-react sonner
pnpm add date-fns

# Skjemaer
pnpm add react-hook-form zod @hookform/resolvers

# Epost
pnpm add resend

# Testing
pnpm add -D @playwright/test
pnpm dlx playwright install chromium
```

## NPM-scripts (i package.json)

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "typecheck": "tsc --noEmit",
    "test": "playwright test",
    "test:ui": "playwright test --ui",
    "gen:types": "supabase gen types typescript --project-id $SUPABASE_PROJECT_ID > lib/types.ts"
  }
}
```

## Domene og deployment

V1: bruk Vercels gratis subdomene (`furunes.vercel.app`) eller koble eget domene. URL-strukturen er `domene/[areaSlug]/...`, så ingen subdomene-konfig trengs.

På sikt (når flere områder finnes) kan eget domene være verdt det for shareability og inntrykk. `furunes.no` er kort og lett å huske.
