"""Retrieval baseline: answer only from the runbook, or say unknown."""
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

RUNBOOK = {
    "records-system": "If nothing saves at the front desk, check the records service health page first. If all clinics are affected, page on-call immediately.",
    "wifi": "For a single room with intermittent Wi-Fi, check the access point uptime. A workaround is a wired dock.",
    "printing": "A single jammed printer is a morning ticket. A printer offline for all clinics is P1.",
}
THRESHOLD = 0.25

keys = list(RUNBOOK)
docs = [RUNBOOK[k] for k in keys]
vectorizer = TfidfVectorizer().fit(docs)


def retrieve(question: str):
    scores = cosine_similarity(vectorizer.transform([question]), vectorizer.transform(docs))[0]
    best = int(scores.argmax())
    if scores[best] < THRESHOLD:
        return None, float(scores[best])
    return keys[best], float(scores[best])


if __name__ == "__main__":
    for q in ["nothing saves at the front desk", "printer jam floor 2", "how do I book annual leave"]:
        doc, score = retrieve(q)
        print(f"{q!r:42} -> {doc or 'UNKNOWN'} ({score:.2f})")
