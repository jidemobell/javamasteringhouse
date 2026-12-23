"""A tiny explicit handoff protocol between an orchestrator and a specialist."""
from dataclasses import dataclass, field

MAX_HANDOFFS = 2
SPECIALIST_SCOPE = ("records", "wifi", "printing", "switch", "dns")


@dataclass
class Request:
    incident_id: str
    from_agent: str
    question: str
    context: str
    success_criteria: str
    handoff_count: int = 0


@dataclass
class Result:
    status: str          # ok | refused | needs_human | error
    summary: str
    evidence: list = field(default_factory=list)


def validate(req: Request):
    if req.handoff_count > MAX_HANDOFFS:
        return "handoff budget exceeded — escalate to human"
    if not req.question.strip() or len(req.question.strip()) < 8:
        return "ambiguous question"
    if not req.success_criteria.strip():
        return "missing success criteria"
    if not any(k in (req.question + " " + req.context).lower() for k in SPECIALIST_SCOPE):
        return "outside specialist scope"
    return None


def specialist(req: Request) -> Result:
    text = (req.question + " " + req.context).lower()
    if "records" in text or "save" in text or "cannot access" in text:
        return Result("ok", "records service is degraded", ["health page: records degraded", "1 clinic affected"])
    if "wifi" in text:
        return Result("ok", "single-room wifi drop; workaround exists", ["AP uptime 2 days", "other rooms healthy"])
    return Result("needs_human", "no matching runbook", [])


def delegate(req: Request) -> Result:
    problem = validate(req)
    if problem:
        return Result("refused", problem)
    return specialist(req)


if __name__ == "__main__":
    print(delegate(Request("INC-1", "orchestrator", "Why can't the front desk save records?", "whole clinic affected", "identify cause and next action")))
    print(delegate(Request("INC-1", "orchestrator", "help", "", "fix it")))
    print(delegate(Request("INC-1", "orchestrator", "Why can't the front desk save records?", "dns", "identify cause", handoff_count=3)))
