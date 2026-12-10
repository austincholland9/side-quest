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
