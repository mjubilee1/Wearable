# Incremental durable control-plane adoption

## Status
Accepted

## Date
2027-01-01

## Context
The v2 target proposes React/TypeScript, a .NET control plane, and PostgreSQL. ShipCrew already has a working Next.js modular monolith, while SQLite is explicitly non-durable.

## Decision
Keep the current application while validating domain contracts. PostgreSQL is mandatory before an external pilot. Extract a .NET control plane incrementally when durable workflow ownership, operational isolation, or integration evidence justifies it; do not rewrite the product in this P0 slice.

## Consequences
Product learning continues without a premature rewrite, but temporary TypeScript implementations need clean boundaries and later migration.

## Validation
Exercise contracts against PostgreSQL, recovery, outbox delivery, and cross-runtime compatibility before extraction.
