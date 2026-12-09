# BluePrint

A small-team project workspace: projects, tasks in board/list/table/timeline
views, attachments, comments, and a role-aware members area with email
invitations. Public sign-up requires email confirmation; invited teammates are
verified by their invitation link.

**Live demo:** <https://blueprint-beryl-theta.vercel.app>

> This is a resume/demo deployment, not a multi-tenant product. Public sign-ups
> join the same workspace. Keep the data illustrative and clean up accounts
> periodically.

## Stack

- **Client** — Next.js 16 (App Router), React 19, Redux Toolkit + RTK Query,
  MUI X data grid, Tailwind CSS 4, Better Auth client.
- **Server** — Express 5, Prisma 7 (PostgreSQL), Better Auth, Zod, Nodemailer
  SMTP or the Brevo HTTP API.
- **Database** — PostgreSQL 17 (Neon Free in production).
- **Tests** — Vitest + Supertest integration suites against a real PostgreSQL
  database.
- **Delivery** — Vercel Hobby (client), Render Free (API), Neon Free (database),
  Brevo Free (mail), GitHub Actions, and Docker Compose for local work and
  optional self-hosting.

## Architecture

```text
Browser
  │  same-origin requests only
  ▼
Vercel  (Next.js App Router, edge + serverless)
  │  /api/auth/*  and  /backend/*  rewritten to the API
  ▼
Render  (Express API, Free instance, Singapore)
  │
  ▼
Neon    (PostgreSQL, AWS ap-southeast-1 / Singapore)

Mail: Brevo HTTP API over port 443
```

The browser never talks to Express directly, so the session cookie stays
first-party on the Vercel domain. `client/next.config.ts` performs the rewrite
using `API_INTERNAL_URL`.

## Roles

| Workspace role | Can do                                                                     |
| -------------- | -------------------------------------------------------------------------- |
| `OWNER`        | Everything, including granting/removing ownership and managing any member. |
| `ADMIN`        | Manage members below owner, invite people, see every project.              |
| `MEMBER`       | Create projects, manage the projects they belong to, work on tasks.        |
| `VIEWER`       | Read-only access to projects they are added to.                            |

Project roles are separate: `MANAGER`, `CONTRIBUTOR`, `VIEWER`. A project always
keeps at least one manager, and the workspace always keeps at least one owner.

Invitations are delivered by email when a mail transport is configured. Without
one the server prints the invitation link to its log, and the settings screen
always offers a copyable link.

## Local development

Requirements: Node 24+, PostgreSQL 15+.

```bash
# 1. Create the databases
createdb blueprint
createdb blueprint_test

# 2. Configure the server
cd server
cp .env.example .env          # edit DATABASE_URL and BETTER_AUTH_SECRET
npm install
npx prisma migrate deploy
npm run seed -- --yes       # optional demo data; wipes the database

# 3. Configure the client
cd ../client
cp .env.example .env.local
npm install

# 4. Run both apps
cd ../server && npm run dev   # http://localhost:8000
cd ../client && npm run dev   # http://localhost:3000
```

The browser only talks to Next.js. Rewrites proxy `/api/auth/*` and `/backend/*`
to Express, which keeps the session cookie first-party.

### First owner

Registration creates a `MEMBER`. Promote the first real account through Prisma
Studio or SQL:

```sql
UPDATE "User" SET role = 'OWNER' WHERE email = 'you@example.com';
```

`npm run auth:bootstrap` and `npm run auth:fixture` are available for scripted
local setups.

### Email verification

Public sign-ups create the account but no session. Better Auth sends a
one-hour, single-use confirmation link; opening it verifies the address, signs
the browser in, and returns to `/verify-email?verified=1`. The same page can
resend a link and explains expired or invalid ones.

Invitation links already prove control of the invited address, so those accounts
are created verified and skip the extra round-trip. Without a mail transport
configured, the confirmation link is printed to the server log, which is enough
for local testing.

## Tests

The integration suite runs against a **throwaway** database. It derives
`<database>_test` from `DATABASE_URL` (or uses `TEST_DATABASE_URL`) and refuses
to run against a database named `blueprint` or `postgres`.

```bash
cd server
npm run test:db:setup   # prisma migrate deploy against the test database
npm test                # vitest run
npm run typecheck       # app + tests
```

