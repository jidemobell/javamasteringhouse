"""Wrap the Night Shift domain as a small MCP server (illustrative)."""
try:
    from mcp.server.mcpserver import MCPServer as _Server
except ImportError:  # mcp 1.x
    from mcp.server.fastmcp import FastMCP as _Server

mcp = _Server("night-shift-domain")

# TODO: expose a read-only runbook resource and a lookup_service tool.
# Add create_ticket only with explicit permission/audit.

if __name__ == "__main__":
    mcp.run()
