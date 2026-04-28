# 06 — Komponenter

## shadcn/ui-komponenter

Disse installeres ved behov med `pnpm dlx shadcn@latest add <komponent>`:

- `button`, `input`, `textarea`, `label`, `select`
- `card`, `tabs`, `dialog`, `dropdown-menu`, `popover`
- `badge`, `avatar`, `separator`
- `table` (for budsjett)
- `sonner` (toasts)
- `form` (med react-hook-form + zod)
- `sheet` (for drawers/mobile-overlay)
- `command` (for ⌘K-søk)
- `tooltip`, `skeleton`

## Egne komponenter

### Layout og navigasjon

- `<AppShell>` — orkestrerer Sidebar, TopBar, MobileBottomNav avhengig av skjermbredde
- `<Sidebar>` — desktop venstre-meny, mobil drawer
- `<AreaSwitcher>` — dropdown for å bytte mellom områder
- `<NavSection>`, `<NavItem>` — interne komponenter for menyen
- `<TopBar>` — viser breadcrumbs og søkeikon
- `<MobileBottomNav>` — 5-ikoners bottom nav (Hjem, Sprint, Prosjekt, Søk, Mer)
- `<UserMenu>` — avatar + dropdown med logout

### Dashboard

- `<MetricCard>` — KPI-kort med tittel, tall, subtekst, lenke
- `<SprintProgressBar>` — fire-farget stripebar med tall under
- `<MyTasksList>` — kort liste over mine oppgaver
- `<ActivityFeed>` — hendelser med avatar, tekst, relativ tid

### Prosjekter og oppgaver

- `<ProjectCard>` — på `/projects`-siden, viser fremgang, antall oppgaver
- `<TaskCard>` — kort med drag-handle, tittel, assignee-avatar, status-pill
- `<TaskDetailDrawer>` — slide-in fra høyre/bunn på mobil med full oppgave-detalj
- `<KanbanColumn>` — kolonne med drop-zone (planned/active/review/done)
- `<KanbanBoard>` — orkestrerer kolonnene, håndterer drag-and-drop
- `<StatusPill>` — viser status med riktig farge (gjenbrukes overalt)

### Sprint

- `<SprintHeader>` — viser dager igjen, fremdrift som progress-bar
- `<SprintPlanner>` — to-kolonne drag-and-drop for backlog → sprint
- `<RetroForm>` — tre tekstfelt for retrospektiv

### Prioriteringer

- `<PriorityPill>` — ferdigstilt-pill med fargekoding: rød = high, gul = normal, grå = low. Brukes på prioriterings-siden, prosjektkort, oppgavekort der det gir mening, og overalt prioritet vises.
- `<PrioritySummary>` — tre linjer med kumulative summer (høy / +normal / +lav). Skifter mellom ren kostnad-visning og inntekt+kostnad+margin basert på `area.tracks_income`.
- `<PriorityList>` — gruppert/sortert liste over prosjekter, delprosjekter og oppgaver (sortering: priority DESC → status → due_date). Hver rad: type-ikon, navn, brødsmuler-kontekst, status, prioritet, assignee-avatar (oppgaver), kostnad/inntekt-tall til høyre.
- `<PriorityFilters>` — segmented control for type (Alle/Prosjekter/Delprosjekter/Oppgaver), toggle "Skjul ferdige og parkerte", og Alle/Mine-filter for oppgaver.

### Filer og bilder

- `<FileUploader>` — dra-og-slipp + klikk-å-velge, viser fremgang
- `<FileList>` — liste med filnavn, størrelse, dato
- `<PhotoGallery>` — grid med lightbox

### Markdown

- `<MarkdownEditor>` — tekstområde med toolbar, live-preview-toggle (`@uiw/react-md-editor`)
- `<MarkdownView>` — rendrer markdown read-only (`react-markdown` + `remark-gfm`)

### Søk

- `<GlobalSearch>` — kommandoboks-stil overlay (Cmd/Ctrl+K), debounced query
- `<SearchResults>` — på `/search`, gruppert etter type med utdrag

### Budsjett

- `<BudgetTable>` — tabell med inline-redigering
- `<BudgetSummary>` — total estimert vs. faktisk per prosjekt

## Kjernebiblioteker

| Bibliotek | Brukes til |
|---|---|
| `@dnd-kit/core` + `@dnd-kit/sortable` | Drag-and-drop (mobilvennlig, tastaturtilgjengelig) |
| `@uiw/react-md-editor` | Markdown-editor i oppgave-notater |
| `react-markdown` + `remark-gfm` | Markdown-visning |
| `browser-image-compression` | Klient-side bildekomprimering før upload |
| `react-hook-form` + `zod` | Skjema-håndtering og validering |
| `date-fns` med `nb`-locale | Dato-formatering og relativ tid |
| `lucide-react` | Ikoner |
| `sonner` | Toast-notifikasjoner |

## Designkonvensjoner

### Status-pills

`<StatusPill>` brukes konsistent overalt der status vises (Kanban-kort, lister, prosjektkort). Alltid med riktig fargekoding:

```tsx
<StatusPill status="active" />     // gul bakgrunn, mørk gul tekst
<StatusPill status="review" />     // blå bakgrunn, mørk blå tekst
<StatusPill status="done" />       // grønn bakgrunn, mørk grønn tekst
```

### Avatarer

To-bokstavers initialer på fargebakgrunn (`profiles.color`). Hvit tekst. Brukes for **alle** person-referanser i UI — aldri bare ID eller navn alene.

**Størrelser:**
- 22px i kompakte lister (Mine oppgaver, søkeresultater, prioriterings-listen, budsjett-tabellen)
- 24-28px på `<TaskCard>` (Kanban og prosjekt-oppgavelister)
- 28-32px i headere (oppgave-detaljside, prosjekt-medlemsliste, sidebar-profilblokk)

**Visningskrav (alltid):**
- TaskCard på Kanban-board
- "Mine oppgaver"-listen på dashboard
- Søkeresultater for oppgaver
- Oppgavelister inne på prosjekt- og delprosjektsider (alle tabs som lister oppgaver)
- Prioriterings-siden (kun for oppgaver — prosjekter/delprosjekter har ikke `assigned_to`)
- Oppgave-detaljside header (med dropdown for å bytte tildeling)
- Kommentar-tråd (hver kommentar viser forfatter-avatar)

Hvis `assigned_to is null` skjules avataren — ikke vis en grå placeholder. Område-medlemslisten viser alltid avatarer for alle medlemmer (ingen tildeling-logikk).

### Tom-tilstander

Hver liste/visning skal ha en gjennomtenkt tom-tilstand med:
- Ikon eller illustrasjon
- Forklarende tekst
- Call-to-action-knapp

Eksempel: "Ingen oppgaver i sprinten ennå. [Legg til fra backlog →]"

### Loading-states

Bruk skeleton screens fra shadcn. Ikke spinners. Skeleton matcher den faktiske layouten.

### Touch-targets

Mobil: minst 44x44px for alle interaktive elementer. Status-pills kan være mindre om de er listet i kompakte rader, men trykk-områdene må være store.
