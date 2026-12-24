# The Evaluation Contract

Before any model exists, decide what "better" means.

A useful contract has five parts:

1. **Labels** — one sentence per label that a stranger could apply.
2. **Cost of mistakes** — a missed P1 is not the same size as a needless page.
3. **Baseline** — the dumbest honest system: hand-written rules, or always predict the
   majority class.
4. **Metrics** — one headline metric plus one safety metric that can never be traded.
5. **Pass mark and abandon condition** — a number fixed before running, and the case
   where the system must refuse and hand over to a human.

> If no result would change what you do, it is not an evaluation — it is decoration.

The contract is written first so later phases cannot quietly move the goalposts.

## Reading a confusion matrix

Rows = truth (real label). Columns = predicted label. Diagonal = correct;
off-diagonal = mistakes.

| truth \ predicted | P1 | P2 | P3 |
|---|---:|---:|---:|
| **P1** | 2 | 0 | 2 |
| **P2** | 0 | 2 | 2 |
| **P3** | 0 | 0 | 4 |

Here two actual P1 tickets were predicted P3 (missed P1), two P2 were called P3, and
P3 was perfect. Accuracy = (2 + 2 + 4) / 12 = 0.67; P1 recall = 2 / 4 = 0.50.

Always read the row for the costly class: a high overall accuracy can hide missed P1s.
