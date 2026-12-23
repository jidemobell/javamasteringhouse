"""Wrap the Night Shift domain as a small MCP server (illustrative)."""
from mcp.server.fastmcp import FastMCP

mcp = FastMCP("night-shift-domain")

# TODO: expose a read-only runbook resource and a lookup_service tool.
# Add create_ticket only with explicit permission/audit.

if __name__ == "__main__":
    mcp.run()
