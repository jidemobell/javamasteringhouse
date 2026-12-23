# Agent Handoff

Delegation is a protocol, not a function call.

A handoff carries:

- **Request** — incident id, who is asking, the focused question, context so far, and a
  success criterion.
- **Capability** — what the receiving agent owns, what tools it may use, what it must
  never see.
- **Result** — `ok | refused | needs_human | error`, a summary, and evidence.
- **Bounds** — timeout, maximum handoffs, and stop when the same incident bounces
  more than twice.

Failure modes to test deliberately: ambiguous asks, out-of-scope requests, lost
context, silent timeouts, and two agents politely returning the same problem.

Never let an agent delegate permission it does not have.
