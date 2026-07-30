# The Boys

The Boys helps a group of friends organize futsal sessions without spreadsheets or long message threads. Organizers create a dated poll, players confirm participation by choosing a preferred position, and the app creates equal-sized teams that organizers can adjust.

The product intentionally does **not** store or use player skill ratings, levels, scores, rankings, or classifications. Team generation uses attendance, position preferences, equal team sizes, fair randomization, and manual organizer changes so session planning stays friendly and respectful.

## Technology

- Next.js 16.2.12 with the App Router and Turbopack
- React and React DOM 19.2.8
- TypeScript 5.9 with strict and unchecked-index checks
- Tailwind CSS 4.1 and shadcn/ui components
- Supabase JS 2.111 and Supabase SSR 0.12
- Supabase PostgreSQL, Row Level Security, and Google OAuth
- Zod 4 validation and Vitest 4 unit tests
- ESLint 9, Prettier 3, Husky, and lint-staged

Exact resolved versions are recorded in `package-lock.json`.

## Architecture

Initial session, poll, vote, profile, and team data is loaded in a Server Component. Browser components own temporary interaction state only. Server Actions authenticate the caller, validate untrusted input, check permissions, call focused repositories, map errors, and revalidate the affected route.

Supabase clients have explicit boundaries:

- `src/lib/supabase/client.ts`: singleton browser client
- `src/lib/supabase/server.ts`: cookie-aware server client
- `src/lib/supabase/proxy.ts` and `proxy.ts`: session-cookie refresh
- No admin client exists because current workflows do not require a service-role bypass

Repositories in `src/server/repositories` own persistence. Pure domain logic, including team generation and date grouping, has no database dependency and is covered by unit tests.

## Project Structure

```text
src/
  app/                       Next.js routes and route-level states
  components/                Shared layout, UI, poll, and team components
  contexts/                  Browser authentication context
  features/
    auth/actions/            Profile mutations
    polls/                   Poll actions, components, schemas, and utilities
    team-generation/         Pure rating-free generation service
    teams/actions/           Organizer-only team persistence
  lib/
    dates/                    Timezone-aware date utilities
    env/                      Public and server environment validation
    errors/                   Typed application/action errors
    supabase/                 Browser, server, and proxy clients
  server/
    repositories/            Domain-specific Supabase queries
  types/                     Database and domain contracts
supabase/migrations/         Reviewed PostgreSQL and RLS migrations
```

## Prerequisites

- Node.js 20.9.0 or newer; `.nvmrc` pins the minimum supported runtime
- npm 11.8.0; `package.json` declares the package-manager version
- A Supabase project with the existing `users`, `polls`, `votes`, and `teams` tables
- A Google OAuth application configured through Supabase Auth

Use npm only. Do not add a second package-manager lockfile.

## Local Setup

```bash
nvm use
npm ci
cp .env.local.example .env.local
npm run dev
```

Open `http://localhost:3000`.

## Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
NEXT_PUBLIC_APP_TIME_ZONE=UTC

# Optional and server-only. Current application flows do not use it.
SUPABASE_SERVICE_ROLE_KEY=
```

Use an IANA timezone such as `Europe/London` or `America/New_York`. Database timestamps are stored in UTC; `futsal_date` remains a date-only scheduling value.

Legacy Supabase anon keys remain accepted temporarily by the runtime for local upgrade compatibility. Rename `NEXT_PUBLIC_SUPABASE_ANON_KEY` to `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Never prefix a service-role key with `NEXT_PUBLIC_`.

Google client IDs and secrets belong in the Supabase Google provider configuration. They are not Next.js public environment variables.

## Supabase Setup

1. Create or select a Supabase project.
2. Confirm the existing four application tables match the pre-migration deployment.
3. Review and apply migrations in timestamp order:

   ```bash
   supabase db push
   ```

4. In Supabase Authentication, enable Google and add its OAuth credentials.
5. Add local and production callback URLs ending in `/auth/callback` to the Supabase redirect allow list.
6. Promote organizer profiles by setting `public.users.role` to `ADMIN` through a trusted database workflow. The application and RLS prevent users from changing their own role.

