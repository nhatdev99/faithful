# Faithful

Faithful is a Christian companion web app built with Next.js App Router and Supabase.
It focuses on Bible reading, note-taking, highlights, verse collections, sermons, community posts, and personal spiritual journey tracking.

## Tech Stack

- Next.js 16 (App Router)
- React 19
- TypeScript
- Supabase (Auth + Postgres + RLS)
- Tailwind CSS 4
- Radix UI
- Vitest

## Core Features

- Email/password registration and login
- Google OAuth login
- Automatic user profile creation in `public.users` when auth user is created
- Bible reader with reading position/history tracking
- Highlights and notes management
- Verse collections (favorites/pinned/tags)
- Sermons CRUD
- Community posts feed
- Profile dashboard with streak and reading chart data

## Project Structure

```text
src/
  app/
    api/                  # Route Handlers
    auth/callback/        # OAuth callback route
    bible/                # Bible page
    community/            # Community page
    hymns/                # Hymn library and detail
    login/                # Login page
    register/             # Register page
    notes/                # Notes page
    sermons/              # Sermons page
    verse-collections/    # Verse collections page
    profile/              # Profile page
  actions/                # Server Actions and client auth action
  components/             # UI and feature components
  lib/                    # Supabase clients, auth helpers, data access
  services/               # Domain service layer
  store/                  # Zustand stores
  data/                   # Bible data and indexes
supabase/
  schema.sql              # Database schema, RLS policies, triggers
```

## Requirements

- Node.js 20+
- npm 10+
- A Supabase project

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Create `.env.local` (do not commit secrets):

```bash
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_SUPABASE_URL="https://<your-project-ref>.supabase.co"
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY="<your-publishable-key>"
SUPABASE_SERVICE_ROLE_KEY="<your-service-role-key>"
AUTH_URL="http://localhost:3000"
```

3. Apply database schema to Supabase:

- Open Supabase SQL Editor
- Run the SQL in `supabase/schema.sql`

4. Configure Supabase Auth:

- Add redirect URL: `http://localhost:3000/auth/callback`
- If using production, also add `https://<your-domain>/auth/callback`
- Enable Google provider in Supabase dashboard if needed

5. Start development server:

```bash
npm run dev
```

App runs at `http://localhost:3000`.

## Available Scripts

- `npm run dev` - start local dev server
- `npm run build` - build for production
- `npm run start` - run production build
- `npm run lint` - run ESLint
- `npm run test` - run Vitest once
- `npm run test:watch` - run Vitest in watch mode
- `npm run validate` - validate Bible data files

## API Routes

Implemented under `src/app/api`:

- `GET/POST /api/highlights`
- `GET/PATCH/DELETE /api/highlights/[id]`
- `GET/POST /api/notes`
- `GET/PATCH/DELETE /api/notes/[id]`
- `GET/POST /api/sermons`
- `GET/PATCH/DELETE /api/sermons/[id]`
- `GET/POST /api/verse-collections`
- `GET/PATCH/DELETE /api/verse-collections/[id]`
- `GET/PATCH /api/streak`
- `GET/POST /api/posts`
- `GET /api/profile`

## Authentication Notes

- Supabase handles credentials and sessions.
- OAuth callback is handled by `src/app/auth/callback/route.ts`.
- New users are mirrored to `public.users` via DB trigger in `supabase/schema.sql`.
- Keep `SUPABASE_SERVICE_ROLE_KEY` server-only.

## Data and Security

- Row Level Security (RLS) is enabled for main tables.
- Access policies are defined in `supabase/schema.sql`.
- Most API routes check current user with auth helper before data mutation.

## Deployment Checklist

1. Set production environment variables.
2. Apply latest `supabase/schema.sql` changes.
3. Add production auth callback URLs in Supabase Auth settings.
4. Run:

```bash
npm run build
npm run test
```

## Troubleshooting

- `Missing Supabase environment variables`:
  verify `.env.local` keys and restart dev server.
- OAuth redirect errors:
  verify redirect URL in Supabase Auth settings.
- Profile not created after signup:
  ensure trigger/function in `supabase/schema.sql` has been applied.

## License

Currently unlicensed. Add a `LICENSE` file before public distribution.
