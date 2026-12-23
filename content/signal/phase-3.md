## Ground It in the Runbook

A ticket says “nothing saves at the front desk.” The right action depends on a
runbook the model has not read. This phase adds **retrieval** before generation: find
the relevant runbook passage, then answer only from it, with a citation. If nothing
passes a relevance threshold, the system must say *unknown* and ask a human.

Start with a simple keyword/TF-IDF baseline. Measure retrieval recall on a small set
of questions with known correct sections before you trust anything downstream.
Retrieval is easier to evaluate than generation — use that.
