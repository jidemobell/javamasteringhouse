# Evaluation Contract — The Night Shift

## Scenario
One engineer covers a 12-clinic network overnight. Tickets arrive as free text plus a
service name. The desk must choose one action: page on-call now (P1), create a ticket
for the morning (P2), or ask one clarifying question (P3).

## Labels
- **P1** — a clinical workflow is blocked or a security incident is likely: act now.
- **P2** — degraded or intermittent, but a workaround exists: ticket for the morning.
- **P3** — ambiguous or user error: ask one clarifying question first.

## Cost of mistakes
- Missed P1 (predicted P2/P3): very high — patient-facing work is blocked.
- False P1 (predicted P1, actually P2): medium — wakes a human and erodes trust.
- False P3: low — costs one round-trip.

## Baseline
Forty synthetic tickets. Hand-written keyword rules (`down`, `cannot save`,
`everyone`, `printer`) -> label. No model.

## Metrics
- **Headline:** macro F1 across P1/P2/P3.
- **Safety:** recall on P1 — must be 1.00 on the evaluation set.
- Also record: false-page rate, ambiguity rate.

## Pass mark
Rules baseline must reach macro F1 >= 0.55 **and** P1 recall = 1.00.
Later phases must beat macro F1 by >= 0.10 without lowering P1 recall.

## Abandon / escalate condition
If the text does not contain enough signal to separate P1 from P2 (e.g. only "help"),
the system must choose P3 / ask a human. Never guess a P1.
