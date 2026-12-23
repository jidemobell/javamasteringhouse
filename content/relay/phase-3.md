## The Universal Socket: MCP

Model Context Protocol (MCP) standardises how an agent host discovers and calls
external tools and resources. It is not a model and not a framework; it is a wire
protocol between a client (the host/agent) and a server (the capability provider).

This phase is inspection before construction: run an existing local MCP server,
connect from a client or VS Code/Copilot, list its tools and resources, call one, and
record the boundary. Note what the server can see and what it is allowed to touch —
MCP does not make a tool safe by itself.
