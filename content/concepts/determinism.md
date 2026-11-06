## Determinism — same inputs, same bytes

A verification tool that produces different output for the same input is not
reporting on the system; it is reporting on itself. Determinism is the property that
makes a report *evidence*.

Six things break it, and every one of them appears in a first draft:

| Source | Symptom | Fix |
|---|---|---|
| Dict/set iteration order that leaks into output | step order changes between runs | sort at the boundary, keep insertion order in the model |
| **Wall-clock timestamps** in the report body | every run differs; diffs are useless | timestamps only in a header, never in the compared body |
| **Durations** in the pass/fail line | same | durations live in a separate field, never in the assertion message |
| Absolute paths | `/Users/you/…` vs `/builds/…` | store paths relative to the feature root |
| Random test data | non-reproducible failures | seeded ids, or a recorded seed printed on failure |
| Concurrency | order changes run to run | collect results, **sort before reporting** |

That last one is the interesting one, because it is where determinism and speed
collide. When Phase 5 runs scenarios in parallel, completion order is nondeterministic
by construction. The fix is not "don't parallelise". It is: **concurrency is allowed
to affect when results are produced, never the order they are presented in.** Have
each task return a `(index, result)` pair; sort by `index` before rendering. The
report is identical to a serial run, byte for byte.

### Why this matters more than it sounds

Without determinism you cannot:

- diff two reports to see what changed between builds
- assert on the harness's own output (so the harness has no tests)
- trust a flake report, because "failures that move" and "bugs that move" look the same
- cache or compare results across machines

### The mechanism

```python
# inside the runner — concurrency decides *when*, the report decides *where*
results: dict[int, ScenarioResult] = {}

with ThreadPoolExecutor(max_workers=n) as pool:
    futures = {pool.submit(run_scenario, s): i for i, s in enumerate(scenarios)}
    for future in as_completed(futures):
        results[futures[future]] = future.result()

ordered = [results[i] for i in sorted(results)]   # ← the only ordering that ships
```

`as_completed` is deliberately unordered. Persist into a dict keyed by the scenario's
**position**, then sort once at the end. Two lines buy you parallel speed with serial
output.

### What to avoid

- Sorting everywhere "to be safe". Sorting the model hides intent and breaks
  intentional order (steps within a scenario are ordered for a reason).
- Injecting a clock as a dependency and then using it in assertion messages. The
  clock belongs to run metadata; the body stays clock-free.
- Normalising paths by string-replacing the current working directory. It works until
  the day the path appears twice with different prefixes.

### The one-sentence takeaway

**Same feature file, same service state, same bytes out — concurrency may change the
timing, never the order.**
