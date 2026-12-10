-- Side Quest schema for a plain local Postgres (15 or newer).
-- Run:  createdb side_quest && psql -d side_quest -f side-quest-postgres-local.sql
-- The first part creates small stand-ins for Supabase's auth and storage schemas
-- (auth.users, auth.uid(), anon/authenticated roles), so the real migrations below run unchanged.

-- Minimal stand-ins for the Supabase auth and storage schemas, so migrations
-- and RLS checks run on plain Postgres. Not used by the hosted project.
do $$ begin if not exists (select 1 from pg_roles where rolname=$q$anon$q$) then create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls; end if; end $$;
create schema auth; create table auth.users (id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema public, auth to anon, authenticated; grant execute on function auth.uid() to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to anon, authenticated;
alter default privileges in schema public grant select, insert, update, delete on tables to anon, authenticated;
create schema storage;
create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
alter table storage.objects enable row level security;
create function storage.foldername(name text) returns text[] language sql immutable as $$ select string_to_array(name, '/') $$;

-- ===== 20261210150000_profiles.sql =====
-- Profiles: the spec's `users` table. One row per signed-in person.
-- Read access widens in later migrations (connections, quest members).

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '' check (char_length(name) <= 60),
  photo_url text check (photo_url is null or char_length(photo_url) <= 1024),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is 'Public profile for each person: name and photo.';

alter table public.profiles enable row level security;

-- Everyone can read their own profile.
create policy "profiles: read own"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

-- Everyone can edit their own name and photo, and nothing else.
create policy "profiles: update own"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Rows are created by the trigger below, never by clients.
revoke insert, delete on public.profiles from anon, authenticated;
revoke update on public.profiles from anon, authenticated;
grant update (name, photo_url) on public.profiles to authenticated;

-- Keep updated_at current.
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Create a profile when someone signs up.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id)
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ===== 20261210150100_connections.sql =====
-- Connections: one row per pair of people who quest together.
-- Stored once per pair with user_a < user_b, so a pair can't appear twice.

create type public.connection_status as enum ('active', 'blocked');

create table public.connections (
  user_a uuid not null references public.profiles (id) on delete cascade,
  user_b uuid not null references public.profiles (id) on delete cascade,
  status public.connection_status not null default 'active',
  blocked_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (user_a, user_b),
  constraint connections_ordered check (user_a < user_b),
  constraint connections_block_owner check (
    (status = 'blocked') = (blocked_by is not null)
    and (blocked_by is null or blocked_by in (user_a, user_b))
  )
);

create index connections_user_b_idx on public.connections (user_b);

alter table public.connections enable row level security;

-- Either person in a pair can see it.
create policy "connections: read own pairs"
  on public.connections for select
  to authenticated
  using ((select auth.uid()) in (user_a, user_b));

-- Either person can remove the connection.
create policy "connections: remove own pairs"
  on public.connections for delete
  to authenticated
  using ((select auth.uid()) in (user_a, user_b));

-- New rows come only from accept_invite(); blocking gets its own function in SQ-9.
revoke insert, update on public.connections from anon, authenticated;
revoke all on public.connections from anon;

-- True when two people have an active connection. Used by other policies,
-- so it runs as definer to avoid policy recursion.
create function public.are_connected(a uuid, b uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.connections c
    where c.user_a = least(a, b)
      and c.user_b = greatest(a, b)
      and c.status = 'active'
  );
$$;

revoke execute on function public.are_connected(uuid, uuid) from public, anon;
grant execute on function public.are_connected(uuid, uuid) to authenticated;

-- People can read the profiles of anyone they are connected to.
create policy "profiles: read connections"
  on public.profiles for select
  to authenticated
  using (public.are_connected((select auth.uid()), id));

-- ===== 20261210150200_invites.sql =====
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

-- ===== 20261210150300_avatars_bucket.sql =====
-- Profile photos. Public bucket: files have random names under the owner's
-- folder, so URLs can't be guessed but still work in image tags.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 2097152, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;

create policy "avatars: upload to own folder"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "avatars: read own files"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "avatars: replace own files"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "avatars: delete own files"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- ===== 20261210150400_quests.sql =====
-- Quests and the people invited to them.
-- The host is quests.host_id; quest_members holds everyone else.

create type public.quest_kind as enum ('favor', 'together', 'solo');
create type public.quest_type as enum ('errand', 'fitness', 'ride', 'laundry', 'food', 'social', 'gift', 'home');
create type public.quest_size as enum ('quick', 'standard', 'big', 'epic');
create type public.quest_status as enum ('active', 'cancelled', 'rewarded');
create type public.member_status as enum ('invited', 'accepted', 'done', 'rewarded', 'passed');

