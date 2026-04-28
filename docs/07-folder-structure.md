# 07 — Mappestruktur

```
furunes/
├── README.md
├── AGENTS.md
├── CLAUDE.md                                # importer AGENTS.md
├── package.json
├── pnpm-lock.yaml
├── next.config.js
├── tsconfig.json
├── tailwind.config.ts
├── playwright.config.ts
├── middleware.ts                            # auth + area-resolusjon fra URL
├── components.json                          # shadcn-config
│
├── .cursor/
│   └── mcp.json                             # Playwright MCP-server
│
├── .env.example                             # mal for miljøvariabler (committes)
├── .env.local                               # faktiske verdier (gitignored)
│
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   ├── invite/[token]/page.tsx
│   │   └── auth/callback/route.ts
│   ├── (app)/
│   │   ├── layout.tsx                       # auth-beskyttet, henter brukerens områder
│   │   ├── page.tsx                         # / → redirect til siste/første område
│   │   ├── areas/
│   │   │   ├── page.tsx                     # liste over dine områder
│   │   │   └── new/page.tsx                 # opprett område
│   │   └── [areaSlug]/
│   │       ├── layout.tsx                   # validerer medlemskap, area-context
│   │       ├── page.tsx                     # dashboard
│   │       ├── sprint/
│   │       │   ├── page.tsx
│   │       │   ├── planning/page.tsx
│   │       │   ├── retro/page.tsx
│   │       │   └── history/page.tsx
│   │       ├── projects/
│   │       │   ├── page.tsx
│   │       │   └── [id]/
│   │       │       ├── page.tsx
│   │       │       ├── [subId]/page.tsx
│   │       │       └── tasks/[taskId]/page.tsx
│   │       ├── budget/page.tsx
│   │       ├── files/page.tsx
│   │       ├── search/page.tsx
│   │       └── settings/
│   │           ├── page.tsx                 # navn, ikon
│   │           ├── members/page.tsx         # invitere/fjerne
│   │           └── danger/page.tsx          # slette område
│   ├── api/
│   │   └── invitations/
│   │       └── send/route.ts                # send invitasjons-epost
│   └── layout.tsx                           # rot-layout
│
├── components/
│   ├── ui/                                  # shadcn-komponenter (auto-generert)
│   ├── area/                                # AreaSwitcher, MembersList, InviteDialog
│   ├── dashboard/                           # MetricCard, ActivityFeed, MyTasksList
│   ├── kanban/                              # KanbanBoard, KanbanColumn, TaskCard
│   ├── projects/                            # ProjectCard, ProjectTabs
│   ├── tasks/                               # TaskDetailDrawer, MarkdownEditor, StatusPill
│   ├── files/                               # FileUploader, FileList, PhotoGallery
│   ├── budget/                              # BudgetTable, BudgetSummary
│   ├── search/                              # GlobalSearch, SearchResults
│   ├── shell/                               # AppShell, Sidebar, TopBar, MobileBottomNav
│   └── shared/                              # Avatar, EmptyState, etc.
│
├── lib/
│   ├── supabase/
│   │   ├── client.ts                        # browser-client
│   │   ├── server.ts                        # server-client
│   │   └── middleware.ts                    # for middleware.ts
│   ├── area.ts                              # getCurrentArea, requireAreaMembership
│   ├── activity.ts                          # wrapper rundt get_area_activity()
│   ├── search.ts                            # wrappers rundt search_*-funksjoner
│   ├── types.ts                             # Supabase-genererte typer
│   └── utils.ts                             # cn(), formatRelativeTime(), etc.
│
├── supabase/
│   ├── migrations/
│   │   ├── 20260427000001_init_schema.sql
│   │   ├── 20260427000002_indexes.sql
│   │   ├── 20260427000003_search.sql
│   │   ├── 20260427000004_activity.sql
│   │   ├── 20260427000005_rls.sql
│   │   └── 20260427000006_triggers.sql
│   └── functions/
│       └── generate-thumbnail/              # Edge Function for bilde-thumbnails
│           └── index.ts
│
├── tests/
│   ├── auth.spec.ts                         # innloggingsflyt
│   ├── areas.spec.ts                        # opprette/bytte område
│   ├── projects.spec.ts                     # CRUD og hierarki
│   ├── tasks.spec.ts                        # Kanban og oppgave-detalj
│   ├── sprint.spec.ts                       # planlegging og retro
│   ├── search.spec.ts                       # globalt søk
│   └── helpers/
│       └── auth.ts                          # test-utility for login
│
├── docs/
│   ├── 01-overview.md
│   ├── 02-stack-and-setup.md
│   ├── 03-data-model.md
│   ├── 04-pages-and-navigation.md
│   ├── 05-features.md
│   ├── 06-components.md
│   ├── 07-folder-structure.md
│   ├── 08-phases.md
│   ├── 09-testing.md
│   └── 10-working-with-agents.md
│
└── public/
    ├── manifest.json                        # PWA
    ├── icon-192.png
    ├── icon-512.png
    └── apple-touch-icon.png
```

## Konvensjoner

- **Co-location er OK i `components/[feature]/`** — relaterte komponenter, hooks og utility-funksjoner kan ligge i samme mappe.
- **Server Components som default.** Bare marker `"use client"` når nødvendig.
- **`lib/supabase/server.ts`** brukes i Server Components og API-routes.
- **`lib/supabase/client.ts`** brukes i Client Components.
- **Migrasjons-filer er immutable.** Lag alltid en ny fil for endringer — ikke rediger eksisterende.
