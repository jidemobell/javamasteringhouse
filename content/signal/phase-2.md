## From Rules to a Model

Rules are transparent but brittle: they only catch what you thought of. This phase
adds a small supervised classifier on the same synthetic tickets and holds everything
else constant — same labels, same evaluation contract.

The point is not the model. It is the **comparison**: does the classifier beat the
rules where rules fail, and where does it fail confidently? Report a confusion matrix
and name the costly errors, not just accuracy.

## Local-first

Use `scikit-learn` with a simple bag-of-words model (Naive Bayes or
[logistic regression](/concepts/logistic-regression)). No GPU, no keys, runs in seconds. If you later swap in an LLM, you will
have a measured baseline to compare against.
