# Side Quest (working title)

A mobile-first web app that gets people doing things for those around them. Players complete quests, earn XP for their own level, and earn hearts that raise a 1 to 5 relationship level with each person. For couples, friends and solo players.

`SPEC.md` is the source of truth. Read it before planning any work. Visual references are in `reference/`.

## Stack
- Next.js (App Router), TypeScript, Tailwind
- Supabase: auth, Postgres, storage
- Google Maps JavaScript API with cloud-based styling (map ID) and Places Autocomplete
- Deploy on Vercel
- Use current stable versions and check official docs before using an API

## How to work
- Build one milestone at a time, in ticket order (SQ-1 to SQ-14).
- Plan the milestone first and wait for approval.
- After each ticket: run typecheck, lint and tests, then commit.
- At the end of a milestone, stop and list how to test it on a phone.
- If the spec is unclear or wrong, ask. Do not invent features.
- Anything under "Later" in the spec is out of scope.

## Rules
- Keys go in `.env.local`. Keep `.env.example` current. Never commit secrets.
- Only public keys reach the browser. The Supabase service role key is server only.
- Enable row level security on every table.
- All reward writes happen on the server and are safe to retry.
- Keep reward and level math in one pure module with unit tests.
- Database changes go through migration files.
- Design for a 390px wide screen first. Tap targets at least 44px. Respect reduced motion.
- UI copy: plain, short, calm and playful. One clear primary action per screen.
- No GTA or Rockstar names, logos, fonts, art or sounds.

## Commands
- `npm run dev`: local server at http://localhost:3000
- `npm run build`: production build
- `npm run check`: typecheck, lint and unit tests (run after every ticket)
- `npm run typecheck`, `npm run lint`, `npm test`: one at a time
- `npm run db:new <name>`: new migration file in `supabase/migrations/`
- `npm run db:push`: apply migrations to the linked Supabase project (`npx supabase link` first)
- `npm run db:types`: regenerate database types from the linked project
- `npm run test:db`: apply migrations to a throwaway local Postgres and run the RLS checks in `supabase/tests/`
- Setup steps for Supabase, Vercel and Google Maps: `docs/SETUP.md`

## Next.js notes
This is Next.js 16.5. Middleware is now `src/proxy.ts`, and `cacheComponents` is on. Read `AGENTS.md` and the docs in `node_modules/next/dist/docs/` before using an API you have not used here.
