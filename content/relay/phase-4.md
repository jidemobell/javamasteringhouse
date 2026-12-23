## Build Your Own MCP Server

Wrap the Night Shift domain (service lookup, runbook resource, ticket creation) as a
small MCP server. Expose one read-only resource and one tool first; add a mutating
tool only with an explicit permission rule and an audit log.

Connect your orchestrator to the server through MCP instead of importing the code
directly. That separation is the lesson: the agent knows *what* it can ask for, not
*how* the domain works. Test with a normal client and with a malicious input.
