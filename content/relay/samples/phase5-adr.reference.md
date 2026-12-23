# ADR-0001 — Handoff Architecture

- Status: Accepted
- Date: 2026-12-23
- Decision owners: Night Shift lab

## Context
One generalist agent holds every runbook, tool and credential. It is easy to build
but hard to audit and fails when a domain needs deep, specialised tools.

## Decision
Keep a foundation orchestrator for triage, conversation and escalation. Delegate
in-scope network problems to a domain specialist over MCP. The specialist exposes
`runbook://{service}` as a resource and `lookup_service` as a read-only tool.

## Options considered
1. **Monolith** — one agent with all tools. Simple; broad blast radius; mixed provenance.
2. **In-process specialist** — import specialist code directly. Faster; no boundary.
3. **MCP handoff** — chosen. Explicit capability discovery, separate deployment and permissions.

## Consequences
- Positive: narrow permissions, independent evaluation of the specialist, readable handoff trace.
- Negative: one more process, latency, schema versioning, handoff loops to prevent.
- Human approval remains required for any mutating action or out-of-scope request.

## How we will evaluate it
Run the same 20 incidents through monolith and handoff. Compare: resolution success,
P1 recall, handoff failures (ambiguous / out-of-scope / timeout), median latency, steps.
Handoff wins only if success is not lower and the specialist is independently testable.

## Revisit if
Handoff failure rate > 10%, or median latency more than doubles with no improvement in
success, or two agents bounce the same incident more than twice. Then collapse back to
one agent and keep the runbooks.
