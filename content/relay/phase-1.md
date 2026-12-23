## Two Heads Are Better Than One?

Module 1 built one generalist desk agent. Real systems add specialists: a network
engineer agent with its own runbooks, tools and evaluation, not a generalist holding
every secret. This phase defines the comparison: one monolithic agent versus a
foundation/orchestrator agent that delegates to a domain specialist.

Before writing code, write a **capability card** for the specialist: what it knows,
what it can do, what it must never do, and what a good handoff looks like. Then
measure the monolith on the same scenarios so delegation has a baseline to beat.
