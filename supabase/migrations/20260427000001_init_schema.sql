-- Furunes — Fase 1: kjerneskjema
-- Alle tabeller fra docs/03-data-model.md.

-- profiles (knyttet til auth.users)
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text not null,
  color text not null default '#3b82f6',
  created_at timestamptz default now()
);

-- areas (workspaces — én bruker kan tilhøre flere)
create table areas (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  icon text,
  description text,
  created_at timestamptz default now(),
  created_by uuid references profiles(id)
);

-- area_members (mange-til-mange mellom brukere og områder)
create table area_members (
  area_id uuid references areas(id) on delete cascade,
  user_id uuid references profiles(id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'member', 'viewer')),
  joined_at timestamptz default now(),
  primary key (area_id, user_id)
);

-- area_invitations (sendt på epost, akseptert via lenke)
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

-- projects (toppnivå og delprosjekt — alltid innenfor ett område)
create table projects (
  id uuid primary key default gen_random_uuid(),
  area_id uuid not null references areas(id) on delete cascade,
  name text not null,
  description text,
  notes text,
  status text not null default 'idea' check (status in ('idea', 'planned', 'active', 'review', 'done', 'parked')),
  icon text,
  color text default '#3b82f6',
  parent_id uuid references projects(id) on delete cascade,
  level int not null default 0 check (level in (0, 1)),
  sort_order int default 0,
  created_at timestamptz default now(),
  created_by uuid references profiles(id)
);

-- Delprosjekt må ha parent_id, toppnivå må ikke ha det.
alter table projects add constraint projects_level_parent_check
  check ((level = 0 and parent_id is null) or (level = 1 and parent_id is not null));

-- sprints (to-ukers perioder, innenfor ett område)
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

-- tasks
create table tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  sprint_id uuid references sprints(id) on delete set null,
  title text not null,
  description text,
  notes text,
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

-- comments (på oppgaver)
create table comments (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references tasks(id) on delete cascade,
  author_id uuid not null references profiles(id),
  body text not null,
  created_at timestamptz default now()
);

-- files (dokumenter, PDFer — knyttet til prosjekt eller oppgave)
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

-- photos (separat for galleri-visning)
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

-- budget_items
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
