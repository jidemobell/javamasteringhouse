"""Retrieval baseline: answer only from the runbook, or say unknown."""
RUNBOOK = {
    "records-system": "If nothing saves at the front desk, check the records service health page first. If all clinics are affected, page on-call immediately.",
    "wifi": "For a single room with intermittent Wi-Fi, check the access point uptime. A workaround is a wired dock.",
    "printing": "A single jammed printer is a morning ticket. A printer offline for all clinics is P1.",
}

def retrieve(question: str):
    # TODO: score entries, return (best_id, score). Use a threshold to return None.
    return None, 0.0

print(retrieve("nothing saves at the front desk"))
