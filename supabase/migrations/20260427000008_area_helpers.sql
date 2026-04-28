-- Furunes — Fase 2: helper for atomisk område-oppretting
-- Oppretter et område og legger til oppretteren som owner i én transaksjon.
-- Bruker security definer for å omgå RLS — uten dette ville insert i
-- area_members feilet (policy'en krever at man allerede er owner) og
-- .insert().select() på areas ville feilet RLS for SELECT på rader man nettopp
-- har lagt til men ikke er medlem av ennå.

create or replace function create_area_with_owner(
  _name text,
  _slug text,
  _icon text
)
returns table(id uuid, slug text)
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid;
  new_id uuid;
begin
  uid := auth.uid();
  if uid is null then
    raise exception 'not authenticated';
  end if;

  insert into areas (name, slug, icon, created_by)
  values (_name, _slug, coalesce(nullif(_icon, ''), null), uid)
  returning areas.id into new_id;

  insert into area_members (area_id, user_id, role)
  values (new_id, uid, 'owner');

  return query select new_id, _slug;
end;
$$;

grant execute on function create_area_with_owner(text, text, text) to authenticated;