create table public.quests (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references public.profiles (id) on delete cascade,
  kind public.quest_kind not null,
  title text not null check (char_length(btrim(title)) between 1 and 80),
  details text not null default '' check (char_length(details) <= 500),
  type public.quest_type not null,
  size public.quest_size not null,
  hearts smallint check (hearts between 1 and 3),
  lat double precision check (lat between -90 and 90),
  lng double precision check (lng between -180 and 180),
  place_label text check (char_length(place_label) <= 200),
  series_id uuid, -- linked to quest_series in SQ-11
  starts_at timestamptz,
  status public.quest_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint quests_hearts_by_kind check ((kind = 'solo') = (hearts is null)),
  constraint quests_pin_pair check ((lat is null) = (lng is null)),
  constraint quests_label_needs_pin check (place_label is null or lat is not null)
);

create index quests_host_idx on public.quests (host_id, created_at desc);

create trigger quests_set_updated_at
  before update on public.quests
  for each row execute function public.set_updated_at();

create table public.quest_members (
  quest_id uuid not null references public.quests (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  status public.member_status not null default 'invited',
  accepted_at timestamptz,
  done_at timestamptz,
  created_at timestamptz not null default now(),
  primary key (quest_id, user_id)
);

create index quest_members_user_idx on public.quest_members (user_id, created_at desc);

-- Invite links can point at a quest: opening one joins that quest.
alter table public.invites
  add constraint invites_quest_fk foreign key (quest_id) references public.quests (id) on delete cascade;
create index invites_quest_idx on public.invites (quest_id) where quest_id is not null;

-- Helpers run as definer so policies on quests and members don't loop.
create function public.can_see_quest(p_quest_id uuid, p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.quests q where q.id = p_quest_id and q.host_id = p_user)
      or exists (select 1 from public.quest_members m where m.quest_id = p_quest_id and m.user_id = p_user);
$$;

create function public.share_a_quest(a uuid, b uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from (
      select q.id as quest_id, q.host_id as user_id from public.quests q
      union all
      select m.quest_id, m.user_id from public.quest_members m
    ) x
    join (
      select q.id as quest_id, q.host_id as user_id from public.quests q
      union all
      select m.quest_id, m.user_id from public.quest_members m
    ) y on x.quest_id = y.quest_id
    where x.user_id = a and y.user_id = b
  );
$$;

revoke execute on function public.can_see_quest(uuid, uuid) from public, anon;
revoke execute on function public.share_a_quest(uuid, uuid) from public, anon;
grant execute on function public.can_see_quest(uuid, uuid) to authenticated;
grant execute on function public.share_a_quest(uuid, uuid) to authenticated;

alter table public.quests enable row level security;
alter table public.quest_members enable row level security;

-- Only the host and invited people can see a quest and its pin.
create policy "quests: host and members read"
  on public.quests for select
  to authenticated
  using (public.can_see_quest(id, (select auth.uid())));

create policy "quest_members: visible to the quest's people"
  on public.quest_members for select
  to authenticated
  using (public.can_see_quest(quest_id, (select auth.uid())));

-- People on the same quest can see each other's name and photo.
create policy "profiles: read quest mates"
  on public.profiles for select
  to authenticated
  using (public.share_a_quest((select auth.uid()), id));

-- All writes go through functions (create_quest now; status changes in SQ-6).
revoke all on public.quests, public.quest_members from anon;
revoke insert, update, delete on public.quests, public.quest_members from authenticated;

-- Create a quest, add the chosen people, and make its share link, in one step.
-- Invitees must be active connections of the host. Solo quests have no one else.
create function public.create_quest(
  p_kind public.quest_kind,
  p_title text,
  p_details text,
  p_type public.quest_type,
  p_size public.quest_size,
  p_hearts smallint,
  p_lat double precision,
  p_lng double precision,
  p_place_label text,
  p_starts_at timestamptz,
  p_member_ids uuid[]
)
returns table (quest_id uuid, invite_token text)
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  members uuid[] := coalesce(array(select distinct unnest(p_member_ids)), '{}');
  new_id uuid;
  v_token text;
begin
  if me is null then
    raise exception 'Not signed in' using errcode = '28000';
  end if;

  if p_kind = 'solo' and cardinality(members) > 0 then
    raise exception 'Solo quests have no invitees' using errcode = '22023';
  end if;

  if me = any (members) then
    raise exception 'The host is not an invitee' using errcode = '22023';
  end if;

  if exists (select 1 from unnest(members) as u(id) where not public.are_connected(me, u.id)) then
    raise exception 'You can only invite people you are connected to' using errcode = '42501';
  end if;

  if cardinality(members) > 20 then
    raise exception 'Too many people on one quest' using errcode = '22023';
  end if;

  insert into public.quests (host_id, kind, title, details, type, size, hearts, lat, lng, place_label, starts_at)
  values (
    me, p_kind, btrim(p_title), coalesce(p_details, ''), p_type, p_size,
    case when p_kind = 'solo' then null else p_hearts end,
    p_lat, p_lng, nullif(btrim(p_place_label), ''), p_starts_at
  )
  returning id into new_id;

  insert into public.quest_members (quest_id, user_id)
  select new_id, u.id from unnest(members) as u(id);

  if p_kind <> 'solo' then
    insert into public.invites (inviter_id, quest_id)
    values (me, new_id)
    returning token into v_token;
  end if;

  return query select new_id, v_token;
end;
$$;

revoke execute on function public.create_quest(public.quest_kind, text, text, public.quest_type, public.quest_size, smallint, double precision, double precision, text, timestamptz, uuid[]) from public, anon;
grant execute on function public.create_quest(public.quest_kind, text, text, public.quest_type, public.quest_size, smallint, double precision, double precision, text, timestamptz, uuid[]) to authenticated;

-- The share link for a quest the caller hosts (made when the quest was created).
create function public.quest_invite_token(p_quest_id uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select i.token
  from public.invites i
  join public.quests q on q.id = i.quest_id
  where i.quest_id = p_quest_id
    and q.host_id = auth.uid()
    and i.revoked_at is null
    and i.expires_at > now()
  order by i.created_at desc
  limit 1;
$$;

revoke execute on function public.quest_invite_token(uuid) from public, anon;
grant execute on function public.quest_invite_token(uuid) to authenticated;

-- Invite preview now also says which quest a link is for.
drop function public.get_invite_preview(text);
create function public.get_invite_preview(p_token text)
returns table (
  inviter_id uuid,
  inviter_name text,
  inviter_photo_url text,
  usable boolean,
  quest_id uuid,
  quest_title text,
  quest_kind public.quest_kind,
  invitee_count integer
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    i.inviter_id,
    p.name,
    p.photo_url,
    (i.revoked_at is null and i.expires_at > now() and (q.id is null or q.status = 'active')),
    q.id,
    q.title,
    q.kind,
    (select count(*)::integer from public.quest_members m where m.quest_id = q.id)
  from public.invites i
  join public.profiles p on p.id = i.inviter_id
  left join public.quests q on q.id = i.quest_id
  where i.token = p_token;
$$;

revoke execute on function public.get_invite_preview(text) from public;
grant execute on function public.get_invite_preview(text) to anon, authenticated;

-- Accepting a quest link also adds you to that quest. Returns where to go.
drop function public.accept_invite(text);
create function public.accept_invite(p_token text)
returns table (inviter_id uuid, quest_id uuid)
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  inv public.invites%rowtype;
  existing public.connection_status;
  q_status public.quest_status;
begin
  if me is null then
    raise exception 'Not signed in' using errcode = '28000';
  end if;

  select * into inv from public.invites where token = p_token;
  if not found or inv.revoked_at is not null or inv.expires_at <= now() then
    raise exception 'Invite link is not valid' using errcode = 'P0002';
  end if;

  if inv.inviter_id = me then
    return query select inv.inviter_id, inv.quest_id;
    return;
  end if;

  select c.status into existing
  from public.connections c
  where c.user_a = least(me, inv.inviter_id) and c.user_b = greatest(me, inv.inviter_id);

  if existing = 'blocked' then
    raise exception 'Invite link is not valid' using errcode = 'P0002';
  end if;

  if inv.quest_id is not null then
    select q.status into q_status from public.quests q where q.id = inv.quest_id;
    if q_status is distinct from 'active' then
      raise exception 'Invite link is not valid' using errcode = 'P0002';
    end if;
  end if;

  insert into public.connections (user_a, user_b)
  values (least(me, inv.inviter_id), greatest(me, inv.inviter_id))
  on conflict (user_a, user_b) do nothing;

  if inv.quest_id is not null then
    insert into public.quest_members (quest_id, user_id)
    values (inv.quest_id, me)
    on conflict on constraint quest_members_pkey do nothing;
  end if;

  return query select inv.inviter_id, inv.quest_id;
end;
$$;

revoke execute on function public.accept_invite(text) from public, anon;
grant execute on function public.accept_invite(text) to authenticated;
