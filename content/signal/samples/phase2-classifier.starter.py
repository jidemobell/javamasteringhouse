"""Small classifier for the Night Shift. Compare against the rules baseline."""
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline

TRAIN = [
    ("P1", "front desk: nothing saves, patient waiting, whole clinic down"),
    ("P2", "printer on floor 2 jams intermittently"),
    ("P3", "my password might be wrong, not sure"),
]

model = make_pipeline(CountVectorizer(), LogisticRegression(max_iter=1000))
# TODO: fit on TRAIN, predict on held-out tickets, print the confusion matrix.
