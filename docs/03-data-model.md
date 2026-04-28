# 03 — Datamodell

Dette dokumentet er kilden til sannhet for databaseskjema, statuser, indekser, søk og RLS.

## Tabeller

```sql
-- Brukere (knyttet til Supabase auth.users)
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text not null,
  color text not null default '#3b82f6', -- for å skille i UI
  created_at timestamptz default now()
);

-- Områder (workspaces — én bruker kan tilhøre flere)
create table areas (
  id uuid primary key default gen_random_uuid(),
  name text not null,                      -- "Vestnes", "Vektra AI"
  slug text unique not null,               -- "vestnes", "vektra" (brukes i URL)
  icon text,                               -- emoji, f.eks. "🏡"
  description text,
  created_at timestamptz default now(),
  created_by uuid references profiles(id)
);

-- Medlemskap (mange-til-mange mellom brukere og områder)
create table area_members (
  area_id uuid references areas(id) on delete cascade,
  user_id uuid references profiles(id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'member', 'viewer')),
  joined_at timestamptz default now(),
  primary key (area_id, user_id)
);

-- Invitasjoner (sendt på epost, akseptert via lenke)
create table area_invitations (
  id uuid primary key default gen_random_uuid(),
  area_id uuid not null references areas(id) on delete cascade,
  email text not null,
  role text not null default 'member' check (role in ('owner', 'member', 'viewer')),
  token text unique not null default encode(gen_random_bytes(24), 'hex'),
  invited_by uuid references profiles(id),
  expires_at timestamptz not null default (now() + interval '7 days'),
  accepted_at timestamptz,
  created_at timestamptz default now(),
  unique (area_id, email)
);

-- Prosjekter (toppnivå og delprosjekt — alltid innenfor ett område)
create table projects (
  id uuid primary key default gen_random_uuid(),
  area_id uuid not null references areas(id) on delete cascade,
  name text not null,
  description text,
  notes text, -- markdown — overordnet info, planer
  status text not null default 'idea' check (status in ('idea', 'planned', 'active', 'review', 'done', 'parked')),
  icon text, -- emoji eller lucide-ikon-navn
  color text default '#3b82f6',
  parent_id uuid references projects(id) on delete cascade, -- null = toppnivå (level 0), satt = delprosjekt (level 1)
  level int not null default 0 check (level in (0, 1)),
  sort_order int default 0,
  created_at timestamptz default now(),
  created_by uuid references profiles(id)
);

-- Constraint: delprosjekt må ha parent_id, toppnivå må ikke ha det
alter table projects add constraint projects_level_parent_check
  check ((level = 0 and parent_id is null) or (level = 1 and parent_id is not null));

-- Sprinter (to-ukers perioder, innenfor ett område)
create table sprints (
  id uuid primary key default gen_random_uuid(),
  area_id uuid not null references areas(id) on delete cascade,
  name text not null,
  start_date date not null,
  end_date date not null,
  goal text,
  status text not null default 'upcoming' check (status in ('upcoming', 'active', 'completed')),
  retro_what_went_well text,
  retro_what_didnt text,
  retro_next_time text,
  created_at timestamptz default now()
);

-- Oppgaver (rike — kan inneholde research, beslutninger, dokumentasjon)
create table tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  sprint_id uuid references sprints(id) on delete set null, -- null = backlog
  title text not null,
  description text, -- kort beskrivelse, vises i kort-visning
  notes text, -- markdown — research, vurderinger, beslutninger
  status text not null default 'idea' check (status in ('idea', 'planned', 'active', 'review', 'done', 'parked')),
  priority text default 'normal' check (priority in ('low', 'normal', 'high')),
  assigned_to uuid references profiles(id),
  estimated_hours numeric(5,1),
  actual_hours numeric(5,1),
  due_date date,
  completed_at timestamptz,
  sort_order int default 0,
  created_at timestamptz default now(),
  created_by uuid references profiles(id)
);

-- Kommentarer på oppgaver
create table comments (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references tasks(id) on delete cascade,
  author_id uuid not null references profiles(id),
  body text not null,
  created_at timestamptz default now()
);

-- Filer (dokumenter, PDFer — knyttet til prosjekt eller oppgave)
create table files (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references projects(id) on delete cascade,
  task_id uuid references tasks(id) on delete cascade,
  filename text not null,
  storage_path text not null,
  size_bytes bigint not null,
  mime_type text,
  uploaded_by uuid references profiles(id),
  uploaded_at timestamptz default now(),
  check (project_id is not null or task_id is not null)
);

-- Bilder (separat for galleri-visning)
create table photos (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references projects(id) on delete cascade,
  task_id uuid references tasks(id) on delete cascade,
  storage_path text not null,
  thumbnail_path text,
  caption text,
  taken_at timestamptz default now(),
  uploaded_by uuid references profiles(id),
  check (project_id is not null or task_id is not null)
);

-- Budsjettposter
create table budget_items (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  description text not null,
  category text,
  estimated_cost numeric(10,2),
  actual_cost numeric(10,2),
  paid_date date,
  vendor text,
  notes text,
  receipt_file_id uuid references files(id),
  created_at timestamptz default now(),
  created_by uuid references profiles(id)
);
```

