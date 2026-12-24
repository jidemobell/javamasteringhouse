"""Rules baseline for the Night Shift. No model, no API."""

TICKETS = [
    ("P1", "front desk: nothing saves, patient waiting, whole clinic down"),
    ("P2", "printer on floor 2 jams intermittently"),
    ("P3", "my password might be wrong, not sure"),
    ("P1", "cannot access records, everyone in the clinic affected"),
    ("P2", "wifi drops in one consulting room now and then"),
    ("P3", "help"),
    ("P2", "monitor flickers, workaround is to use another desk"),
    ("P1", "suspicious login attempts on the admin account right now"),
    ("P3", "how do I request a new mouse?"),
    ("P2", "slow logins since this morning, still usable"),
    ("P2", "wifi down in one consulting room only, the others are fine"),
    ("P2", "front desk cannot save one form, workaround is the other terminal"),
]

P1_WORDS = ("down", "cannot save", "cannot access records", "everyone", "suspicious login", "all patients")
P3_WORDS = ("help", "might be", "not sure", "how do i")


def classify(text: str) -> str:
    t = text.lower()
    if any(w in t for w in P1_WORDS):
        return "P1"
    if any(w in t for w in P3_WORDS):
        return "P3"
    return "P2"


def evaluate(data):
    labels = ["P1", "P2", "P3"]
    matrix = {a: {b: 0 for b in labels} for a in labels}
    for truth, text in data:
        matrix[truth][classify(text)] += 1
    p1_recall = matrix["P1"]["P1"] / max(1, sum(matrix["P1"].values()))
    correct = sum(matrix[a][a] for a in labels)
    return matrix, correct / len(data), p1_recall


if __name__ == "__main__":
    matrix, acc, p1_recall = evaluate(TICKETS)
    print("confusion (rows truth, cols predicted):", matrix)
    print(f"accuracy={acc:.2f}  P1 recall={p1_recall:.2f}")
    print("hard case:", classify("front desk cannot save, patient waiting, whole clinic down"))
