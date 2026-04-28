-- Furunes — Fase 1: triggers
-- Auto-opprettelse av profiles ved signup, og auto-set av tasks.completed_at.

-- ============================================================
-- handle_new_user: opprett profil når en bruker registreres
-- ============================================================

create or replace function handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data ->> 'display_name',
      split_part(new.email, '@', 1)
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- ============================================================
-- tasks.completed_at: settes automatisk når status går til 'done',
-- nullstilles når status går fra 'done' til noe annet.
-- ============================================================

create or replace function set_task_completed_at()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'INSERT' then
    if new.status = 'done' and new.completed_at is null then
      new.completed_at := now();
    end if;
  elsif tg_op = 'UPDATE' then
    if new.status = 'done' and old.status is distinct from 'done' then
      new.completed_at := now();
    elsif new.status <> 'done' and old.status = 'done' then
      new.completed_at := null;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists tasks_set_completed_at_insert on tasks;
create trigger tasks_set_completed_at_insert
  before insert on tasks
  for each row execute function set_task_completed_at();

drop trigger if exists tasks_set_completed_at_update on tasks;
create trigger tasks_set_completed_at_update
  before update on tasks
  for each row execute function set_task_completed_at();