Coverage includes auth guards, onboarding, workspace roles and ownership rules,
member deactivation/reactivation, invitation lifecycle (create, duplicate,
preview, wrong recipient, accept, resend, revoke, expiry), project scoping,
project member management, last-manager protection, and assignee restrictions.

The client checks are separate:

```bash
cd client
npx tsc --noEmit
npm run lint
npm run build
```

## Docker Compose (local)

```bash
cp .env.example .env     # set BETTER_AUTH_SECRET
docker compose up --build
```

- App: <http://localhost:3000>
- API: <http://localhost:8000>
- Mailpit inbox: <http://localhost:8025>

Compose starts PostgreSQL, runs `prisma migrate deploy` in a one-shot `migrate`
service, then starts the API and client. Seed data is not loaded automatically:

```bash
docker compose run --rm migrate npm run seed -- --yes
```

`prisma/seed.ts` refuses to run when `NODE_ENV=production`, and requires the
`--yes` flag because it deletes all users, sessions, projects, and tasks first.

`docker-compose.prod.yml` and `deploy/Caddyfile` remain in the repository for a
single-VM self-hosted setup (Caddy terminates TLS, Next.js proxies to Express,
PostgreSQL runs in a private container). That stack is **not** the current
deployment; the sections below describe what is live.

## Deployment — Vercel + Render + Neon + Brevo

Everything here fits free tiers and needs no card. Create the services in the
order below: Vercel first, because Render and the auth configuration need the
final client origin.

### 1. Vercel (client)

1. **New Project** → import the repository → set **Root Directory** to `client`.
2. Framework preset: **Next.js**. Node 24.
3. Environment variables:

   | Variable | Value |
   | --- | --- |
   | `API_INTERNAL_URL` | `<Render service URL>` |
   | `NEXT_PUBLIC_API_BASE_URL` | `/backend` |
   | `NEXT_PUBLIC_SITE_URL` | `https://<vercel-domain>` |

   `API_INTERNAL_URL` can be added later, but it is read at **build time** —
   changing it requires a redeploy.
4. Deploy and note the production domain.

### 2. Neon (database)

