# Title

Next.js modular monolith and database path

## Status

Accepted

## Date

2027-01-01

## Context

ShipCrew currently runs as a Next.js App Router application with TypeScript, Prisma, and a SQLite demo database. The [ShipCrew app README](../../apps/shipcrew/README.md) states that SQLite is created from fixtures and that writes on the current Vercel arrangement are not durable across serverless instances. The product is too early to justify operationally independent services, and a greenfield preference for another runtime is not evidence that a rewrite would improve delivery.

## Decision

Continue with a modular monolith in the current Next.js application. Keep domain boundaries explicit within the codebase and use Prisma as the data-access boundary. Retain SQLite only for local/demo fixtures. Move durable environments to PostgreSQL before any external pilot. Do not add .NET merely because ShipCrew is greenfield; adopt another runtime only for a demonstrated capability or operational requirement.

## Alternatives

- **Microservices or multiple services now:** rejected because they add deployment, tracing, consistency, and ownership overhead before boundaries and load are proven.
- **.NET rewrite:** rejected because it discards working implementation without a demonstrated requirement.
- **Serverless-only architecture with ephemeral SQLite:** rejected because durable workflow state and atomic coordination cannot rely on instance-local storage.
- **Immediate platform split:** deferred until measured scale, isolation, or team ownership requires it.

## Consequences

- **Benefits:** preserves working code, reduces operational surface, keeps transactions local, and leaves domain seams available for later extraction.
- **Costs and risks:** module discipline is required; one deployment has a larger blast radius; PostgreSQL migration and production operations remain unfinished.

## Security

Database credentials must remain server-side, Prisma access must enforce tenant-aware authorization, and production data must not use the fixture database. This architectural acceptance is not a security approval.

## Validation

Current evidence is the implemented stack and documented SQLite limitations in the [ShipCrew app README](../../apps/shipcrew/README.md). Planned validation is a PostgreSQL-backed test environment exercising migrations, tenant isolation, transactional dispatch, and recovery before an external pilot.

## Revisit trigger

Revisit when measured scaling, fault isolation, compliance boundaries, specialized compute, or independent deployment ownership cannot be met responsibly inside the modular monolith.
