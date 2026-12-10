-- Quest creation and visibility checks.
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
  ('00000000-0000-0000-0000-0000000000a1'),  -- host
  ('00000000-0000-0000-0000-0000000000b1'),  -- connected friend
  ('00000000-0000-0000-0000-0000000000c1'),  -- second friend, joins by link
  ('00000000-0000-0000-0000-0000000000d1');  -- stranger
update public.profiles set name = 'Host' where id = '00000000-0000-0000-0000-0000000000a1';
update public.profiles set name = 'Friend' where id = '00000000-0000-0000-0000-0000000000b1';
insert into public.connections (user_a, user_b) values ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000b1');

-- Host creates a favor for the connected friend
select pg_temp.as_user('00000000-0000-0000-0000-0000000000a1');
select quest_id, invite_token from public.create_quest(
  'favor', 'Pick up my dry cleaning', 'Pleaseeee', 'laundry', 'quick', 2::smallint,
  40.7, -74.0, 'Hudson Street', null, array['00000000-0000-0000-0000-0000000000b1']::uuid[]
) \gset
select set_config('test.quest', :'quest_id', false), set_config('test.token', :'invite_token', false);
select pg_temp.check((select count(*) from public.quest_members where quest_id = :'quest_id') = 1, 'quest saved with its invitee');
select pg_temp.check(public.quest_invite_token(:'quest_id') = :'invite_token', 'host can fetch the share link');

-- Inviting a stranger fails
do $$ begin
  perform public.create_quest('favor', 'Nope', '', 'errand', 'quick', 1::smallint, null, null, null, null,
    array['00000000-0000-0000-0000-0000000000d1']::uuid[]);
  raise exception 'FAILED: invited a stranger';
exception when insufficient_privilege then raise notice 'ok: cannot invite a stranger';
end $$;

-- Solo quests: no invitees, no hearts, no link
select pg_temp.check((select invite_token is null from public.create_quest('solo', 'Morning run', '', 'fitness', 'quick', 3::smallint, null, null, null, null, '{}')), 'solo quest has no share link');
select pg_temp.check((select hearts is null from public.quests where kind = 'solo'), 'solo quest stores no hearts');

-- Friend sees the quest and the host's profile; stranger sees nothing
reset role; select pg_temp.as_user('00000000-0000-0000-0000-0000000000b1');
select pg_temp.check((select count(*) from public.quests) = 1, 'invitee sees the quest');
select pg_temp.check((select count(*) from public.quest_members) = 1, 'invitee sees who is in');

reset role; select pg_temp.as_user('00000000-0000-0000-0000-0000000000d1');
select pg_temp.check((select count(*) from public.quests) = 0, 'stranger sees no quests');
select pg_temp.check((select count(*) from public.quest_members) = 0, 'stranger sees no members');
select pg_temp.check(public.quest_invite_token(current_setting('test.quest')::uuid) is null, 'stranger cannot fetch the share link');

-- Second friend joins from the quest link: connected and on the quest
reset role; select pg_temp.as_user('00000000-0000-0000-0000-0000000000c1');
select pg_temp.check((select quest_title from public.get_invite_preview(current_setting('test.token'))) = 'Pick up my dry cleaning', 'preview names the quest');
select pg_temp.check((select quest_id from public.accept_invite(current_setting('test.token'))) = current_setting('test.quest')::uuid, 'accept returns the quest');
select pg_temp.check((select count(*) from public.accept_invite(current_setting('test.token'))) = 1, 'accepting twice is safe');
select pg_temp.check((select count(*) from public.quests) = 1, 'link joiner sees the quest');
select pg_temp.check((select count(*) from public.quest_members) = 2, 'link joiner sees both members');
select pg_temp.check((select count(*) from public.profiles) = 3, 'link joiner sees host and the other invitee');

-- No direct writes
do $$ begin
  update public.quests set title = 'hacked';
  raise exception 'FAILED: direct quest update allowed';
exception when insufficient_privilege then raise notice 'ok: direct quest update denied';
end $$;
do $$ begin
  insert into public.quest_members (quest_id, user_id) values (current_setting('test.quest')::uuid, '00000000-0000-0000-0000-0000000000d1');
  raise exception 'FAILED: direct member insert allowed';
exception when insufficient_privilege then raise notice 'ok: direct member insert denied';
end $$;

reset role;
