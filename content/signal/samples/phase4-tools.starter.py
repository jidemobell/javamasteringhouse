"""A small tool registry. The model picks a tool by name; only code executes it."""
import json

TOOLS = {
    "lookup_service": lambda name: {"service": name, "status": "degraded", "clinics_affected": 1},
}

def call_tool(name: str, raw_args: str):
    # TODO: validate name and parse JSON args; never eval(); log the call.
    return {"error": "unimplemented"}


if __name__ == "__main__":
    print(call_tool("lookup_service", '{"name": "records"}'))
