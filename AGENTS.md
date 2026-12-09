# AGENTS.md

Operating guide for any agent working in this repository. Read this before
touching code. If something here conflicts with a direct instruction from the
user, ask before proceeding.

## Hard rules

1. **Never commit without explicit approval.** Do not run `git add`, `git
   commit`, `git merge`, `git rebase`, `git tag`, or any history-changing
   command until the user has reviewed and approved the exact changes.
2. **Never push or deploy.** No `git push`, no Vercel/Render deploys, no remote
   migrations. The user performs those steps.
3. **Never create accounts, API keys, or enter payment details.** The project
   must stay $0 and card-free.
4. **Do not copy local/mock data into Neon.** The hosted database is a fresh
   schema; local demo data stays local.
5. **No functional changes to auth, projects, tasks, invitations, or email**
   unless the task explicitly asks for behaviour changes. UI work stays UI work.
6. **Never print or commit secrets.** `.env` files are local-only; use
   `.env.example` for documentation.
7. **Do not delete unfamiliar work.** Treat uncommitted files and branches as
   the user's work until proven otherwise.
8. **Never create, switch or remove branches or worktrees without explicit
   approval.** Work on the branch the user provides. Do not create a feature
   branch, switch branches, or move a session to a worktree on your own. Report
   the current branch and commit state before starting and when you finish.

## What BluePrint is

A small-team project workspace: projects, tasks in board/list/table/timeline
views, attachments, comments, a searchable directory, and a role-aware members
area with email invitations. Public sign-up requires email verification; invited
teammates are verified by their invitation link.

The app is a resume/demo deployment, not a multi-tenant SaaS. Public sign-ups
join the same workspace. Keep data illustrative.

## Stack

| Layer | Technology |
| --- | --- |
| Client | Next.js 16 App Router, React 19, Redux Toolkit + RTK Query |
| UI | Tailwind CSS 4, shadcn/ui, MUI X DataGrid, SVAR Gantt, Recharts, Motion |
| Server | Express 5, Prisma 7, PostgreSQL, Better Auth, Zod |
| Mail | Nodemailer (SMTP) or Brevo HTTP API |
| Tests | Vitest + Supertest against real PostgreSQL |
| Hosting | Vercel Hobby (client), Render Free (API), Neon Free (DB), Brevo Free (mail) |

## Repository map

```text
client/                 Next.js app
  src/app/(marketing)/  landing page
  src/app/(auth)/       login, signup, verify, invite, onboarding
  src/app/(dashboard)/  authenticated shell and pages
  src/components/       feature components
  src/state/api.ts      RTK Query API slice
  src/lib/              auth client, permissions, utils
  AGENTS.md             Next.js-generated rules — read before Next.js changes
server/                 Express API
  src/routes/           route definitions
  src/controllers/      request handlers
  src/middleware/       auth + validation
  src/lib/              mailer, access rules, email templates
  prisma/               schema, migrations, seed
docker-compose.yml      local stack (db, mailpit, api, client)
docker-compose.prod.yml single-VM production stack behind Caddy
```

## Local development

Requirements: Node 24+, PostgreSQL 15+.

```bash
createdb blueprint
createdb blueprint_test

cd server
cp .env.example .env
npm install
npx prisma migrate deploy
npm run seed -- --yes     # optional, wipes the database
npm run dev               # http://localhost:8000

cd ../client
cp .env.example .env.local
npm install
npm run dev               # http://localhost:3000
```

Other useful entry points:

- Mailpit inbox: <http://localhost:8025> (Docker Compose only)
- `npm run auth:bootstrap` — create/promote the first owner
- `npm run auth:fixture` — scripted local auth fixture
- `npm run test:db:setup` — migrate the throwaway test database

The browser only talks to Next.js. `client/next.config.ts` rewrites
`/api/auth/*` and `/backend/*` to Express so the session cookie stays
first-party.

## Environment

### `server/.env`

| Variable | Purpose |
| --- | --- |
| `PORT` | API port, default `8000` |
| `TRUST_PROXY` | Reverse-proxy hops; `1` locally, `2` behind Caddy |
| `DATABASE_URL` | Runtime DB. Neon **pooled** URL in production |
| `TEST_DATABASE_URL` | Throwaway test DB, e.g. `.../blueprint_test` |
| `BETTER_AUTH_SECRET` | Auth signing secret |
| `BETTER_AUTH_URL` | Public client origin, not the API port |
| `CLIENT_ORIGIN` | Only origin allowed to send credentialed requests |
| `MAIL_TRANSPORT` | `brevo`, `smtp`, or `console` |
| `MAIL_FROM` | Verified sender, e.g. `BluePrint <...>` |
| `BREVO_API_KEY` | Brevo v3 API key, starts with `xkeysib-` |
| `SMTP_HOST/PORT/USER/PASSWORD/SECURE` | SMTP transport |
| `GOOGLE_CLIENT_ID/SECRET` | Optional Google OAuth |

