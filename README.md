# CertMastery

A free, responsive exam-preparation app for CompTIA Security+ (SY0-701), CompTIA Server+ (SK0-005), Cisco CCNA (200-301), Cisco CCNP Enterprise core exam ENCOR (350-401 v1.2), and Splunk Cloud Certified Admin (SPLK-1005). Built with Next.js App Router, TypeScript, Tailwind, Prisma, NextAuth, Zod, React Hook Form, Zustand, and Lucide.

## Run locally

Requirements: Node.js 20+ and npm.

```powershell
npm install
Copy-Item .env.example .env
```

Create a free PostgreSQL database at [Neon](https://neon.tech) and set `DATABASE_URL` (pooled connection string) and `DIRECT_URL` (direct connection string, without `-pooler` in the host) in `.env`. Use a separate Neon database or branch from production.

Set a unique `NEXTAUTH_SECRET` in `.env`. One way to generate it is:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Apply the migrations and load the sample question bank, then start Next.js:

```powershell
npm run db:setup
npm run dev
```

Visit `http://localhost:3000`. The idempotent seed contains five certifications, objective-aligned domains, and 1,000 original sample questions (200 per certification, distributed across domains by each exam's published objective weighting). The questions live in `prisma/seed.ts` and `prisma/questions/`; wrap exhibits such as show output or code in ``` fences inside a prompt and the quiz renders them in monospace. Timed exams use a certification's `timedExamQuestions` and `timedExamMinutes` when set (Splunk Cloud Admin: 60 questions in 72 minutes; CCNP Enterprise: an estimated 100 questions in 120 minutes) and otherwise allow 90 seconds per question. Add your own question content before treating the question bank as a complete exam simulator.

## Authentication

Email and password registration/sign-in work locally. Google sign-in is optional: create OAuth credentials, add `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` to `.env`, set `NEXT_PUBLIC_GOOGLE_AUTH_ENABLED="true"`, and add `http://localhost:3000/api/auth/callback/google` as an authorized redirect URI in Google Cloud Console.

## Fortinet NSE Academy

`/fortinet` holds the NSE 1 to 8 programme: 17 pathways, practice topics, an exam simulator, simulated FortiOS labs and a readiness dashboard. Add new practice questions to the end of a module's list, because a question's seed key comes from its position.

- **Content** lives in the `Nse*` tables. `prisma/nse/` holds the first batch of original content; `npm run db:seed-nse` inserts whatever is missing and never edits existing rows or other certifications.
- **Exams** (`/api/nse/exams`) are marked on the server. Correct answers aren't sent until a mock or readiness exam is submitted, or until a practice question is answered. Mock deadlines are enforced by the server.
- **Marking** gives credit only for fully correct answers, which matches Fortinet's stated exam marking.
- **Labs** run a learning simulator (`src/lib/nse/lab-engine.ts`), not FortiOS. Completion is confirmed by replaying the typed commands on the server.
- **Official figures:** only put exam durations, question counts and weightings in a pathway after checking Fortinet's own pages. Mock settings are always labelled as CertMastery's.
- **Review:** a module's `lastReviewedAt` stays empty until it's set in the database after a qualified person reviews the module. Students see the review status.
- **Tests:** `npm test` runs the unit tests. `npm run test:e2e` needs the local docker-compose database, migrated and seeded with both `npm run db:seed` and `npm run db:seed-nse`.

## GRC: Governance, Risk & Compliance

`/grc` holds the GRC programme: one pathway (`grc-professional`) of six domains with 50 original questions each, 300 in all. It runs on the same pathway engine as Fortinet and Azure, so marking, exams and progress work the same way.

- **Content** lives in `prisma/grc/`. Each domain's questions are in `prisma/grc/questions/d1-governance.ts` to `d6-continuity.ts`, and `prisma/grc/pathway.ts` defines the domains and their topics. Each question has a permanent public ID (`GRC-001` to `GRC-300`), which is also its seed key, so never renumber or reuse one. Add new questions with the next unused ID.
- **Each question** has four options and one correct answer, a reason for every option, an explanation, a difficulty, a style (scenario, conceptual, practical or analytical), the framework it applies, a clause or general reference, and a learning objective. `prisma/grc/helpers.ts` places the correct answer in rotating positions, and options are shuffled again for every attempt.
- **References:** cite a clause, control, article or section only after checking it against the current text: ISO/IEC 27001:2022, ISO 22301:2019, ISO 31000:2018, ISO 19011:2018, COBIT 2019, NIST CSF 2.0, the GDPR, PCI DSS v4.0.1 and the Kenya Data Protection Act, 2019. Where you can't check one, give a general reference instead. Keep Kenyan law, the GDPR (which applies to Kenyan organisations only in the cases it sets out) and voluntary standards distinct.
- **Independence:** the programme isn't affiliated with or endorsed by ISO, ISACA, NIST, the IIA or any certification body, and its questions aren't from CISA, CRISC, CISM or any other real exam. Keep that wording on `/grc` and in the pathway's `officialSpec`.
- **Study tools** are switched on by `studyTools` in `src/lib/nse/programmes.ts`: the practice builder (domain, difficulty, and all, new, incorrect or bookmarked questions), a 50-question practice exam (60 minutes) and the full 100-question exam (120 minutes), review filters, and bookmarks (`NseBookmark`) that last beyond an attempt.
- **Progress:** `/grc/dashboard` shows questions attempted, correct and incorrect, accuracy by domain and difficulty, weak topics and every previous attempt. `/grc/study-plan` maps months 1 to 6 to the six domains (`src/lib/grc/study-plan.ts`), and a completed month is stored as `NseModuleProgress`.
- **Tests:** `tests/unit/grc.test.ts` checks the count, IDs, balance of difficulty and style, completeness, duplicates, answer-length and position bias, and reference formats. The GRC end-to-end test is in `tests/e2e/nse.test.ts`.
- **Review:** questions are stored as `AI_DRAFT` until a qualified person reviews them.

## Database

Development and production both use Neon PostgreSQL through `prisma/schema.prisma` and the Neon driver adapter. The schema contains users, NextAuth accounts/sessions, certifications, domains, questions/options, quiz sessions, ordered quiz questions, attempts, and saved lab completions.

Schema changes go through Prisma migrations in `prisma/migrations`: edit the schema, run `npx prisma migrate dev --name <change>` against a development database, commit the generated migration, and apply it elsewhere with `npm run db:migrate`.

## Hands-on labs

`/labs` offers 11 CCNA 200-301 v1.1 labs, from a single VLAN to multi-device scenarios covering trunking, EtherChannel, Rapid PVST+, IPv6, OSPF (build and troubleshoot), HSRP, DHCP/NAT/NTP, ACLs with SSH, and Layer 2 security. They run in a browser-based Cisco IOS simulator in `src/lib/labs/engine`; it never runs shell commands or connects to real devices.

- `engine/` models devices, cabling and the CLI (IOS abbreviations, `?` help, `do`, `| include/section`). It computes DTP, EtherChannel, spanning tree, OSPF adjacencies and SPF, routing tables, HSRP elections, DHCP, NAT, ACLs, port security, DHCP snooping and DAI from the topology. Packets are forwarded hop by hop, so `ping`, `tracert`, `curl` and `ssh` reflect the real configuration.
- `ccna/` defines each lab: devices, cabling, diagram layout, a bootstrap configuration (some deliberately broken), and tasks. Tasks check network behaviour, such as reachability or adjacency, rather than exact command text, so any valid configuration passes. Verification tasks also require the learner to run a specific command while the network is in the right state.

Learners need an account to open a lab. Sessions are kept in browser storage, and completions are saved per account. The server replays the submitted command history through the same simulator and only records a completion when every task passes.

## Deploy to Cloudflare Workers

This is a full-stack Next.js app, so deploy it to **Cloudflare Workers** with the OpenNext adapter. A static Pages export would omit the server-rendered pages, authentication, and database-backed API routes.

1. Create a Cloudflare Worker connected to this repository and use `npm ci` for install and `npm run cf:build` for the build. Alternatively, deploy from a trusted terminal with `npm run cf:deploy`; use `npm run cf:preview` to test in the local Workers runtime.
2. Provision a Neon PostgreSQL database. Before the first deploy, set `DATABASE_URL` and `DIRECT_URL` in a trusted terminal, then run `npm run db:migrate` to create the tables and optionally `npm run db:seed` to load the sample content.
3. Add these Worker secrets in Cloudflare (**Settings → Variables and Secrets**) or with `npx wrangler secret put <NAME>`:
   - `DATABASE_URL`: Neon pooled connection string used by the Worker.
   - `NEXTAUTH_URL`: your deployed URL, such as `https://cert-mastery.<your-subdomain>.workers.dev`.
   - `NEXTAUTH_SECRET`: a unique, long random secret for this deployment.
   - Optional Google OAuth: `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.
   - Contact form: `RESEND_API_KEY` and `CONTACT_FROM_EMAIL` (see below).
4. For Google sign-in, set `NEXT_PUBLIC_GOOGLE_AUTH_ENABLED="true"` as a Worker variable and add `https://<your-domain>/api/auth/callback/google` to the OAuth client's authorized redirect URIs.

Use a separate Neon database for preview deployments. Do not commit database credentials or `.dev.vars`.

The Worker entry point is `cloudflare-worker.ts`, which wraps the OpenNext handler to record analytics and runs the daily maintenance cron (03:15 UTC, configured in `wrangler.jsonc`).

## Local database

`docker-compose.yml` runs Postgres plus Neon's local proxy, so the app's Neon driver works against it unchanged:

```powershell
docker compose up -d
```

Point development at it with a `.env.local` (used by `next dev` and `cf:build`) and a `.dev.vars` (used by `wrangler dev`), both gitignored:

```text
DATABASE_URL="postgres://postgres:postgres@db.localtest.me:5432/main"
DIRECT_URL="postgres://postgres:postgres@localhost:54329/main"
NEXTAUTH_URL="http://localhost:8787"
NEXTAUTH_SECRET="<any local secret>"
```

Prisma CLI commands read only `.env`, so pass the local URLs in the shell, then apply migrations and load data:

```powershell
$env:DATABASE_URL = "postgres://postgres:postgres@db.localtest.me:5432/main"
$env:DIRECT_URL = "postgres://postgres:postgres@localhost:54329/main"
npm run db:setup
npm run db:seed-dev
```

`db:seed-dev` adds fake users, quiz activity, and analytics events, plus `admin@example.test` / `admin-pass-123` (admin) and `student@example.test` / `student-pass-123`. It refuses to run unless `DATABASE_URL` is the local database. Delete `.env.local` before building for production, because OpenNext embeds `.env*` values in the bundle.

To test the Worker and its cron locally: `npm run cf:build`, then `npx wrangler dev --test-scheduled` and open `http://localhost:8787/__scheduled?cron=15+3+*+*+*`.

## Contact form

`/contact` lists the phone number, email address and location from `src/lib/site.ts`, and its form posts to `/api/contact`. The route validates the input, drops submissions that fill a hidden honeypot field, and emails the message as plain text to every address in `CONTACT_FORM_RECIPIENTS` through the [Resend](https://resend.com) HTTP API, with the sender's address as the reply-to.

Set `RESEND_API_KEY` and `CONTACT_FROM_EMAIL` as Worker secrets. Without a verified domain, Resend only sends from `onboarding@resend.dev` to the email address that owns the Resend account, so sign up with the `CONTACT_EMAIL` address and use `CertMastery <onboarding@resend.dev>`. After verifying a domain in Resend, switch to an address on that domain. Until both are set, the form returns an error that asks visitors to email `CONTACT_EMAIL` directly.

## Analytics and admin dashboard

The Worker records one `Event` row per page view (including client-side navigations), a `session_start` per browser session, and server errors (status 500+). Route handlers add `signup`, `login`, `exam_started` (with certification, mode, domain, difficulty, and search text), and `exam_finished`. Answers and quiz results come from the existing `Attempt` and `QuizSession` tables rather than being duplicated. Static assets, prefetches, and `/admin` are not logged, and known bots are flagged with `isBot` and excluded from statistics unless "Show bots" is on.

Events store no IP addresses, emails, tokens, query strings, or user-agent strings. Visitors are counted with a random ID in the first-party `cm_aid` cookie. A daily cron rolls events up into `DailyStat` and deletes raw events older than 90 days. Overview charts for ranges over 7 days read `DailyStat` for days already rolled up, so long-range charts keep working after raw events are deleted.

`/admin` (Overview, Content & usage, Users, Logs) is visible only to users with the `ADMIN` role; everyone else gets a 404, and every `/api/admin/*` call checks the role on the server. To make an account an admin, run this against the target database:

```powershell
'UPDATE "User" SET role = ''ADMIN'' WHERE email = ''you@example.com'';' | npx prisma db execute --stdin --schema prisma/schema.prisma
```

The role is read from the database on every request, so the change applies on the next page load. For a second layer of protection, put Cloudflare Access in front of `/admin*` and `/api/admin*`.

## Future access tiers

`User.accessTier`, `User.role`, and the Stripe customer/subscription identifiers establish the access-control boundary for future free and paid plans. Keep entitlement checks in server-side quiz/content APIs when adding limits; payment processing is not implemented.

## Scripts

- `npm run dev` starts the development server.
- `npm run build` creates the production build.
- `npm run cf:build` creates the Cloudflare Workers build.
- `npm run cf:preview` builds and previews the app in the Workers runtime.
- `npm run cf:deploy` builds and deploys the Worker.
- `npm run db:generate` generates Prisma Client.
- `npm run db:migrate` applies pending migrations to the configured database.
- `npm run db:push` syncs the schema to a throwaway database without creating a migration.
- `npm run db:seed` loads or refreshes the sample content.
- `npm run db:setup` applies migrations and seeds the database.
- `npm run db:seed-dev` loads fake users, activity, and analytics into the local database only.

Question content is original practice material and is not affiliated with or endorsed by CompTIA, Cisco, or Splunk.
