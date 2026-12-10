-- RLS checks for profiles, connections and invites. Fails loudly on any miss.
\set ON_ERROR_STOP 1
\o /dev/null

create or replace function pg_temp.as_user(uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claim.sub', coalesce(uid::text, ''), false);
  execute 'set role ' || case when uid is null then 'anon' else 'authenticated' end;
end $$;

create or replace function pg_temp.check(ok boolean, label text) returns void language plpgsql as $$
begin
  if not ok then raise exception 'FAILED: %', label; end if;
  raise notice 'ok: %', label;
end $$;

reset role;
insert into auth.users values
  ('00000000-0000-0000-0000-00000000000a'),  -- Jess (host)
  ('00000000-0000-0000-0000-00000000000b'),  -- Sam (friend)
  ('00000000-0000-0000-0000-00000000000c');  -- Stranger
update public.profiles set name = 'Jess' where id = '00000000-0000-0000-0000-00000000000a';
update public.profiles set name = 'Sam' where id = '00000000-0000-0000-0000-00000000000b';

-- Jess makes an invite
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
select public.create_invite() as token \gset
select pg_temp.check(char_length(:'token') = 64, 'invite token is 64 chars');
select set_config('test.token', :'token', false);

-- Signed-out preview shows the inviter's name only
reset role; select pg_temp.as_user(null);
select pg_temp.check((select inviter_name from public.get_invite_preview(:'token')) = 'Jess', 'anon sees inviter name in preview');
select pg_temp.check((select count(*) from public.get_invite_preview('nope')) = 0, 'unknown token previews nothing');

-- Before joining, Sam can't see Jess
reset role; select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
select pg_temp.check((select count(*) from public.profiles) = 1, 'Sam sees only own profile before joining');

-- Sam joins; twice is safe
select public.accept_invite(:'token');
select public.accept_invite(:'token');
select pg_temp.check((select count(*) from public.connections) = 1, 'one connection after two accepts');
select pg_temp.check((select count(*) from public.profiles) = 2, 'Sam sees Jess after joining');

-- Stranger sees neither the connection nor the profiles
reset role; select pg_temp.as_user('00000000-0000-0000-0000-00000000000c');
select pg_temp.check((select count(*) from public.connections) = 0, 'stranger sees no connections');
select pg_temp.check((select count(*) from public.profiles) = 1, 'stranger sees only own profile');
select pg_temp.check((select count(*) from public.invites) = 0, 'stranger sees no invites');

-- Clients can't write connections directly
do $$ begin
  insert into public.connections (user_a, user_b) values ('00000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000c');
  raise exception 'FAILED: direct connection insert allowed';
exception when insufficient_privilege then raise notice 'ok: direct connection insert denied';
end $$;

-- Expired links fail
reset role;
update public.invites set expires_at = now() - interval '1 second' where token = :'token';
select pg_temp.as_user('00000000-0000-0000-0000-00000000000c');
do $$ begin
  perform public.accept_invite(current_setting('test.token'));
  raise exception 'FAILED: expired invite accepted';
exception when sqlstate 'P0002' then
  raise notice 'ok: expired invite rejected';
end $$;

-- Anon can't accept or create
reset role; select pg_temp.as_user(null);
do $$ begin
  perform public.create_invite();
  raise exception 'FAILED: anon created invite';
exception when insufficient_privilege then raise notice 'ok: anon cannot create invites';
end $$;

-- Either person can remove the connection
reset role; select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
delete from public.connections;
select pg_temp.check((select count(*) from public.connections) = 0, 'Jess removed the connection');

reset role;
