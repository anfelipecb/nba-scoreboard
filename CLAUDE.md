# NBA Live Scoreboard

## Architecture

```
ESPN API (polls every 30s)
    ↓
Railway Worker (apps/worker)
    ↓ upserts scores
Supabase (Database + Realtime + Auth)
    ↓ pushes updates via Realtime
Vercel (apps/web - Next.js)
    ↓ renders
Browser
```

## Services

### Frontend — `apps/web/`
- **Stack**: Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui
- **Deployed to**: Vercel
- **Supabase client**: `@supabase/supabase-js` + `@supabase/ssr`
- **Features**: Live scoreboard, auth (sign up/in/out), team favorites picker
- **Realtime**: Subscribes to Supabase Realtime for live score updates (no polling)

### Worker — `apps/worker/`
- **Stack**: Node.js
- **Deployed to**: Railway
- **Job**: Polls ESPN scoreboard API every 30 seconds, parses game data, upserts into Supabase `games` table
- **Auth**: Uses Supabase service role key (bypasses RLS)

### Database — Supabase
- **Tables**: `games` (scores, status, clock, logos), `favorites` (user_id, team_abbr)
- **Realtime**: Enabled on `games` table — pushes updates to all connected frontends
- **Auth**: Supabase Auth with email/password
- **RLS**: `games` readable by all; `favorites` scoped to owning user

## Environment Variables

### Frontend (`apps/web/.env.local`)
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### Worker (`apps/worker/.env`)
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`

## Commands
- `npm run dev` — starts all apps via Turbo
- `cd apps/web && npm run dev` — frontend only
- `cd apps/worker && node index.js` — worker only
