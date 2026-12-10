# Setup

Steps to run Side Quest locally and on Vercel. Keys go in `.env.local` and in
Vercel's environment settings, never in the repo.

## 1. Supabase project

1. Create a project at supabase.com (region: US East).
2. Project Settings > API Keys: copy the **Project URL** and the **publishable**
   key into `.env.local` (see `.env.example`). Keep the secret key private;
   Milestone 1 doesn't use it.
3. Apply migrations from this repo:
   ```bash
   npx supabase login
   npx supabase link --project-ref <your-project-ref>
   npm run db:push
   ```

## 2. Supabase Auth settings

Authentication > URL Configuration:

- **Site URL:** your production URL, for example `https://side-quest.vercel.app`
- **Redirect URLs:**
  - `http://localhost:3000/**`
  - `https://<your-production-domain>/**`
  - `https://*-<your-vercel-team>.vercel.app/**` (preview deploys)

Authentication > Emails > SMTP Settings: turn on **custom SMTP** (Resend,
Postmark or similar). Supabase's built-in sender only emails members of your
Supabase team, two an hour, so friends can't sign in without this.

Authentication > Emails > Templates: replace both **Magic link** and
**Confirm signup** with the template below. It sends a link that works in any
browser plus a code people can type, for when the email opens in a different
app than the one that asked for it.

Subject: `Your Side Quest sign-in`

```html
<h2>Sign in to Side Quest</h2>
<p><a href="{{ .RedirectTo }}&token_hash={{ .TokenHash }}&type=email">Tap to sign in</a></p>
<p>Or type this code in the app: <strong>{{ .Token }}</strong></p>
<p>If you didn't ask for this, you can ignore it.</p>
```

The link relies on the Redirect URLs above. If a link ever lands on a broken
page, check that the domain is in that list.

## 3. Vercel

1. Import the GitHub repo.
2. Settings > Environment Variables: add `NEXT_PUBLIC_SUPABASE_URL` and
   `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` for Production and Preview.
3. Deploy.

## 4. Google Maps (needed from SQ-4)

1. Google Cloud: a project with billing on.
2. Enable **Maps JavaScript API** and **Places API (New)**.
3. Create an API key restricted to those two APIs and to these referrers:
   `http://localhost:3000/*`, `https://<your-production-domain>/*`,
   `https://*.vercel.app/*`.
4. Map Management: create a **JavaScript** map ID with **vector** rendering.
5. Map Styles: create a style, attach it to the map ID, and set:
   - Land and buildings: `#99A5C5`
   - Local streets: `#C3CAD7`; main roads: `#E8EBF1`
   - Parks: `#96B989`; water: `#5498C1`
   - Business and point-of-interest labels: off
6. Add `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` and `NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID`
   to `.env.local` and Vercel.

## Database checks

`npm run test:db` applies every migration to a throwaway database on a local
Postgres and runs the row level security checks in `supabase/tests/`. It uses
the standard `PGHOST`, `PGPORT` and `PGUSER` variables.
