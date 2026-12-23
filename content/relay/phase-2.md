## The Handshake

Two agents are two programs. Something must pass between them: a request with
context and a success criterion, a result with evidence, and errors with reasons.
This phase builds a small explicit handoff protocol over plain files or stdin/stdout,
then a test harness that scores handoff success, latency and failure modes.

Watch for the classic failures: ambiguous asks, lost context, a specialist answering
outside its scope, silent timeouts, and loops where two agents politely hand the same
problem back to each other. Every one of them needs a stop condition.
