# Model Context Protocol (MCP)

MCP is a wire protocol — not a model, not an agent framework. It standardises how a
host/client discovers and calls capabilities exposed by a server.

- **Host / client** — the agent application, which decides what to expose to the model.
- **Server** — wraps a capability: tools (actions), resources (readable context),
  prompts (templates).
- **Transport** — commonly stdio for local servers, or HTTP.

The lesson is separation: the agent asks for a capability by name and schema; it does
not import the domain implementation. Capability discovery is dynamic, so list first,
do not assume.

MCP does **not** make a tool safe. Permissions, allow-lists, audit logging and human
approval for mutating actions remain your responsibility.
