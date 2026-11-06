## Flake Rate — an unreliable test is worse than no test

A test that fails 5% of the time it should pass does not cost you 5%. It costs you
every future signal: people learn to re-run, re-running becomes normal, and within a
month a red build means "probably flaky" and a real regression ships.

So flake is not a nuisance to be tolerated. It is a **measurement**, and it belongs
in the report next to the pass rate.

### The definition that is actually usable

```
flake_rate(step) = failures_that_passed_on_retry / total_runs
```

- Measure per **step**, not per scenario. Scenarios are aggregates; a step is a
  diagnosable unit and a name you can go and fix.
- Count only *inconsistent* results. A step that fails every time is **broken**, not
  flaky, and averaging it into a flake rate hides a real bug behind a statistic.
- Never compute it from a single run. Flake rate needs history, which means the
  harness must emit per-step outcomes in a machine-readable sink from Phase 3 onward
  — and then something has to accumulate them.

### Why it is an SRE number

This is the same shape as an error budget:

| Testing | Reliability |
|---|---|
| pass rate | availability |
| flake rate | error rate |
| retries | retry budget |
| a step that flakes 30% of the time | a dependency burning 30% of budget |
| "re-run the build" | "just retry the request" |

Both habits are the same failure of nerve: accepting variance instead of measuring
it. And both have the same cure — make the variance visible in a number people look
at weekly.

### The trap: retries that hide instead of record

```python
# WRONG — a retry that erases its own evidence
for _ in range(3):
    if run_step().ok:
        break
```

The suite goes green. The flake is now invisible, permanent, and compounding. If you
retry, the attempt count is a **first-class output**, not a loop detail:

```python
result = run_step()
if not result.ok and retries_left:
    second = run_step()
    result = replace(result, attempts=2, recovered=second.ok)
```

`recovered=True` is the single most valuable bit in the report: it names work that
will fail eventually in production, while the suite is still green.

### What to do with the number

- **> 10%** — remove or quarantine the step today. It is poisoning every other signal.
- **2–10%** — assign it. Usually a fixed sleep, a shared resource, or a race in the
  step itself.
- **< 2%** — track it, do not chase it. Some flake is the cost of testing a real
  system, and chasing the last 1% is how teams end up with tests that assert nothing.

### What to avoid

- A single "flaky test" ticket with no per-step data. It dies unread.
- Quarantine with no expiry. Quarantine is a deadline, not a destination.
- Blaming the test first. Flake is frequently the system under test telling you
  something true about its own races.

### The one-sentence takeaway

**Measure flake per step, never let a retry erase its own evidence, and treat a
green suite with a 10% flake rate as a red one.**
