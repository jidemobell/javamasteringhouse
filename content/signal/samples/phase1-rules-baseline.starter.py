"""Rules baseline for the Night Shift. No model, no API."""

TICKETS = [
    ("P1", "front desk: nothing saves, patient waiting, whole clinic down"),
    ("P2", "printer on floor 2 jams intermittently"),
    ("P3", "my password might be wrong, not sure"),
    # add at least 12 more, including hard ones
]


def classify(text: str) -> str:
    # TODO: a small ordered set of rules. Return "P1" | "P2" | "P3".
    return "P3"


if __name__ == "__main__":
    print(classify("whole clinic down"))
