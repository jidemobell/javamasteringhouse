"""Rules baseline for the Night Shift. No model, no API."""

TICKETS = [
    ("P1", "front desk: nothing saves, patient waiting, whole clinic down"),
    ("P2", "printer on floor 2 jams intermittently"),
    ("P3", "my password might be wrong, not sure"),
    # add at least 12 more, including hard ones
]


def classify(text: str) -> str:
    # TODO: write a small ordered set of keyword rules.
    # Until you add rules, this stub returns P3 for everything.
    return "P3"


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