The dated-poll migration adds `futsal_date`, optional start time and venue, status, soft-deletion metadata, indexes, a unique vote constraint, and RLS policies. Existing polls are backfilled from `created_at` in UTC. Apply this migration before deploying the upgraded application.

The migration deliberately does not rewrite existing foreign-key cascade behavior. Poll deletion is now a soft delete, so related votes and teams remain available for history and can no longer block deletion of the final poll.

## Database Types

`src/types/database.ts` is the reviewed migration contract used for this upgrade because the repository did not contain its deployed schema. After connecting the Supabase CLI, regenerate authoritative types:

```bash
supabase gen types typescript \
  --project-id "$SUPABASE_PROJECT_ID" \
  --schema public \
  > src/types/database.generated.ts
```

Do not edit generated output. Review differences and update imports in a dedicated change before replacing the checked contract.

## Poll Model

Each poll has a stable UUID, futsal date, optional start time and venue, status, creator, timestamps, and optional soft-deletion metadata. Relationships use the UUID, never a formatted date or array position. Queries exclude deleted rows and sort by date/time. The UI separates today, upcoming, past, and inactive polls using the configured application timezone.

A submitted position vote currently represents confirmed attendance. There is no separate attendance table in the inherited schema. If tentative attendance or non-playing guests are needed later, introduce a dedicated participant model in a separate migration instead of overloading votes further.

## Team Distribution

The pure generator:

- includes only supplied confirmed participants
- removes duplicate player IDs
- keeps team sizes within one player when possible
- distributes goalkeeper preferences first
- lets flexible players fill remaining gaps
- uses unbiased randomization within preference groups
- never drops overflow players
- handles empty, one-player, and small sessions

Generated assignments are starting points. Organizers can move or swap players, and those changes are validated and authorized on the server.

## Commands

```bash
npm run dev           # development server
npm run build         # production Turbopack build
npm start             # run the production build
npm run lint          # ESLint
npm run lint:fix      # ESLint with safe fixes
npm run typecheck     # strict TypeScript check
npm test              # Vitest once
npm run test:watch    # Vitest watch mode
npm run format        # format files and sort Tailwind classes
npm run format:check  # verify formatting
```

The pre-commit hook runs linting and formatting only on staged files. GitHub Actions runs install, formatting, linting, type checking, tests, and a production build with placeholder public Supabase values; unit tests never connect to production Supabase.

## Build and Deployment

Run the full local gate before opening a pull request:

```bash
npm ci
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
```

Configure the public Supabase URL/key and application timezone in the deployment environment. Apply database migrations before deploying code. Production builds do not ignore TypeScript or ESLint failures and do not download remote fonts.

## Contribution Workflow

1. Create a focused branch such as `upgrade/next16-architecture` or `feature/session-attendance`.
2. Keep migrations and application contracts in the same review.
3. Add tests for changed business rules and bug fixes.
4. Run the full local gate.
5. Document migration, security, or deployment concerns in the pull request.

## Troubleshooting

- **Invalid public environment configuration:** verify the URL and publishable key names in `.env.local`, then restart the dev server.
- **Poll/date columns do not exist:** apply the Supabase migration before running the upgraded UI.
- **OAuth returns to an error query:** verify the Supabase site URL, Google provider credentials, and `/auth/callback` redirect allow list.
- **Organizer controls are missing or forbidden:** confirm the authenticated profile has role `ADMIN` and the migration's RLS policies are active.
- **A deleted poll remains visible:** verify normal queries include `deleted_at is null`; the provided repository already applies this filter.
- **npm cache permission error:** use a writable temporary cache for one command (`npm_config_cache="$TMPDIR/npm-cache" npm install`) or repair local npm-cache ownership outside this project.

## Security Notes

Authorization is enforced in Server Actions and Supabase RLS, not only by hidden buttons. Inputs are validated with Zod, technical database errors are logged server-side, and users receive stable application messages. Tokens, cookies, OAuth secrets, and service-role keys must never be logged.

At the time of this upgrade, `npm audit --omit=dev` reports three high transitive advisories in PostCSS and sharp bundled by Next.js 16.2.12. npm's forced recommendation downgrades Next.js to 9.3.3 and must not be used. Track the next patched stable Next.js 16.2 release rather than forcing unsupported transitive overrides.