## Statuser

Samme seks statuser brukes på både prosjekter, delprosjekter og oppgaver.

| Slug | Norsk | Når brukes | Farge | Vises i Kanban-kolonne |
|---|---|---|---|---|
| `idea` | Idé | Tanken er der, men ikke klar til å starte | grå (tertiary) | Backlog |
| `planned` | Planlagt | Klart definert, klar til å starte | grå (secondary) | Skal gjøres |
| `active` | Aktiv | Pågår nå | gul (warning) | Aktiv |
| `review` | Review | Ferdig fra utfører, venter på godkjenning | blå (info) | Review |
| `done` | Ferdig | Helt avsluttet | grønn (success) | Ferdig |
| `parked` | Parkert | Pauset, ikke prioritert | grå med strek-stil | (skjult, eget filter) |

**Visning på Kanban-board:** Fire kolonner — Skal gjøres, Aktiv, Review, Ferdig. `idea` og `parked` vises som backlog/separate filter, ikke som egne kolonner.

**Status-fargekoding (CSS-variabler):**

```css
.status-idea     { background: var(--background-tertiary);  color: var(--text-tertiary); }
.status-planned  { background: var(--background-secondary); color: var(--text-secondary); }
.status-active   { background: var(--background-warning);   color: var(--text-warning); }
.status-review   { background: var(--background-info);      color: var(--text-info); }
.status-done     { background: var(--background-success);   color: var(--text-success); }
.status-parked   { background: var(--background-tertiary);  color: var(--text-tertiary);
                   text-decoration: line-through; }
```

**Automatikk:**
- Når en oppgave settes til `done`, settes `completed_at` automatisk (via trigger)
- Når et prosjekt har alle oppgaver i `done`, foreslår UI-en (men tvinger ikke) å sette prosjektet til `review`
- `parked`-oppgaver vises som default ikke i Kanban — egen "Vis parkerte"-toggle

## Indekser

```sql
-- Områder
create index idx_area_members_user on area_members(user_id);
create index idx_area_members_area on area_members(area_id);
create index idx_invitations_token on area_invitations(token);
create index idx_invitations_email on area_invitations(email);

-- Prosjekter og oppgaver
create index idx_projects_area on projects(area_id);
create index idx_projects_parent on projects(parent_id);
create index idx_sprints_area on sprints(area_id);
create index idx_tasks_project on tasks(project_id);
create index idx_tasks_sprint on tasks(sprint_id);
create index idx_tasks_assigned on tasks(assigned_to);
create index idx_tasks_status on tasks(status);
create index idx_files_project on files(project_id);
create index idx_files_task on files(task_id);
create index idx_photos_project on photos(project_id);
create index idx_budget_project on budget_items(project_id);
```

## Full-text søk

Postgres' innebygde tekstsøk med norsk språk-konfigurasjon (slik at "betong" matcher "betongen").

```sql
-- Søke-vektor på prosjekter
alter table projects add column search_vector tsvector
  generated always as (
    setweight(to_tsvector('norwegian', coalesce(name, '')), 'A') ||
    setweight(to_tsvector('norwegian', coalesce(description, '')), 'B') ||
    setweight(to_tsvector('norwegian', coalesce(notes, '')), 'C')
  ) stored;
create index idx_projects_search on projects using gin(search_vector);

-- Søke-vektor på oppgaver
alter table tasks add column search_vector tsvector
  generated always as (
    setweight(to_tsvector('norwegian', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('norwegian', coalesce(description, '')), 'B') ||
    setweight(to_tsvector('norwegian', coalesce(notes, '')), 'C')
  ) stored;
create index idx_tasks_search on tasks using gin(search_vector);

-- Søke-vektor på kommentarer
alter table comments add column search_vector tsvector
  generated always as (to_tsvector('norwegian', coalesce(body, ''))) stored;
create index idx_comments_search on comments using gin(search_vector);
```

