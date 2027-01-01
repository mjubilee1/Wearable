# ShipCrew

Stateful release-QA fixture demo for a proposed managed software service. A buyer approves a deterministic scope, an operator approves dispatch, a qualified fixture worker accepts an offer, saves a QA report, passes simulated checks and human review, and the buyer accepts or requests revision.

This app lives in `apps/shipcrew` and is the site Vercel should serve.

Everything is fictional or simulated. Do not enter credentials, personal/customer data, private source, production URLs, or payment information.

## Run locally

From the repo root:

```bash
pnpm install
pnpm --filter shipcrew db:push
pnpm --filter shipcrew db:seed
pnpm --filter shipcrew dev
```

Open [http://localhost:3001](http://localhost:3001).

The role switcher is available automatically outside production. `SHIPCREW_DEMO_MODE=true` explicitly enables it; leave the flag `false` in external/production environments. This flag is only a demo-navigation guard, not authentication.

To reset all ShipCrew fixture records:

```bash
pnpm --filter shipcrew db:reset
```

## Demo roles and current workflow

Use the Client / Developer / Admin switcher in the header.

- **Client (`client_harbor`):** submit authorized-fixture QA work, edit/approve the generated scope, inspect the DB-backed report, accept delivery, or request revision.
- **Developer (`dev_amina`):** go online, accept/decline an expiring offer, complete the checklist and structured report, use the deterministic fixture copilot, and submit.
- **Admin:** approve buyer scopes, review all fixture jobs, approve/reject submissions, see simulated economics, and inspect the roster.

Buyer, worker, and admin pages plus all Server Actions enforce demo roles; `/` is public and review detail only excludes the client role. Client/developer data is scoped to the fixed IDs above. The cookie remains browser-controlled; there is no real authentication, organization membership, tenant isolation, or production authorization.

Seeded QA scenarios:

| ID | Status | Purpose |
| --- | --- | --- |
| `job_shopify` | Delivered | Controlled checkout defect, text artifact, pending simulated earning |
| `job_wordpress` | Final check | Legacy passing submission ready for admin action |
| `job_zapier` | Automated review | Legacy seeded integration history |
| `job_stripe` | In progress | Partially complete legacy assignment |
| `job_woo` | Pending scope review | Controlled mobile-cart QA awaiting operator dispatch |
| `job_calendar` | Returned to developer | Incomplete checklist and intentional `password` heuristic failure |

## Stack

- Next.js App Router, TypeScript, Tailwind, shadcn/ui
- Prisma + SQLite
- Deterministic scope/review fixture in `src/lib/ai.ts`; no live model

## What works versus what is simulated

Working fixture behavior:

- role-gated pages/actions and fixed-principal scoped client/developer queries;
- explicit job transitions;
- qualification, voluntary availability, 30-minute offers, decline/revoke, and conditional transactional offer acceptance;
- persisted workspace report, checklist, revision records, and assignment-linked text artifacts;
- human admin approval/rejection and buyer acceptance/revision;
- audit/analytics rows and idempotent simulated ledger keys;
- domain tests and Playwright happy-path/mobile smoke tests.

Simulated or absent:

- money, earnings, payouts, pricing evidence, users, companies, demand, review quality, and fixture execution;
- authentication, organizations, production authorization, PostgreSQL durability, object/file storage, signed artifacts, uploads, arbitrary URLs/runner, real AI, payment provider, webhooks, outbox, dispute/cancellation UI, and production monitoring;
- independent security review.

The controlled fixture shown in the worker UI is static. QA artifacts are text stored in SQLite, not files produced by a browser run. “Automated review” uses checklist/note heuristics, not code execution, security scanning, screenshot validation, or evidence verification.

## Checks

From the repository root:

```bash
pnpm --filter shipcrew lint
pnpm --filter shipcrew typecheck
pnpm --filter shipcrew test
pnpm --filter shipcrew test:e2e
pnpm --filter shipcrew build
```

`test` covers domain transitions, offer expiry, report completeness, and unsafe embedded instructions. `test:e2e` seeds an isolated SQLite database and runs one desktop buyer → operator → worker → reviewer → buyer test plus one mobile landing/submit smoke test. It does not prove PostgreSQL concurrency, cross-tenant authorization, complete accessibility, artifact security, or production readiness.

## Vercel

Point the Vercel project at this app:

- Root Directory: `apps/shipcrew`
- Install Command: `cd ../.. && pnpm install`
- Build Command: `pnpm db:generate && pnpm exec prisma db push && pnpm db:seed && pnpm exec next build`

SQLite is for the demo. On Vercel the database is created at build time and copied to `/tmp` at runtime, so writes do not persist across serverless instances.

## Known limitations and safe boundary

- Keep the demo access-limited and use synthetic data only.
- Do not enable external targets, uploads, live AI, real payment, webhooks, or a runner: those capabilities do not exist and require their own reviewed controls.
- Conditional offer acceptance is safer than the old read-then-update claim, but there is no PostgreSQL concurrency proof, unique active-assignment constraint, command idempotency, or durable expiry worker.
- Audit rows are not an immutable authenticated audit log and are not atomic with the preceding business mutation.
- There is no independent security review. Follow the [Phase 1 gates](../../docs/product/phase-1-plan.md) before any external pilot.

## Next commercial-validation experiment

Run consented discovery—not the product—with prospective technical founders or small software teams who recently handled release QA or bug reproduction. Record the concrete job, current alternative, urgency, evidence required, willingness to use a controlled fixture, willingness to pay, and objections in the [validation ledger](../../docs/business/validation.md). Do not count seeded jobs, simulated dollars, or demo clicks as validation; seek a separately agreed paid pilot only after the technical, security, legal, and operational gates are satisfied.
