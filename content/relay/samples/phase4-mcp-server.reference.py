"""Wrap the Night Shift domain as a small MCP server (illustrative)."""
try:
    from mcp.server.mcpserver import MCPServer as _Server
except ImportError:  # mcp 1.x
    from mcp.server.fastmcp import FastMCP as _Server

mcp = _Server("night-shift-domain")

RUNBOOKS = {
    "records": "If nothing saves at the front desk, check the records service health page. If all clinics are affected, page on-call immediately.",
    "wifi": "For intermittent Wi-Fi in one room, check the access point uptime; a wired dock is the workaround.",
}
SERVICES = {"records": {"status": "degraded", "clinics_affected": 1},
            "wifi": {"status": "ok", "clinics_affected": 0}}


@mcp.resource("runbook://{service}")
def runbook(service: str) -> str:
    """Read-only runbook passage for a service."""
    return RUNBOOKS.get(service, "No runbook for that service.")


@mcp.tool()
def lookup_service(name: str) -> dict:
    """Read-only status of a clinic service."""
    return SERVICES.get(name, {"status": "unknown", "clinics_affected": 0})


# Deliberately not exposed yet: create_ticket / page_oncall. Add them only with
# explicit permission checks and an audit log — MCP does not make a tool safe.

if __name__ == "__main__":
    mcp.run()