**Søkefunksjoner:**

```sql
create or replace function search_tasks(q text, _area_id uuid)
returns table (id uuid, title text, project_id uuid, snippet text, rank real)
language sql stable as $$
  select
    t.id, t.title, t.project_id,
    ts_headline('norwegian', coalesce(t.notes, t.description, t.title),
                plainto_tsquery('norwegian', q),
                'StartSel=<mark>, StopSel=</mark>, MaxWords=20, MinWords=5') as snippet,
    ts_rank(t.search_vector, plainto_tsquery('norwegian', q)) as rank
  from tasks t
    join projects p on p.id = t.project_id
  where p.area_id = _area_id
    and t.search_vector @@ plainto_tsquery('norwegian', q)
  order by rank desc
  limit 20;
$$;

-- Tilsvarende search_projects og search_comments
```

Filer søkes på `filename` med `ilike '%betong%'` — full-text på filnavn er overkill.

## Aktivitets-funksjon

Brukes av dashboardets aktivitets-feed. Henter siste hendelser fra eksisterende tabeller via UNION (ingen separat activity_log).

```sql
create or replace function get_area_activity(_area_id uuid, _limit int default 10)
returns table (
  kind text,
  actor_id uuid,
  actor_name text,
  description text,
  context text,
  occurred_at timestamptz,
  link text
)
language sql stable as $$
  -- Fullført oppgave
  select 'task_completed', t.assigned_to, p.display_name,
         t.title, proj.name,
         t.completed_at,
         '/projects/' || proj.id || '/tasks/' || t.id
  from tasks t
    join projects proj on proj.id = t.project_id
    join profiles p on p.id = t.assigned_to
  where proj.area_id = _area_id and t.completed_at is not null

  union all

  select 'comment_added', c.author_id, p.display_name,
         left(c.body, 60), proj.name,
         c.created_at,
         '/projects/' || proj.id || '/tasks/' || c.task_id
  from comments c
    join tasks t on t.id = c.task_id
    join projects proj on proj.id = t.project_id
    join profiles p on p.id = c.author_id
  where proj.area_id = _area_id

  union all

  select 'file_uploaded', f.uploaded_by, p.display_name,
         f.filename, coalesce(proj.name, 'Oppgave'),
         f.uploaded_at,
         case
           when f.task_id is not null then '/projects/' || proj.id || '/tasks/' || f.task_id
           else '/projects/' || proj.id
         end
  from files f
    left join projects proj on proj.id = f.project_id
    left join tasks t on t.id = f.task_id
    join profiles p on p.id = f.uploaded_by
  where coalesce(proj.area_id, (select area_id from projects where id = t.project_id)) = _area_id

  union all

  select 'task_created', t.created_by, p.display_name,
         t.title, proj.name,
         t.created_at,
         '/projects/' || proj.id || '/tasks/' || t.id
  from tasks t
    join projects proj on proj.id = t.project_id
    join profiles p on p.id = t.created_by
  where proj.area_id = _area_id

  order by occurred_at desc
  limit _limit;
$$;
```

## Kostnad, inntekt og prioritet (utvidelser)

Husprosjekter (Vestnes) sporer typisk bare kostnader; jobb-områder kan i tillegg spore inntekt og margin. Dette styres per område via `areas.tracks_income`. Kostnad og inntekt registreres direkte på oppgaver (granulær oppfølging) og på prosjekt-nivå (typisk kontraktsverdi). Total kostnad/inntekt for et prosjekt rolles opp via SQL-funksjoner.

### Skjema-utvidelser

```sql
-- Områder: spor inntekt på/av
alter table areas add column tracks_income boolean default false;

-- Oppgaver: kostnad og inntekt
alter table tasks add column estimated_cost numeric(10,2);
alter table tasks add column actual_cost numeric(10,2);
alter table tasks add column estimated_income numeric(10,2);
alter table tasks add column actual_income numeric(10,2);

-- Prosjekter: prioritet og inntekt
-- (kostnad lagres IKKE direkte — rolles opp fra oppgaver + budget_items)
alter table projects add column priority text default 'normal'
  check (priority in ('low', 'normal', 'high'));
alter table projects add column estimated_income numeric(10,2);
alter table projects add column actual_income numeric(10,2);
```

