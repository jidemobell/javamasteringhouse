"""Small classifier for the Night Shift. Compare against the rules baseline."""
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report, confusion_matrix
from sklearn.pipeline import make_pipeline

TRAIN = [
    ("P1", "front desk: nothing saves, patient waiting, whole clinic down"),
    ("P1", "cannot access records, everyone in the clinic affected"),
    ("P1", "suspicious login attempts on the admin account right now"),
    ("P1", "all patients waiting, records system unavailable"),
    ("P2", "printer on floor 2 jams intermittently"),
    ("P2", "wifi drops in one consulting room now and then"),
    ("P2", "monitor flickers, workaround is to use another desk"),
    ("P2", "slow logins since this morning, still usable"),
    ("P3", "my password might be wrong, not sure"),
    ("P3", "help"),
    ("P3", "how do I request a new mouse?"),
    ("P3", "is the pharmacy printer meant to be on?"),
]
TEST = [
    ("P1", "no one can save records, waiting room full"),
    ("P2", "scanner in room 3 is slow but works"),
    ("P3", "not sure if I need a new keyboard"),
]

texts, labels = zip(*TRAIN)
model = make_pipeline(TfidfVectorizer(ngram_range=(1, 2)), LogisticRegression(max_iter=1000, class_weight="balanced"))
model.fit(texts, labels)

test_texts, truth = zip(*TEST)
pred = model.predict(test_texts)
print("accuracy:", sum(a == b for a, b in zip(truth, pred)), "/", len(truth))
print(classification_report(truth, pred, labels=["P1", "P2", "P3"], zero_division=0))
print(confusion_matrix(truth, pred, labels=["P1", "P2", "P3"]))
print("NOTE: a small synthetic set is a smoke test, not a benchmark.")