Rules:

- Neon runtime URL must be the **pooled** (`...-pooler...`) URL.
- Migrations use the **direct** Neon URL inline:
  `DATABASE_URL="<direct>" npx prisma migrate deploy`
- `DATABASE_DIRECT_URL` is a human note only; no code reads it.
- Tests must never point at Neon. Keep `TEST_DATABASE_URL` local and named
  `*_test`; the vitest guard refuses `blueprint`/`postgres`.

### `client/.env.local`

| Variable | Purpose |
| --- | --- |
| `API_INTERNAL_URL` | Express origin used by Next rewrites |
| `NEXT_PUBLIC_API_BASE_URL` | Browser API base, normally `/backend` |
| `NEXT_PUBLIC_SITE_URL` | Canonical site origin |

## Database

- Prisma schema: `server/prisma/schema.prisma`.
- Prisma client is generated into `server/src/generated/prisma`.
- Migrations live in `server/prisma/migrations`; apply with
  `npx prisma migrate deploy`.
- TLS is disabled for `localhost`, `127.0.0.1`, `::1`, and `db`; enabled for
  every remote host. RDS certificates use `rejectUnauthorized: false`.
- The integration suite derives `<database>_test` from `DATABASE_URL` or uses
  `TEST_DATABASE_URL`.

## Email

`server/src/lib/mailer.ts` resolves one transport at startup:

1. `MAIL_TRANSPORT` if it names a supported mode.
2. Otherwise Brevo when `BREVO_API_KEY` is present.
3. Otherwise SMTP when `SMTP_HOST` is present.
4. Otherwise `console`, which logs the message and its links.

Brevo uses `POST https://api.brevo.com/v3/smtp/email` over HTTPS. Do not switch
production to SMTP: Render Free blocks outbound ports 25, 465 and 587. Brevo API
keys start with `xkeysib-`; `xsmtpsib-` is an SMTP password and returns 401.
Tests must force `console` so real credentials cannot send mail.

## Auth and roles

Better Auth owns sessions, credentials, verification tokens and password reset.
`requireAuth` reloads the user from the database on every request, so role
changes and deactivation apply immediately.

Workspace roles:

| Role | Capabilities |
| --- | --- |
| `OWNER` | Everything, including ownership and any member |
| `ADMIN` | Manage members below owner, invite, see every project |
| `MEMBER` | Create projects, manage joined projects, work on tasks |
| `VIEWER` | Read-only on projects they are added to |

Project roles are separate: `MANAGER`, `CONTRIBUTOR`, `VIEWER`. A project always
keeps at least one manager; the workspace always keeps at least one owner.

Public signup creates an unverified `MEMBER` with no session until the emailed
link is opened. Invitation signups are created verified because the invite link
already proves control of the address.

## API surface (high level)

- `/api/auth/*` — Better Auth handler
- `/auth/me` — current identity
- `/workspace/*` — members, roles, deactivation
- `/projects/*` — projects, members, access
- `/tasks/*` — tasks, comments, assignments
- `/invitations/*` — create, preview, accept, resend, revoke
- `/teams/*`, `/users/*`, `/search/*`, `/attachments/*`
- `/health` — readiness incl. DB; `/live` — keepalive without DB access

## Testing and checks

```bash
# Server
cd server
npm run test:db:setup
npm test                  # 46 integration tests
npm run typecheck
npm run build

# Client
cd client
npx tsc --noEmit
npm run lint
npm run build
```

Definition of done for UI work: typecheck, lint and production build pass;
light and dark dashboard, marketing, auth and onboarding all checked at mobile
and desktop widths; focus states and reduced motion verified; no unintended
functional changes.

## Design system — "Midnight BluePrint"

The agreed direction supersedes the earlier light/warm "brutalist luxury"
landing page. Implementation status: **implemented** on the current working
branch (uncommitted until the user approves). The shadcn foundation lives in
`client/src/components/ui`, `client/components.json` and the `.surface-dark`
scope in `client/src/app/globals.css`.

### Pre-auth surfaces are dark-only

Landing, login, signup, verify-email, invite-accept and onboarding share one
dark theme, independent of the dashboard theme toggle.

| Token | Value |
| --- | --- |
| Page | `#08080A` |
| Panel | `#0E0E11` |
| Raised | `#15151A` |
| Border | `rgba(255,255,255,0.08)` |
| Text | `#FAFAFA` → `#A1A1AA` muted → `#71717A` subtle |
| Accent | indigo `#6366F1`, hover `#818CF8` |
| Error | muted red only |

