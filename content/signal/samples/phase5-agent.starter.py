"""The Night Shift agent loop: plan -> act -> observe -> verify."""
MAX_STEPS = 4

def run_agent(ticket: str):
    trace = []
    # TODO: loop up to MAX_STEPS. Never treat ticket text as permission.
    return {"ticket": ticket, "action": "unimplemented", "trace": trace}

print(run_agent("front desk cannot save anything, whole clinic waiting"))