1. Create a project in **AWS ap-southeast-1 (Singapore)** — the same region as
   Render, see [Region alignment](#region-alignment).
2. Copy both connection strings from the project dashboard:
   - **Pooled** (`...-pooler...`) — used at runtime by the API.
   - **Direct** — used once for migrations.
3. Apply the schema with the direct URL, inline:

   ```bash
   cd server
   DATABASE_URL="<direct URL>" npx prisma migrate deploy
   ```

4. Do **not** seed Neon with local demo data. The hosted database starts empty;
   the first owner is created by signing up and then promoting the account:

   ```sql
   UPDATE "User" SET role = 'OWNER' WHERE email = 'you@example.com';
   ```

### 3. Render (API)

1. **New → Web Service**, same repository and branch.
2. **Root Directory** `server`, **Language** Docker, **Instance Type** Free,
   **Region** Singapore. Render builds `server/Dockerfile`.
3. Environment variables:

   | Variable | Value |
   | --- | --- |
   | `DATABASE_URL` | Neon **pooled** URL |
   | `BETTER_AUTH_SECRET` | long random string |
   | `BETTER_AUTH_URL` | `https://<vercel-domain>` |
   | `CLIENT_ORIGIN` | `https://<vercel-domain>` |
   | `NODE_ENV` | `production` |
   | `NODE_VERSION` | `24` |
   | `TRUST_PROXY` | `2` |
   | `MAIL_TRANSPORT` | `brevo` |
   | `BREVO_API_KEY` | `xkeysib-...` |
   | `MAIL_FROM` | `BluePrint <verified-sender@example.com>` |

   Render injects `PORT`; do not set it. Enter values **bare** — Render stores
   them literally and does not strip quotes the way `dotenv` does. Never put the
   direct Neon URL in Render; it is only for `prisma migrate deploy`.
4. Deploy and note the `https://<service>.onrender.com` URL. Put that value into
   Vercel's `API_INTERNAL_URL` and redeploy the client.

### 4. Verify

```bash
curl https://<service>.onrender.com/live      # {"status":"ok"}
curl https://<service>.onrender.com/health    # {"status":"ok","db":"up"}
curl https://<vercel-domain>/backend/health   # same, through the rewrite
```

Then check the real flows: sign in, create a project and task, upload an
attachment, and send an invitation.

### 5. Keepalive

Render Free sleeps after 15 minutes idle, which makes the next visit wait
30–60 seconds. Add a free [UptimeRobot](https://uptimerobot.com) HTTP monitor:

| Setting | Value |
| --- | --- |
| URL | `https://<service>.onrender.com/live` |
| Interval | 5 minutes (free-plan minimum) |
| Method | GET |
| Expected status | 200 |

`/live` deliberately avoids the database, so Render stays warm without waking
Neon. Neon Free always autosuspends after about five minutes; the first query
afterwards costs roughly one second, which is accepted. Pointing a second
monitor at `/health` would keep Neon awake, but that burns its monthly
compute-hours, so it is not recommended.

### 6. Updating

Push to the tracked branch; Vercel and Render build automatically. For a schema
change, apply the migration to Neon with the direct URL before the new API
starts serving traffic:

```bash
cd server
DATABASE_URL="<direct URL>" npx prisma migrate deploy
```

### Region alignment

Keep Render and Neon in the same region. An early deployment ran Render in US
West (Oregon) while Neon was in Singapore, adding a cross-Pacific round trip to
every request — including the two queries `requireAuth` makes per call. The
Vercel rewrite runs at the edge, so the request path is Vercel edge → Render →
Neon; only the Render/Neon leg is under our control.

## Previous deployment: AWS (retired)

BluePrint was first deployed on AWS: Next.js and Express on an EC2 instance
(PM2), PostgreSQL on RDS, and images in an S3 bucket (`bp-s3-images`,
`us-east-1`). That stack was retired when the AWS free trial ended and has been
replaced by Vercel + Render + Neon.

S3 is no longer used. Attachments are stored in Postgres via the
`Attachment`/`AttachmentFile` models, so no AWS credentials or buckets are
required. No AWS runbook is maintained.

## Troubleshooting

| Symptom | Cause and fix |
| --- | --- |
| First visit after a break takes 30–60 s | Render Free spun down. Add the `/live` keepalive above. |
| First dashboard action after ~5 minutes idle is ~1 s slower | Neon autosuspended. Expected; no action needed. |
| Warm requests feel slow across the board | Render and Neon are in different regions. Put both in Singapore. |
| Brevo `401 Key not found` | Key is missing the `xkeysib-` prefix, is quoted, or is an SMTP key (`xsmtpsib-`). |
| Brevo `400 valid sender email required` | `MAIL_FROM` is malformed. It must parse as `BluePrint <sender@example.com>` and the sender must be verified in Brevo. |
| Env value behaves as if it includes quotes | Render stores values literally. Re-enter without surrounding quotes. |
| API URL change has no effect | `API_INTERNAL_URL` is read at build time. Redeploy the Vercel project. |
| `npm ci` fails on Render/Vercel with a lockfile error | Regenerate lockfiles with the same npm major the platform uses (npm 11.x with Node 24). |
| `prisma migrate deploy` fails against Neon | Use the **direct** URL, not the pooled one. |

## CI

`.github/workflows/ci.yml` runs three jobs on pushes and pull requests:

1. **Server** — starts PostgreSQL, generates the Prisma client, typechecks the
   app and tests, builds, migrates the test database, and runs Vitest.
2. **Client** — installs, lints, typechecks, and produces a production build.
3. **Production Compose smoke test** — builds the real production images,
   starts PostgreSQL, migrations, the API, and the standalone Next.js server,
   then checks the landing page and `/backend/health` through the Next.js
   rewrite. Caddy is omitted because it needs a real domain and certificates.

## Project layout

```text
client/                  Next.js app, components, RTK Query API, permissions helpers
  next.config.ts         /api/auth/* and /backend/* rewrites
server/                  Express app, controllers, Prisma schema/migrations, tests
  Dockerfile             image Render builds
deploy/Caddyfile         TLS reverse proxy for the optional single-VM stack
docker-compose.yml       local stack: db, mailpit, migrate, api, client
docker-compose.prod.yml  optional self-hosted stack behind Caddy
.github/workflows/ci.yml CI jobs
```
