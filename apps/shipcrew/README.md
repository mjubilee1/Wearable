# ShipCrew

Clickable demo of a managed software service. Small businesses submit messy dev jobs, AI-backed new-grad developers do the work, and an automated review pipeline checks quality before anything ships. The client buys a finished result at a flat price.

This app lives in `apps/shipcrew` and is the site Vercel should serve.

## Run locally

From the repo root:

```bash
pnpm install
pnpm --filter shipcrew db:push
pnpm --filter shipcrew db:seed
pnpm --filter shipcrew dev
```

Open [http://localhost:3001](http://localhost:3001).

If the database gets into a weird state:

```bash
pnpm --filter shipcrew db:reset
```

## Demo roles

Use the Client / Developer / Admin switcher in the header. There is no real auth or payments.

- **Client:** submit a job, accept the mock AI quote, follow the status timeline
- **Developer:** claim a scoped job, complete the checklist, submit for review
- **Admin:** spot-check passed jobs, see margin, review the developer roster

Seeded jobs cover Scoped, In progress, Automated review, Final check, Delivered, and Returned to developer.

## Stack

- Next.js App Router, TypeScript, Tailwind, shadcn/ui
- Prisma + SQLite
- Mock AI in `src/lib/ai.ts` so real LLM calls can be swapped in later

## Vercel

Point the Vercel project at this app:

- Root Directory: `apps/shipcrew`
- Install Command: `cd ../.. && pnpm install`
- Build Command: `pnpm db:generate && pnpm exec prisma db push && pnpm db:seed && pnpm exec next build`

SQLite is for the demo. On Vercel the database is created at build time and copied to `/tmp` at runtime, so writes do not persist across serverless instances.
