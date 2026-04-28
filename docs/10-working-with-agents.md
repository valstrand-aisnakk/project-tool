# 10 — Arbeid med Claude Code i Cursor

## Førstegangs-oppsett

1. Åpne furunes-mappen i Cursor
2. Sjekk at `.cursor/mcp.json` er på plass — Cursor skal automatisk plukke opp Playwright MCP
3. Åpne Cursor Settings → MCP og verifiser at "playwright" er aktiv
4. Åpne agent-panelet (⌘L på Mac, Ctrl+L på Windows)

## Første prompt

```
Les AGENTS.md og deretter docs/01-overview.md, docs/02-stack-and-setup.md
og docs/08-phases.md. Oppsummer prosjektet kort og bekreft at du forstår
multi-tenant arkitekturen og fase-planen før vi starter.
Ikke implementer noe ennå.
```

Når oppsummeringen ser fornuftig ut, gå videre.

## Fase-for-fase prompts

### Fase 1: Datamodell og auth

```
Implementer Fase 1 fra docs/08-phases.md. Les docs/03-data-model.md
for tabellstrukturen. Lag migrasjonene i supabase/migrations/ med riktige
tidsstempler. Sett opp Supabase-clients og /login-siden med magic link.
Stopp før Fase 2.
```

### Fase 2: Områder

```
Implementer Fase 2 fra docs/08-phases.md. Les docs/04-pages-and-navigation.md
for sidebar/navigasjon og docs/05-features.md for invitasjons-flyt.
Bruk komponentene fra docs/06-components.md (AppShell, Sidebar, etc.).
Stopp før Fase 3.
```

Tilsvarende for fasene videre.

## Tips for gode resultater

### Be om plan først ved store endringer

```
Lag en plan for hvordan du vil implementere [X]. Hvilke filer endrer du,
hvilke nye komponenter trenger du, og hvilke avveininger gjør du?
Ikke skriv kode ennå.
```

Dette gir deg sjansen til å justere før agenten skriver mye kode som må endres.

### Bruk MCP-serveren for visuell verifikasjon

```
Etter du har implementert dashboardet, åpne /vestnes med Playwright og ta
en screenshot. Verifiser at KPI-kortene vises og at sidebar er på venstre side.
```

Agenten vil bruke Playwright MCP til å navigere og rapportere tilbake.

### Påminn om mobil

```
Test også at dashboardet ser riktig ut på iPhone-størrelse med Playwright.
Bottom nav skal være synlig, KPI-kortene skal stables i 2x2 grid.
```

### Be om migrasjoner som filer, ikke SQL i chat

```
Lag en ny migrasjon i supabase/migrations/ for [X]. Bruk neste tidsstempel
i sekvensen. Ikke kjør den mot Supabase ennå — jeg vil reviewe filen først.
```

### Korriger på naturlig vis

Hvis noe er galt:
```
Den knappen er for liten for mobil. Touch-targets skal være minst 44px.
Fiks det og bruk Playwright til å verifisere størrelsen.
```

## Anti-patterns å unngå

### Ikke be om alt på én gang

❌ "Bygg hele prosjektet"
✅ "Implementer Fase 2"

### Ikke gi vage instruksjoner

❌ "Lag dashboardet"
✅ "Implementer Fase 9. Følg layouten i docs/04-pages-and-navigation.md seksjonen om Dashboard. Begynn med KPI-kortene."

### Ikke la dokumentasjonen råtne

Hvis du tar et viktig valg under utvikling som ikke står i docs/, be agenten oppdatere relevant dokument:
```
Vi bestemte oss for å bruke [X] i stedet for [Y] fordi [Z].
Oppdater docs/[fil].md slik at fremtidige økter har riktig kontekst.
```

## Når Claude Code blir forvirret

Symptomer:
- Foreslår løsninger som ikke passer
- Ignorerer eksisterende mønstre
- Vil installere unødvendige dependencies

Behandling:
1. Start ny økt (lukker kontekstvinduet)
2. Begynn med "Les AGENTS.md og relevant docs-fil for [oppgaven]"
3. Vær eksplisitt om hva som er gjort tidligere
4. Henvis til konkrete filer i kodebasen som referanse

## Commit-konvensjoner

Foreslå at agenten bruker dette formatet:

```
[Fase X] Kort beskrivelse

- Punkt 1 om hva som er gjort
- Punkt 2

Berører: components/[X], app/[Y]
```

## Når du tar over kodingen selv

Cursor + Claude Code er bra for å bygge nye features og refactor, men du kan og bør gjøre justeringer manuelt. Bruk agenten for:
- Boilerplate (CRUD, skjemaer, layouts)
- Konsistens (gjenta mønstre på tvers av sider)
- Testing (skrive Playwright-tester)
- Refactoring (omgjøre struktur)

Gjør selv:
- Mikrojusteringer av tekst og spacing
- Performance-optimalisering
- Beslutninger om designvalg

## Hvis du vil endre dokumentasjonen

Dokumentasjonen er kilden til sannhet for agenten. Hvis du vil endre noe (f.eks. legge til en ny fase eller endre datamodellen):

1. Endre relevant fil i `docs/`
2. I neste prompt, henvis til endringen: "Jeg har oppdatert docs/03-data-model.md med [X]. Implementer endringen i kodebasen."
3. Be agenten generere ny migrasjon hvis det er DB-endringer

Aldri rediger fasene som allerede er implementert uten å forstå hva som må migreres.