**Hvorfor ikke kostnad direkte på prosjekter?** `budget_items`-tabellen finnes allerede for kostnader som ikke er knyttet til en oppgave (kommunale gebyrer, generelle materialer). Direkte oppgavekostnader rolles opp via funksjonene under. Det gir én plass å legge inn ting og ingen dobbel-bokføring.

**Inntekt finnes på BÅDE prosjekt og oppgave-nivå:**
- Prosjekt-nivå: typisk for kontraktsverdi (én sum for hele prosjektet)
- Oppgave-nivå: for milestone-fakturaer eller granulær oppfølging
- Begge kan brukes parallelt — total inntekt = prosjektets eget felt + sum av oppgavers inntekter

### Rollup-funksjoner

```sql
-- Total estimert kostnad for et prosjekt:
-- sum av oppgavekostnader (egne + via delprosjekter) + budget_items direkte
create or replace function project_estimated_cost(_project_id uuid)
returns numeric language sql stable as $$
  with task_costs as (
    select coalesce(sum(t.estimated_cost), 0) as total
    from tasks t
    join projects p on p.id = t.project_id
    where p.id = _project_id or p.parent_id = _project_id
  ),
  budget_costs as (
    select coalesce(sum(estimated_cost), 0) as total
    from budget_items
    where project_id = _project_id
  )
  select (select total from task_costs) + (select total from budget_costs);
$$;

create or replace function project_actual_cost(_project_id uuid)
returns numeric language sql stable as $$
  with task_costs as (
    select coalesce(sum(t.actual_cost), 0) as total
    from tasks t
    join projects p on p.id = t.project_id
    where p.id = _project_id or p.parent_id = _project_id
  ),
  budget_costs as (
    select coalesce(sum(actual_cost), 0) as total
    from budget_items
    where project_id = _project_id
  )
  select (select total from task_costs) + (select total from budget_costs);
$$;

-- Total estimert inntekt: prosjektets eget felt + sum av oppgavers inntekter
create or replace function project_estimated_income(_project_id uuid)
returns numeric language sql stable as $$
  with task_income as (
    select coalesce(sum(t.estimated_income), 0) as total
    from tasks t
    join projects p on p.id = t.project_id
    where p.id = _project_id or p.parent_id = _project_id
  ),
  project_income as (
    select coalesce(estimated_income, 0) as total
    from projects
    where id = _project_id
  )
  select (select total from task_income) + (select total from project_income);
$$;

create or replace function project_actual_income(_project_id uuid)
returns numeric language sql stable as $$
  with task_income as (
    select coalesce(sum(t.actual_income), 0) as total
    from tasks t
    join projects p on p.id = t.project_id
    where p.id = _project_id or p.parent_id = _project_id
  ),
  project_income as (
    select coalesce(actual_income, 0) as total
    from projects
    where id = _project_id
  )
  select (select total from task_income) + (select total from project_income);
$$;

-- Margin-beregninger
create or replace function project_estimated_margin(_project_id uuid)
returns numeric language sql stable as $$
  select project_estimated_income(_project_id) - project_estimated_cost(_project_id);
$$;

create or replace function project_actual_margin(_project_id uuid)
returns numeric language sql stable as $$
  select project_actual_income(_project_id) - project_actual_cost(_project_id);
$$;
```

**Bruk på begge nivåer:** `parent_id`-logikken (`p.id = _project_id or p.parent_id = _project_id`) gjør at samme funksjon fungerer riktig:

- Toppnivå-prosjekt: `project_estimated_cost(garasje_id)` returnerer Garasje + delprosjekter (Fundament, Reisverk, Tak) + alle deres oppgaver + budget_items direkte på Garasje.
- Delprosjekt: `project_estimated_cost(fundament_id)` returnerer kun Fundament + dets oppgaver + dets budget_items (delprosjekter har ikke barn, så `parent_id = fundament_id` matcher ingenting).

## Row Level Security

