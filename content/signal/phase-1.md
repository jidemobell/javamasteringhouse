## The Night Shift

You are the only engineer on call at a small clinic network. Every alert arrives as a
short message on a shared desk: a noisy monitoring box, a worried receptionist, a
nurse who cannot save a record. You have one job: **decide what to do next** — page
someone, queue a ticket, or ask one clarifying question.

For this track you will build the desk's assistant in five steps:

1. **Problem, not model** — write the evaluation contract and a rules baseline.
2. **A small model** — learn from a synthetic ticket set and compare it with rules.
3. **Ground it** — retrieve the right runbook before answering.
4. **Give it hands** — let it call a small set of deterministic tools.
5. **Close the loop** — an agent that plans, acts, observes, verifies and knows when
   to stop or escalate.

## What is a baseline?

A **baseline** is the dumbest honest system you can build before adding any
intelligence. It is the fixed reference point everything later is measured against.

In this phase the baseline is **`rules_baseline.py`**: a small Python file with
hand-written `if` statements that look for keywords such as `down`, `cannot save`
and `everyone`, and return `P1`, `P2` or `P3`. No training, no model, no API.

Why bother:

- If a later model cannot beat the rules, it added complexity, not value.
- When a model does beat the rules, you can point at exactly which tickets it fixed
  and which it broke.

## What you will do

You need two files in `~/signal-lab`:

| File | From | Purpose |
|---|---|---|
| `eval_contract.md` | Task 1 starter (`eval_contract.md`) | labels, costs, metrics, pass mark |
| `rules_baseline.py` | Task 2 starter (`rules_baseline.py`) | the rules baseline program |

Step by step:

1. Open a terminal in VS Code (`Terminal → New Terminal`) and create the folder:

   ```bash
   mkdir -p ~/signal-lab
   cd ~/signal-lab
   ```

2. In **Task 1**, copy the starter into a new file `~/signal-lab/eval_contract.md`
   and fill in every section.

3. In **Task 2**, copy the starter into `~/signal-lab/rules_baseline.py`, add at
   least 12 tickets and your keyword rules.

4. Run it:

   ```bash
   python3 rules_baseline.py
   ```

## How to read the confusion matrix

The `confusion (...)` line is a **confusion matrix**. Rows are the **truth** (the
label you wrote for the ticket); columns are what your rules **predicted**.

- **Diagonal cells** = correct predictions.
- **Off-diagonal cells** = mistakes. Each one is a particular kind of mistake.

Example with 12 tickets (4 in each class):

| truth \ predicted | P1 | P2 | P3 | total |
|---|---:|---:|---:|---:|
| **P1** | 2 | 0 | 2 | 4 |
| **P2** | 0 | 2 | 2 | 4 |
| **P3** | 0 | 0 | 4 | 4 |

Read it row by row:

- **P1 row:** 2 actual P1 tickets were predicted P1 (right), and **2 actual P1 tickets
  were predicted P3** — missed P1s. That is the expensive failure in our contract.
- **P2 row:** 2 actual P2 tickets were predicted P2 (right), and 2 were predicted P3
  (under-triaged).
- **P3 row:** all 4 actual P3 tickets were predicted P3 (right); no P2 ticket was
  falsely paged as P1.

Two numbers come straight out of it:

- **Accuracy** = diagonal sum / total = (2 + 2 + 4) / 12 = **0.67**.
- **P1 recall** = P1 predicted P1 / all actual P1 = 2 / 4 = **0.50** — half of the
  genuine P1s were missed.

The script prints the same matrix as a nested dictionary, truth first then prediction:

```python
{'P1': {'P1': 2, 'P2': 0, 'P3': 2},
 'P2': {'P1': 0, 'P2': 2, 'P3': 2},
 'P3': {'P1': 0, 'P2': 0, 'P3': 4}}
```

So `{'P1': {'P3': 2}}` means: two tickets whose true label was P1 were predicted P3.
That is the cell to watch.

## What you should see

**With the starter untouched**, `classify()` always returns `P3`. That stub is
expected to score badly:

```text
confusion (rows truth, cols predicted): {...P1: {P1: 0, P2: 0, P3: 3}...}
accuracy=0.33  P1 recall=0.00
hard case: P3
```

That is your floor: a system that labels everything P3 catches every P3 and misses
every P1. Under the contract, missed P1 is the most expensive failure.

**Once you add your tickets and rules**, the same script should print something like
this (numbers differ with your ticket set — the reference gets these on 12 tickets):

```text
confusion (rows truth, cols predicted): {...}
accuracy=0.83  P1 recall=1.00
hard case: P1
```

If your finished rules still score `P1 recall=0.00`, you have not written the P1
rules yet. If they score 1.00 accuracy on your own tickets, your ticket set is too
easy — add awkward phrasing like a stressed human would write.

## How you know Phase 1 is done

- `eval_contract.md` has labels, mistake costs, metrics, a **numeric pass mark** and
  an abandon/escalate condition.
- `rules_baseline.py` runs and prints accuracy and P1 recall.
- You can name two tickets the rules get wrong and why.
