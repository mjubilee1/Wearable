# ShipCrew clickable demo walkthrough

Status: current implementation as inspected January 1, 2027

## What this demo is

ShipCrew is currently a clickable, stateful demonstration in `apps/shipcrew`. It illustrates intake, deterministic mock scoping, fixed-price presentation, job claiming, a checklist, submission, deterministic mock review, an admin spot-check, and delivery.

Everything is a simulation: people and companies are fictional; jobs and histories are seeded; “AI” is deterministic local code with delays; URLs are `.example` or fixture text; prices, developer pay, margin, earnings, and payout status do not represent money; checks do not inspect code, run tests, scan systems, or validate screenshots. Product access is free. There is no authentication, real authorization, payment, payout, escrow, customer integration, artifact upload, external AI, sandbox, or production runner.

## Prerequisites

- Node/pnpm versions compatible with the repository.
- Dependencies installed from the repository root.
- Local writable SQLite database.

From the repository root:

```bash
pnpm install
pnpm --filter shipcrew db:push
pnpm --filter shipcrew db:seed
pnpm --filter shipcrew dev
```

Open `http://localhost:3001`. Do not enter real credentials, secrets, customer links, personal data, or production information.

## Routes and roles

The header role switch writes a `shipcrew_role` cookie and redirects. It is a demo navigation aid, not authentication or authorization.

| Route | Demo role/use |
| --- | --- |
| `/` | Public landing page and fictional example prices |
| `/submit` | Client intake and mock scope generation |
| `/client` | Client job list; currently shows every seeded job, not tenant-isolated |
| `/client/jobs/[id]` | Request, mock quote, checklist, and status timeline |
| `/developer` | Open-job claim and all assigned seeded jobs |
| `/developer/jobs/[id]` | Spec, checklist, notes, and submission |
| `/review` | All submissions and simulated check summaries |
| `/review/[id]` | Submission and each simulated check result |
| `/admin` | Counts, final-check queue, fictional price/pay/margin, and developer roster |

Direct routes and server actions do not enforce the selected role. Use only fictional local data.

## Seeded scenarios

Resetting seeds creates:

| ID/title | State | Fictional scenario |
| --- | --- | --- |
| `job_shopify` — Connect Shopify to QuickBooks | Delivered | Complete checklist, passing mock checks, simulated `$450` customer amount, `$270` developer amount, and `PAID` record |
| `job_wordpress` — Fix broken WordPress contact form | Final check | Passing mock checks; ready for admin approve/reject |
| `job_zapier` — Zapier/API automation | Automated review | Seeded submission and passing checks, although status remains at review |
| `job_stripe` — Add Stripe checkout | In progress | Some build checklist items complete and a clarification note |
| `job_woo` — Repair WooCommerce shipping rates | Scoped | Unassigned job available to claim |
| `job_calendar` — Fix Google Calendar booking embed | Returned to developer | Incomplete checklist and intentionally unsafe “password” text trigger mock failures |

The seed also creates four fictional developers. Their jobs-completed and pass-rate values are fixture data, not measured performance.

## End-to-end happy path

1. At `/`, note that prices and turnaround copy are illustrative demo copy, not a live offer.
2. Select **Client**, go to `/submit`, and enter fictional text. For a known quote branch, use “Fix a WordPress contact form” and tools “WordPress.”
3. Select **Scope this job**. The app waits about 700 ms, then local deterministic logic creates a job, five checklist items, and an unaccepted quote. It does not call an LLM.
4. On `/client/jobs/[id]`, inspect the generated scope and fictional amount. Select **Accept quote**. This changes the quote to accepted and job to Scoped; it does not create a contract or charge.
5. Switch to **Developer** and open `/developer`. Find the new open job and select **Claim job**. The fixed demo developer receives it. This is not qualification or race-safe dispatch.
6. Open the job. Check all five items. Save optional notes. Enter submission notes of at least 24 characters that do not contain the words `password`, `api key`, or `secret`.
7. Select **Submit for review**. Local deterministic code waits about 900 ms and creates four simulated checks. Complete checklist + sufficiently long notes + no trigger terms yields Final check.
8. Open `/review` or the redirected review detail. Treat all four results as fixture rules, not code review, test execution, security scanning, or evidence verification.
9. Switch to **Admin**. In the spot-check queue select **Approve and deliver**. The job becomes Delivered and a simulated payout record becomes `PAID`; no money moves.
10. Switch to **Client** and open the job to view the Delivered timeline. There is currently no buyer acceptance, revision, dispute, deliverable download, or actual evidence view.

## Failure/revision demonstration

- Open seeded `job_calendar` as Developer to see returned-review feedback.
- Submitting with an incomplete checklist fails the simulated tests/checklist checks.
- Submission notes shorter than 24 characters fail the simulated “AI code review.”
- Notes containing `password`, `api key`, or `secret` fail the simulated “security scan”; this is a string heuristic, not a security product.
- In Admin, reject a Final check item with feedback. It returns to `REVIEW_FAILED` and adds a failed review-check record.
- Claiming a job that is no longer Scoped/unassigned throws an error. The UI has no polished recovery boundary for every server-action failure.

## Reset

This command destructively replaces only the ShipCrew local demo records with the canonical fixtures:

```bash
pnpm --filter shipcrew db:reset
```

Do not run it against data that must be retained. The seed uses fixed IDs and deletes ShipCrew review checks, submissions, payouts, checklist items, quotes, jobs, developers, and clients before recreating fixtures.

## Known gaps and cautions

- SQLite is demo-only. The documented Vercel setup creates data at build time and copies it to `/tmp`; writes may not persist between serverless instances.
- Cookie role switching, fixed actor IDs, broad list/detail queries, and unguarded actions are not access control.
- Job claim checks then updates in separate operations and can race.
- Quote acceptance, approval, rejection, note changes, and checklist changes do not enforce actor or complete state-transition policy.
- No worker availability, qualification, offers, expiry, decline, assignment isolation, customer permission proof, or confidential-data boundary.
- No actual workspace, staging preview, file/evidence capture, artifact authorization, versioning, runner, external target, or scoped copilot.
- “Automated review” reads only checklist count and submission-note text.
- No real delivery artifact or buyer acceptance/revision/dispute.
- No real payments; displayed margin excludes review, AI, workspace, payment, support, tax, rework, and overhead.
- Seed deadlines are fixed historical dates and may appear overdue.
- Empty/error/offline/provisioning/disputed/canceled states and accessibility verification are incomplete.
- The package exposes lint/typecheck/build scripts but no automated test script.
- Production/external pilot use is unsafe until the [Phase 1 gates](phase-1-plan.md) pass, including PostgreSQL, real authentication/authorization, isolation, tests, and independent review.

## Related documents

[PRD](prd.md) · [Phase 1 plan](phase-1-plan.md) · [Thesis](thesis.md) · [Business model](../business/model.md)
