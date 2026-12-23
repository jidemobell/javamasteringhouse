"""A small tool registry. The model picks a tool by name; only code executes it."""
import json

REGISTRY = {
    "lookup_service": {
        "fn": lambda name: {"service": name, "status": "degraded", "clinics_affected": 1},
        "mutates": False,
    },
    "create_ticket": {
        "fn": lambda summary, priority="P2": {"ticket": "INC-1042", "summary": summary, "priority": priority},
        "mutates": True,
    },
}


def call_tool(name: str, raw_args: str, allow_mutations: bool = False):
    if name not in REGISTRY:
        return {"error": f"unknown tool: {name}"}
    tool = REGISTRY[name]
    if tool["mutates"] and not allow_mutations:
        return {"error": f"tool {name} requires explicit permission"}
    try:
        args = json.loads(raw_args)
        if not isinstance(args, dict):
            raise ValueError("arguments must be an object")
    except Exception as e:
        return {"error": f"bad arguments: {e}"}
    try:
        result = tool["fn"](**args)
    except TypeError as e:
        return {"error": f"schema mismatch: {e}"}
    print(f"[trace] {name}({args}) -> {result}")
    return result


if __name__ == "__main__":
    print(call_tool("lookup_service", '{"name": "records"}'))
    print(call_tool("create_ticket", '{"summary": "front desk cannot save", "priority": "P1"}'))  # refused
    print(call_tool("create_ticket", '{"summary": "front desk cannot save", "priority": "P1"}', allow_mutations=True))
    print(call_tool("shell", '{"cmd": "rm -rf /"}'))
