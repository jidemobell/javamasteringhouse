# Retrieval Grounding

A model answers from its parameters unless you give it something better to answer from.

Retrieval grounding has three steps:

1. **Retrieve** — score candidate passages against the question (keyword, TF-IDF or
   embeddings are all valid baselines).
2. **Threshold** — if the best score is below a fixed line, return **unknown** and ask
   a human. Never let a weak match become a confident answer.
3. **Cite** — the answer must point at the passage it used so a person can check it.

Retrieval is easier to evaluate than generation: recall@k and the false-answer rate on
out-of-scope questions. Fix retrieval first — generation cannot repair a wrong passage.