Med multi-tenant arkitektur er RLS kritisk — det er det som hindrer en bruker fra å se data fra et område de ikke er medlem av.

```sql
-- Helper-funksjoner
create or replace function is_area_member(_area_id uuid)
returns boolean
language sql security definer stable
as $$
  select exists (
    select 1 from area_members
    where area_id = _area_id and user_id = auth.uid()
  );
$$;

create or replace function has_area_role(_area_id uuid, _role text)
returns boolean
language sql security definer stable
as $$
  select exists (
    select 1 from area_members
    where area_id = _area_id and user_id = auth.uid() and role = _role
  );
$$;

-- Aktiver RLS på alle tabeller
alter table profiles enable row level security;
alter table areas enable row level security;
alter table area_members enable row level security;
alter table area_invitations enable row level security;
alter table projects enable row level security;
alter table sprints enable row level security;
alter table tasks enable row level security;
alter table comments enable row level security;
alter table files enable row level security;
alter table photos enable row level security;
alter table budget_items enable row level security;

-- Profiles: alle innloggede kan se profiler
create policy "authenticated can read profiles"
  on profiles for select to authenticated using (true);
create policy "users can update own profile"
  on profiles for update to authenticated using (id = auth.uid());

-- Areas: kun medlemmer ser, kun owners endrer
create policy "members read their areas"
  on areas for select to authenticated using (is_area_member(id));
create policy "owners update their areas"
  on areas for update to authenticated using (has_area_role(id, 'owner'));
create policy "owners delete their areas"
  on areas for delete to authenticated using (has_area_role(id, 'owner'));
create policy "authenticated can create areas"
  on areas for insert to authenticated with check (created_by = auth.uid());

-- Area members: medlemmer leser, owners administrerer
create policy "members read membership"
  on area_members for select to authenticated using (is_area_member(area_id));
create policy "owners manage membership"
  on area_members for all to authenticated
  using (has_area_role(area_id, 'owner'))
  with check (has_area_role(area_id, 'owner'));

-- Invitasjoner: owners administrerer
create policy "owners manage invitations"
  on area_invitations for all to authenticated
  using (has_area_role(area_id, 'owner'))
  with check (has_area_role(area_id, 'owner'));

-- Projects og sprints: medlemmer har tilgang, viewers kun read
create policy "members read projects"
  on projects for select to authenticated using (is_area_member(area_id));
create policy "non-viewers write projects"
  on projects for insert to authenticated
  with check (is_area_member(area_id) and not has_area_role(area_id, 'viewer'));
create policy "non-viewers update projects"
  on projects for update to authenticated
  using (is_area_member(area_id) and not has_area_role(area_id, 'viewer'));
create policy "non-viewers delete projects"
  on projects for delete to authenticated
  using (is_area_member(area_id) and not has_area_role(area_id, 'viewer'));

-- Tasks/comments/files/photos/budget_items: sjekker via JOIN til projects
create policy "members read tasks"
  on tasks for select to authenticated
  using (
    exists (
      select 1 from projects p
      where p.id = tasks.project_id and is_area_member(p.area_id)
    )
  );
-- (Tilsvarende write-policyer)
```

**Performance-notat:** Helper-funksjonene er `stable` og bruker `security definer` slik at Postgres kan cache resultatet innenfor én query.

## Migrasjons-rekkefølge

Anbefalt rekkefølge for migrasjons-filer i `supabase/migrations/`:

```
20260427000001_init_schema.sql           # fase 1 — alle tabeller
20260427000002_indexes.sql               # fase 1 — alle indekser (eks. søke-GIN)
20260427000003_search.sql                # fase 7 — search_vector + søkefunksjoner
20260427000004_activity.sql              # fase 9 — get_area_activity
20260427000005_rls.sql                   # fase 1 — helpers + policyer
20260427000006_triggers.sql              # fase 1 — handle_new_user + completed_at
20260427000007_invitation_helpers.sql    # fase 2 — get_invitation_by_token + accept_invitation
20260427000008_area_helpers.sql          # fase 2 — create_area_with_owner
20260428000001_finance_and_priority.sql  # ny — kostnad/inntekt-kolonner + rollup-funksjoner + priority på prosjekter
```

`20260428000001_finance_and_priority.sql` inneholder alle `alter table`-statementene fra "Kostnad, inntekt og prioritet (utvidelser)" pluss alle seks rollup-funksjonene.
