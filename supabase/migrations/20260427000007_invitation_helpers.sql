-- Furunes — Fase 2: helper-funksjoner for invitasjons-aksept
-- Invitasjons-mottakeren er ikke medlem ennå, så RLS hindrer dem fra å lese
-- invitasjons-raden direkte. Disse funksjonene bruker security definer for å
-- omgå RLS på en kontrollert måte (kun token-basert oppslag).

-- Henter invitasjons-info fra token (anonyme/ikke-medlemmer kan kalle).
create or replace function get_invitation_by_token(_token text)
returns table (
  id uuid,
  area_id uuid,
  area_name text,
  area_slug text,
  area_icon text,
  email text,
  role text,
  expires_at timestamptz,
  accepted_at timestamptz
)
language sql
security definer
stable
set search_path = public
as $$
  select
    i.id,
    i.area_id,
    a.name as area_name,
    a.slug as area_slug,
    a.icon as area_icon,
    i.email,
    i.role,
    i.expires_at,
    i.accepted_at
  from area_invitations i
    join areas a on a.id = i.area_id
  where i.token = _token
  limit 1;
$$;

-- Aksepter invitasjon: oppretter area_members-rad for innlogget bruker,
-- markerer invitasjon som akseptert, returnerer area_id.
create or replace function accept_invitation(_token text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  inv record;
  uid uuid;
begin
  uid := auth.uid();
  if uid is null then
    raise exception 'not authenticated';
  end if;

  select id, area_id, role, expires_at, accepted_at
    into inv
    from area_invitations
    where token = _token;

  if not found then
    raise exception 'invitation not found';
  end if;
  if inv.accepted_at is not null then
    raise exception 'invitation already accepted';
  end if;
  if inv.expires_at < now() then
    raise exception 'invitation expired';
  end if;

  insert into area_members (area_id, user_id, role)
  values (inv.area_id, uid, inv.role)
  on conflict (area_id, user_id) do nothing;

  update area_invitations
    set accepted_at = now()
    where id = inv.id;

  return inv.area_id;
end;
$$;

-- Tillat anonyme/innloggede å kalle disse RPC-ene.
grant execute on function get_invitation_by_token(text) to anon, authenticated;
grant execute on function accept_invitation(text) to authenticated;
