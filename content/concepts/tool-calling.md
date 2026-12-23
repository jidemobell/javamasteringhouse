# Tool Calling

A model may choose a tool by name and propose arguments. It must never execute it.

The boundary:

```
model proposes  ->  validator checks schema  ->  deterministic code runs  ->  observation returned
```

Rules that keep it safe:

- **Allow-list** — unknown tool names are refused, never guessed.
- **Typed arguments** — parse JSON and reject anything that does not fit the schema.
- **Permission** — mutating tools require explicit permission, separate from read-only tools.
- **Trace** — every proposal, argument set, result and error is logged.
- **No shell** — tools call narrow functions; the model never gets a command line.

The registry is the product surface: what the agent can do is exactly what is listed.
