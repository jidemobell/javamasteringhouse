"""A tiny explicit handoff protocol between an orchestrator and a specialist."""
from dataclasses import dataclass, field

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

def delegate(request: Request) -> Result:
    # TODO: validate scope, handoff_count, success_criteria; simulate specialist.
    return Result(status="error", summary="unimplemented")


if __name__ == "__main__":
    print(delegate(Request("INC-1", "orchestrator", "Why can't the front desk save records?", "whole clinic affected", "identify cause and next action")))
