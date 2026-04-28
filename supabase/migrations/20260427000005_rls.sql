-- Furunes — Fase 1: Row Level Security
-- Multi-tenant isolering: kun medlemmer av et område kan se data der.
-- Helper-funksjoner er stable + security definer slik at Postgres kan cache
-- resultatet innenfor én query.

-- ============================================================
-- Helper-funksjoner
-- ============================================================

create or replace function is_area_member(_area_id uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from area_members
    where area_id = _area_id and user_id = auth.uid()
  );
$$;

create or replace function has_area_role(_area_id uuid, _role text)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from area_members
    where area_id = _area_id and user_id = auth.uid() and role = _role
  );
$$;

-- ============================================================
-- Aktiver RLS på alle tabeller
-- ============================================================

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

-- ============================================================
-- profiles
-- ============================================================

create policy "authenticated can read profiles"
  on profiles for select to authenticated using (true);

create policy "users can update own profile"
  on profiles for update to authenticated using (id = auth.uid());

-- ============================================================
-- areas
-- ============================================================

create policy "members read their areas"
  on areas for select to authenticated
  using (is_area_member(id));

create policy "authenticated can create areas"
  on areas for insert to authenticated
  with check (created_by = auth.uid());

create policy "owners update their areas"
  on areas for update to authenticated
  using (has_area_role(id, 'owner'));

create policy "owners delete their areas"
  on areas for delete to authenticated
  using (has_area_role(id, 'owner'));

-- ============================================================
-- area_members
-- ============================================================

create policy "members read membership"
  on area_members for select to authenticated
  using (is_area_member(area_id));

create policy "owners manage membership"
  on area_members for all to authenticated
  using (has_area_role(area_id, 'owner'))
  with check (has_area_role(area_id, 'owner'));

-- ============================================================
-- area_invitations
-- ============================================================

create policy "owners manage invitations"
  on area_invitations for all to authenticated
  using (has_area_role(area_id, 'owner'))
  with check (has_area_role(area_id, 'owner'));

-- ============================================================
-- projects
-- ============================================================

create policy "members read projects"
  on projects for select to authenticated
  using (is_area_member(area_id));

create policy "non-viewers insert projects"
  on projects for insert to authenticated
  with check (
    is_area_member(area_id) and not has_area_role(area_id, 'viewer')
  );

create policy "non-viewers update projects"
  on projects for update to authenticated
  using (
    is_area_member(area_id) and not has_area_role(area_id, 'viewer')
  );

create policy "non-viewers delete projects"
  on projects for delete to authenticated
  using (
    is_area_member(area_id) and not has_area_role(area_id, 'viewer')
  );

-- ============================================================
-- sprints
-- ============================================================

create policy "members read sprints"
  on sprints for select to authenticated
  using (is_area_member(area_id));

create policy "non-viewers insert sprints"
  on sprints for insert to authenticated
  with check (
    is_area_member(area_id) and not has_area_role(area_id, 'viewer')
  );

create policy "non-viewers update sprints"
  on sprints for update to authenticated
  using (
    is_area_member(area_id) and not has_area_role(area_id, 'viewer')
  );

create policy "non-viewers delete sprints"
  on sprints for delete to authenticated
  using (
    is_area_member(area_id) and not has_area_role(area_id, 'viewer')
  );

-- ============================================================
-- tasks (sjekker via JOIN til projects)
-- ============================================================

create policy "members read tasks"
  on tasks for select to authenticated
  using (
    exists (
      select 1 from projects p
      where p.id = tasks.project_id and is_area_member(p.area_id)
    )
  );

create policy "non-viewers insert tasks"
  on tasks for insert to authenticated
  with check (
    exists (
      select 1 from projects p
      where p.id = tasks.project_id
        and is_area_member(p.area_id)
        and not has_area_role(p.area_id, 'viewer')
    )
  );

create policy "non-viewers update tasks"
  on tasks for update to authenticated
  using (
    exists (
      select 1 from projects p
      where p.id = tasks.project_id
        and is_area_member(p.area_id)
        and not has_area_role(p.area_id, 'viewer')
    )
  );

create policy "non-viewers delete tasks"
  on tasks for delete to authenticated
  using (
    exists (
      select 1 from projects p
      where p.id = tasks.project_id
        and is_area_member(p.area_id)
        and not has_area_role(p.area_id, 'viewer')
    )
  );

-- ============================================================
-- comments (sjekker via tasks → projects)
-- ============================================================

create policy "members read comments"
  on comments for select to authenticated
  using (
    exists (
      select 1 from tasks t
        join projects p on p.id = t.project_id
      where t.id = comments.task_id and is_area_member(p.area_id)
    )
  );

create policy "non-viewers insert comments"
  on comments for insert to authenticated
  with check (
    author_id = auth.uid() and exists (
      select 1 from tasks t
        join projects p on p.id = t.project_id
      where t.id = comments.task_id
        and is_area_member(p.area_id)
        and not has_area_role(p.area_id, 'viewer')
    )
  );

create policy "authors update own comments"
  on comments for update to authenticated
  using (author_id = auth.uid());

create policy "authors delete own comments"
  on comments for delete to authenticated
  using (author_id = auth.uid());

-- ============================================================
-- files (knyttet til prosjekt eller oppgave)
-- ============================================================

