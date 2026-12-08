# BluePrint

BluePrint is a small-team project workspace: projects, tasks in board/list/table/
timeline views, attachments, comments, and a role-aware members area with email
invitations. Public sign-up requires email confirmation; invited teammates are
verified by their invitation link.

## Stack

- **Client** — Next.js 16 (App Router), React 19, Redux Toolkit + RTK Query,
  MUI X data grid, Tailwind CSS 4, Better Auth client.
- **Server** — Express 5, Prisma 7 (PostgreSQL), Better Auth, Zod, Nodemailer.
- **Tests** — Vitest + Supertest integration suites against a real PostgreSQL
  database.
- **Delivery** — GitHub Actions, Docker Compose (app, PostgreSQL, Mailpit), and a
  production Compose stack behind Caddy.

## Roles

| Workspace role | Can do                                                                     |
| -------------- | -------------------------------------------------------------------------- |
| `OWNER`        | Everything, including granting/removing ownership and managing any member. |
| `ADMIN`        | Manage members below owner, invite people, see every project.              |
| `MEMBER`       | Create projects, manage the projects they belong to, work on tasks.        |
| `VIEWER`       | Read-only access to projects they are added to.                            |

Project roles are separate: `MANAGER`, `CONTRIBUTOR`, `VIEWER`. A project always
keeps at least one manager, and the workspace always keeps at least one owner.

Invitations are delivered by email when SMTP is configured. Without SMTP the
server prints the invitation link to its log, and the settings screen always
offers a copyable link.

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
are created verified and skip the extra round-trip. Without SMTP configured, the
confirmation link is printed to the server log, which is enough for local
testing.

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

## Docker Compose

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

## Free production deployment

The reference deployment is one Oracle Cloud Always Free ARM VM running
`docker-compose.prod.yml`: Caddy terminates TLS, Next.js proxies to Express, and
PostgreSQL runs in a private container on a named volume. Nothing in this stack
requires a paid service.

> This is a resume/demo deployment, not a multi-tenant product. Public sign-ups
> join the same workspace. Keep the data illustrative and clean up accounts
> periodically.

### 1. Provision the host

1. Create an Oracle Cloud account (a card is required for identity verification,
   but Always Free resources are not charged).
2. Create an **Ampere A1.Flex** instance with **Ubuntu 24.04** and a public IPv4
   address. 2 OCPU / 12 GB stays inside the Always Free allowance.
3. Add ingress rules for TCP `80`, TCP `443`, and UDP `443`.
4. If ARM capacity is unavailable, retry another availability domain or use the
   GCP Always Free `e2-micro` fallback (add 2 GB of swap before building images).

### 2. Point a free subdomain at it

Create a subdomain at [DuckDNS](https://www.duckdns.org) and set its IP to the
VM's public address. DuckDNS resolves to `https://<name>.duckdns.org`; Caddy
obtains and renews the certificate automatically.

### 3. Create the mail sender

Brevo's free plan includes 300 transactional emails per day and SMTP relay on
port 587:

1. Create a Brevo account and verify the sender address you will use.
2. Copy the SMTP login and SMTP key from **SMTP & API → SMTP**.
3. Set `MAIL_FROM` to that verified sender.

### 4. Install Docker

```bash
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker "$USER"
newgrp docker
```

### 5. Configure the stack

```bash
git clone https://github.com/shaun-j-barreto/blueprint.git
cd blueprint
cp .env.example .env
chmod 600 .env
```

Fill in `.env`:

```dotenv
POSTGRES_PASSWORD=<long random string>
BETTER_AUTH_SECRET=<long random string>
PUBLIC_APP_URL=https://blueprint-yourname.duckdns.org
APP_DOMAIN=blueprint-yourname.duckdns.org
SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_USER=<Brevo SMTP login>
SMTP_PASSWORD=<Brevo SMTP key>
SMTP_SECURE=false
MAIL_FROM="BluePrint <verified-sender@example.com>"
```

`APP_DOMAIN` is a bare hostname (no scheme); `PUBLIC_APP_URL` is the full HTTPS
origin. Generate secrets with `openssl rand -base64 32` or
`npx @better-auth/cli secret`.

Only Caddy publishes ports. PostgreSQL and Express stay on the private Compose
network, and the API trusts two proxy hops (`TRUST_PROXY=2`) so rate limiting
sees the real client IP.

### 6. Launch

```bash
docker compose -f docker-compose.prod.yml up -d --build
```

The one-shot `migrate` service applies Prisma migrations before the API starts.
Caddy redirects HTTP to HTTPS and provisions the certificate on first request.
Confirm the stack:

```bash
curl https://blueprint-yourname.duckdns.org/backend/health
```

### 7. Create the owner

```bash
docker compose -f docker-compose.prod.yml run --rm migrate npm run auth:bootstrap
```

The command prompts for email, username, and password, then prints the sign-in
URL. Finish the first-run onboarding at `/onboarding`. Everyone who signs up
publicly afterwards joins as a `MEMBER`.

### 8. Backups

Run a nightly logical backup from the database container:

```bash
mkdir -p ~/backups
```

```cron
0 3 * * * cd /home/ubuntu/blueprint && docker compose -f docker-compose.prod.yml exec -T db pg_dump -U blueprint -d blueprint | gzip > /home/ubuntu/backups/blueprint-$(date +\%F).sql.gz
```

Prune old files with a second cron entry, and optionally copy them to the OCI
Object Storage free tier. Restore with:

```bash
gunzip -c ~/backups/blueprint-2026-11-19.sql.gz | \
  docker compose -f docker-compose.prod.yml exec -T db psql -U blueprint -d blueprint
```

### 9. Monitoring and idle reclamation

Point a free monitor (UptimeRobot or Better Stack) at
`https://blueprint-yourname.duckdns.org/backend/health` every five minutes.
That both alerts on downtime and keeps the Oracle free instance from being
reclaimed for idleness. Error tracking (for example Sentry's free tier) is not
wired in yet.

### 10. Updating

```bash
cd ~/blueprint
git pull
docker compose -f docker-compose.prod.yml up -d --build
```

Back up first. Migrations run automatically before the new API container starts.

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

```
client/          Next.js app, components, RTK Query API, permissions helpers
server/          Express app, controllers, Prisma schema/migrations, tests
docker-compose.yml
```
