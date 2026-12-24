A **linear** classifier: multiply each feature by a learned weight, add a
bias, then squash the result into a probability.

```text
z = w₁x₁ + w₂x₂ + ... + b          x = the TF-IDF vector from the previous step
P(class c) = softmax(z)ᶜ            three or more classes (P1 / P2 / P3)
P(class)   = sigmoid(z)             two classes only
```

Contrast with the rules baseline in `rules_baseline.py`: `if "down" in text → P1`
is a hand-set weight on one feature. Logistic regression is the same idea made
smooth, **using every word**, with the weights **learned from labelled tickets**.

```mermaid
flowchart LR
    X["TF-IDF vector x<br/>weight(breach)=0.62, weight(my)=0.16, …"] --> Z["z = w·x + b<br/>one score per class"]
    Z --> SM["softmax(z)<br/>probabilities"]
    SM --> A["argmax"]
    A --> L["P1 — page on-call now"]
```

## Worked example

Ticket 10 — "critical security breach detected" — vectorizes with roughly
`x[breach] = 0.62`. Suppose training leaves `w[breach] ≈ 3.0` for P1. Then the
P1 score is `z ≈ 3.0 × 0.62 = 1.86`. With logits P1 = 1.86, P2 = −0.4, P3 = −0.9:

```text
exp(1.86) = 6.42   exp(-0.4) = 0.67   exp(-0.9) = 0.41   sum = 7.50
P(P1) = 0.86   P(P2) = 0.09   P(P3) = 0.05   → predicted P1
```

No rule was written for `breach` — the weight was learned from tickets that
carried the P1 label.

```mermaid
flowchart TB
    subgraph R["Rules baseline (hand-written)"]
        R1["if 'down' in text → P1"] --> RL["label"]
        R3["else → P3"] --> RL
    end
    subgraph M["Logistic regression (learned)"]
        M1["every vocabulary word gets a weight per class"] --> M2["z = w·x + b"] --> M3["softmax"] --> ML["label"]
    end
```

## How it is trained (terms)

- **Cross-entropy loss** — training objective; it punishes confident wrong
  probabilities. Lower = better fit on the training tickets.
- **Gradient descent** — repeatedly nudges the weights to reduce that loss.
  `LogisticRegression.fit()` does it for you.
- **Coefficient / weight** — the learned per-feature, per-class number,
  readable as `model.coef_`. Inspect it: if `breach` got a big positive P1
  weight, the model rediscovered your rule-writing instinct.
- **Decision boundary** — where one class's probability passes the other (or
  your chosen threshold). For argmax it is where the top probability flips.
- **Regularization** (`C` in scikit-learn) — a penalty on large weights so
  the model cannot memorise a tiny dataset.
- **Class imbalance / class weight** — when P1s are rarer (or costlier) than
  the rest, pass `class_weight="balanced"` or lower the P1 threshold, because
  the contract forbids trading P1 recall for accuracy.
- **Overfitting** — great on training tickets, bad on new ones. With 12
  tickets (the contract says 40) this is the main risk: **evaluate on a
  held-out split or cross-validation, never on the training set.**
- **Train / test split, cross-validation** — ways to get an honest score on
  tickets the model has not seen.

## Verdict protocol

Score the model with the same `evaluate()` loop and the same metrics as the
rules baseline — see [The Evaluation Contract](/concepts/evaluation-contract):
confusion matrix, **macro F1** (headline) and **P1 recall = 1.00** (safety).
The pass mark is beating the rules baseline by ≥ 0.10 macro F1 without
lowering P1 recall — and naming the tickets where the model fails *confidently*.
