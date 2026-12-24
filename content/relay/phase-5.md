## The Ecosystem

Finally, compose: a generalist agent receives an incident, decides it needs the
domain specialist, discovers its capability over MCP, delegates, verifies the
returned evidence, and decides whether to act or escalate. Compare cost, latency,
success and failure modes against the monolith from Signal (Switchboard I).

Write an **architecture decision record**: why delegation, where the trust
boundaries sit, what is logged, what a human must approve, and what would make you
collapse it back to one agent. The last answer matters as much as the first: an
agent-to-agent system is only worth it when the handoff is cheaper than carrying all
the context yourself.