- Use shadcn/ui components for marketing and auth surfaces.
- Keep Geist Sans + Geist Mono. No serif display face.
- Brand label is always **BluePrint**.
- No decorative amber/sky/emerald/rose. Indigo is the only accent; red is
  reserved for errors and destructive actions.
- Depth comes from layered surfaces, hairline borders and restrained soft
  shadows — not hard offset shadows, glow, or rainbow gradients.

### Dashboard

- Keeps the existing light/dark toggle.
- Keep buttons, inputs, panels, cards, modals, DataGrid, Gantt, Recharts and
  scrollbars square.
- Rounded corners are allowed **only** on tags/chips, avatars, icon tiles,
  status dots and numeric count badges, each with a subtle border.
- Status, priority and project-phase colours collapse to zinc + indigo. Red is
  only for destructive actions and validation errors.
- Remove hard offset shadows; use hairline borders and restrained soft depth.

### Radius and colour implementation notes

- The previous global `* { border-radius: 0 !important; }` reset and zeroed
  `--radius-*` tokens must be removed.
- Restore a normal radius scale for shadcn and pre-auth components.
- Because the reset is gone, explicitly keep third-party structural widgets
  square (DataGrid, Gantt, charts, native dialogs, scrollbars).
- Keep dashboard `brand-*` tokens separate from shadcn semantic tokens. Scope
  the dark marketing palette (e.g. `.surface-dark`) so the dashboard's `.dark`
  toggle cannot invert pre-auth screens.

### Motion

- Keep scroll reveals and fast, crisp transitions.
- Respect `prefers-reduced-motion`.
- Hero kanban auto-plays card movement with live cursors when idle; manual
  drag, add and filter remain available.

## Deployment (all free tier, no card)

- **Client:** Vercel Hobby, project root `client`.
- **API:** Render Free web service, root `server`, **Singapore** region.
  - Node 24; Render builds `server/Dockerfile` (`npm ci` inside the image).
  - Readiness: `/health` checks the DB. Keepalive: `/live` avoids the DB.
- **DB:** Neon Free in **AWS ap-southeast-1 (Singapore)**, the same region as
  the API. Apply migrations once with the direct URL.
- **Mail:** Brevo HTTP API (verified sender).
- **Keepalive:** UptimeRobot HTTP monitor on `/live` every 5 minutes (the
  free-plan minimum). `/live` does not touch the DB, so Render stays warm while
  Neon is allowed to autosuspend; Neon's first query after 5 minutes idle costs
  about one second and is accepted. Do not point the keepalive at `/health`
  unless keeping Neon awake is worth the compute hours.

### Region alignment

Keep Render and Neon in the same region. The first deployment ran Render in US
West (Oregon) while Neon was in Singapore, adding a cross-Pacific round trip to
every request — including the two queries `requireAuth` makes per request. The
Vercel rewrite runs at the edge, so the path is Vercel edge → Render → Neon;
only the Render/Neon leg is under our control.

### Render env values

Render stores values literally and does not strip quotes the way `dotenv` does.
Enter every value bare, with no surrounding quotes. In particular:

- `BREVO_API_KEY` must start with `xkeysib-` (the v3 key, not the `xsmtpsib-`
  SMTP key).
- `MAIL_FROM` must parse as `BluePrint <verified-sender>`; a missing `>` makes
  the whole string the sender address, and Brevo answers
  `400 valid sender email required`.

Vercel environment:

```text
API_INTERNAL_URL=https://<render-service>.onrender.com
NEXT_PUBLIC_API_BASE_URL=/backend
NEXT_PUBLIC_SITE_URL=https://<vercel-domain>
```

Render environment:

```text
DATABASE_URL=<Neon pooled URL>
BETTER_AUTH_SECRET=<secret>
BETTER_AUTH_URL=https://<vercel-domain>
CLIENT_ORIGIN=https://<vercel-domain>
NODE_ENV=production
NODE_VERSION=24
TRUST_PROXY=2
MAIL_TRANSPORT=brevo
BREVO_API_KEY=<xkeysib-...>
MAIL_FROM=BluePrint <verified-sender@example.com>
```

Render injects `PORT`, so do not set it manually. Never put the direct Neon URL
in Render; it is only for `prisma migrate deploy`.

## Git workflow

- Report the current branch and `git status` before starting.
- Work on the branch the user provides. Do not create, switch or delete
  branches, worktrees, or tags without explicit approval.
- Do not commit, merge, rebase, push or tag without explicit approval.
- When asking for approval, show the diff summary and the proposed commit
  message.
- Leave the working tree clean only after the user approves a commit.

## Known follow-ups

- Build the Midnight BluePrint redesign (dark pre-auth, shadcn, dashboard radius
  exceptions).
- Replace remaining semantic dashboard colours with zinc/indigo.
- Revisit OG image and metadata for the dark palette.
- Keep `client/AGENTS.md` Next.js guidance in force for client changes.
