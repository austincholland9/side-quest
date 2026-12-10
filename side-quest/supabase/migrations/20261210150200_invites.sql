-- Invite links. Not in the spec's table list, but needed so someone new can
-- join from a link. A link works for anyone who has it until it expires or
-- the inviter revokes it. quest_id is linked to quests in SQ-3.

create table public.invites (
  token text primary key
    default replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', ''),
  inviter_id uuid not null references public.profiles (id) on delete cascade,
  quest_id uuid,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '30 days',
  revoked_at timestamptz,
  constraint invites_token_length check (char_length(token) >= 32)
);

create index invites_inviter_idx on public.invites (inviter_id);

alter table public.invites enable row level security;

-- Inviters can see their own links. Everything else goes through functions.
create policy "invites: read own"
  on public.invites for select
  to authenticated
  using ((select auth.uid()) = inviter_id);

revoke all on public.invites from anon;
revoke insert, update, delete on public.invites from authenticated;

-- Make a new invite link for the signed-in person.
create function public.create_invite()
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  new_token text;
begin
  if me is null then
    raise exception 'Not signed in' using errcode = '28000';
  end if;

  insert into public.invites (inviter_id)
  values (me)
  returning token into new_token;

  return new_token;
end;
$$;

revoke execute on function public.create_invite() from public, anon;
grant execute on function public.create_invite() to authenticated;

-- What an invite landing page may show before sign-in: the inviter's name
-- and photo, and whether the link still works. Nothing else.
create function public.get_invite_preview(p_token text)
returns table (inviter_id uuid, inviter_name text, inviter_photo_url text, usable boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select
    i.inviter_id,
    p.name,
    p.photo_url,
    (i.revoked_at is null and i.expires_at > now())
  from public.invites i
  join public.profiles p on p.id = i.inviter_id
  where i.token = p_token;
$$;

revoke execute on function public.get_invite_preview(text) from public;
grant execute on function public.get_invite_preview(text) to anon, authenticated;

-- Accept an invite: connect the signed-in person with the inviter.
-- Safe to call twice. Returns the inviter's id.
create function public.accept_invite(p_token text)
returns uuid
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  inv public.invites%rowtype;
  existing public.connection_status;
begin
  if me is null then
    raise exception 'Not signed in' using errcode = '28000';
  end if;

  select * into inv from public.invites where token = p_token;
  if not found or inv.revoked_at is not null or inv.expires_at <= now() then
    raise exception 'Invite link is not valid' using errcode = 'P0002';
  end if;

  if inv.inviter_id = me then
    return inv.inviter_id;
  end if;

  select status into existing
  from public.connections
  where user_a = least(me, inv.inviter_id) and user_b = greatest(me, inv.inviter_id);

  if existing = 'blocked' then
    raise exception 'Invite link is not valid' using errcode = 'P0002';
  end if;

  insert into public.connections (user_a, user_b)
  values (least(me, inv.inviter_id), greatest(me, inv.inviter_id))
  on conflict (user_a, user_b) do nothing;

  return inv.inviter_id;
end;
$$;

revoke execute on function public.accept_invite(text) from public, anon;
grant execute on function public.accept_invite(text) to authenticated;