create policy "members read files"
  on files for select to authenticated
  using (
    (
      project_id is not null and exists (
        select 1 from projects p
        where p.id = files.project_id and is_area_member(p.area_id)
      )
    )
    or
    (
      task_id is not null and exists (
        select 1 from tasks t
          join projects p on p.id = t.project_id
        where t.id = files.task_id and is_area_member(p.area_id)
      )
    )
  );

create policy "non-viewers insert files"
  on files for insert to authenticated
  with check (
    (
      project_id is not null and exists (
        select 1 from projects p
        where p.id = files.project_id
          and is_area_member(p.area_id)
          and not has_area_role(p.area_id, 'viewer')
      )
    )
    or
    (
      task_id is not null and exists (
        select 1 from tasks t
          join projects p on p.id = t.project_id
        where t.id = files.task_id
          and is_area_member(p.area_id)
          and not has_area_role(p.area_id, 'viewer')
      )
    )
  );

create policy "non-viewers update files"
  on files for update to authenticated
  using (
    (
      project_id is not null and exists (
        select 1 from projects p
        where p.id = files.project_id
          and is_area_member(p.area_id)
          and not has_area_role(p.area_id, 'viewer')
      )
    )
    or
    (
      task_id is not null and exists (
        select 1 from tasks t
          join projects p on p.id = t.project_id
        where t.id = files.task_id
          and is_area_member(p.area_id)
          and not has_area_role(p.area_id, 'viewer')
      )
    )
  );

create policy "non-viewers delete files"
  on files for delete to authenticated
  using (
    (
      project_id is not null and exists (
        select 1 from projects p
        where p.id = files.project_id
          and is_area_member(p.area_id)
          and not has_area_role(p.area_id, 'viewer')
      )
    )
    or
    (
      task_id is not null and exists (
        select 1 from tasks t
          join projects p on p.id = t.project_id
        where t.id = files.task_id
          and is_area_member(p.area_id)
          and not has_area_role(p.area_id, 'viewer')
      )
    )
  );

-- ============================================================
-- photos (samme form som files)
-- ============================================================

create policy "members read photos"
  on photos for select to authenticated
  using (
    (
      project_id is not null and exists (
        select 1 from projects p
        where p.id = photos.project_id and is_area_member(p.area_id)
      )
    )
    or
    (
      task_id is not null and exists (
        select 1 from tasks t
          join projects p on p.id = t.project_id
        where t.id = photos.task_id and is_area_member(p.area_id)
      )
    )
  );

create policy "non-viewers insert photos"
  on photos for insert to authenticated
  with check (
    (
      project_id is not null and exists (
        select 1 from projects p
        where p.id = photos.project_id
          and is_area_member(p.area_id)
          and not has_area_role(p.area_id, 'viewer')
      )
    )
    or
    (
      task_id is not null and exists (
        select 1 from tasks t
          join projects p on p.id = t.project_id
        where t.id = photos.task_id
          and is_area_member(p.area_id)
          and not has_area_role(p.area_id, 'viewer')
      )
    )
  );

create policy "non-viewers update photos"
  on photos for update to authenticated
  using (
    (
      project_id is not null and exists (
        select 1 from projects p
        where p.id = photos.project_id
          and is_area_member(p.area_id)
          and not has_area_role(p.area_id, 'viewer')
      )
    )
    or
    (
      task_id is not null and exists (
        select 1 from tasks t
          join projects p on p.id = t.project_id
        where t.id = photos.task_id
          and is_area_member(p.area_id)
          and not has_area_role(p.area_id, 'viewer')
      )
    )
  );

create policy "non-viewers delete photos"
  on photos for delete to authenticated
  using (
    (
      project_id is not null and exists (
        select 1 from projects p
        where p.id = photos.project_id
          and is_area_member(p.area_id)
          and not has_area_role(p.area_id, 'viewer')
      )
    )
    or
    (
      task_id is not null and exists (
        select 1 from tasks t
          join projects p on p.id = t.project_id
        where t.id = photos.task_id
          and is_area_member(p.area_id)
          and not has_area_role(p.area_id, 'viewer')
      )
    )
  );

-- ============================================================
-- budget_items (alltid via prosjekt)
-- ============================================================

create policy "members read budget_items"
  on budget_items for select to authenticated
  using (
    exists (
      select 1 from projects p
      where p.id = budget_items.project_id and is_area_member(p.area_id)
    )
  );

create policy "non-viewers insert budget_items"
  on budget_items for insert to authenticated
  with check (
    exists (
      select 1 from projects p
      where p.id = budget_items.project_id
        and is_area_member(p.area_id)
        and not has_area_role(p.area_id, 'viewer')
    )
  );

create policy "non-viewers update budget_items"
  on budget_items for update to authenticated
  using (
    exists (
      select 1 from projects p
      where p.id = budget_items.project_id
        and is_area_member(p.area_id)
        and not has_area_role(p.area_id, 'viewer')
    )
  );

create policy "non-viewers delete budget_items"
  on budget_items for delete to authenticated
  using (
    exists (
      select 1 from projects p
      where p.id = budget_items.project_id
        and is_area_member(p.area_id)
        and not has_area_role(p.area_id, 'viewer')
    )
  );
