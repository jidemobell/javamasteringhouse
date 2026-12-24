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

## What you should see

Something like this (numbers will differ with your ticket set):

```text
confusion (rows truth, cols predicted): {...}
accuracy=0.83  P1 recall=1.00
hard case: P1
```

## How you know Phase 1 is done

- `eval_contract.md` has labels, mistake costs, metrics, a **numeric pass mark** and
  an abandon/escalate condition.
- `rules_baseline.py` runs and prints accuracy and P1 recall.
- You can name two tickets the rules get wrong and why.
