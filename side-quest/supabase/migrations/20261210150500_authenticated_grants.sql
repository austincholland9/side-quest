-- Table access for signed-in people. Newer Supabase projects no longer grant
-- this automatically, so the API refuses every read without it. Row level
-- security policies still decide which rows each person can see.
-- Signed-out visitors (anon) get nothing. Writes stay limited to what earlier
-- migrations allow: own name and photo, and the security definer functions.

grant select on
  public.profiles,
  public.connections,
  public.invites,
  public.quests,
  public.quest_members
to authenticated;

-- Matches the "connections: remove own pairs" policy.
grant delete on public.connections to authenticated;
