## Why this exists

You have a regression folder that runs a handful of checks after each build. It is
a plain Python script, and next to it sits a `.feature` file that documents what
those checks are supposed to mean. The feature file is decorative. Nothing reads
it, so it drifts, and after a few months it describes a system that no longer
exists.

The obvious fix — install behave — was already tried. A suite that loads an entire
feature tree, initialises a runner, and pays its per-scenario overhead is too heavy
and too slow for a check that has to fit into every build. So the checks became a
script, and the spec became a comment.

**Herman takes the position that the spec should be executable, and that its
execution should be measured in single-digit seconds.** That is a narrow claim, and
narrowness is the point. This is not "a better behave". Three constraints define it,
and every phase follows from them.

### 1. The registry is the matcher — there is no grammar

A normal BDD tool does this:

```
.feature text → Gherkin parser → AST → step matcher → your functions
```

You are going to delete the middle of that chain. The parser will answer only three
questions — where a Feature starts, where a Scenario starts and ends, and which
lines are steps — and then hand every step line to a **registry of patterns you
declared yourself**:

```
.feature text → structure only → your registry → your functions
```

This is not a shortcut. It is a real design decision with a real argument behind
it: *a step registry already is a grammar.* Gherkin's step-matching rules
(ambiguity detection, `And` inheritance, typed parameters) exist because the parser
owns meaning. Push meaning into a decorator and those rules either disappear or
become one clear rule you can state in a sentence.

The payoff is size. A structure-only reader is roughly a hundred lines. A Gherkin
parser that handles `Background`, `Scenario Outline`, `Examples`, docstrings, tag
expressions and keyword inheritance is closer to a thousand, and it is where most
homegrown tools die having shipped nothing.

### 2. Reporters are sinks, not a print function

Phase 1 prints a human-readable report. Phase 3 also writes JUnit XML and
Prometheus metrics from **the same run result**. That is only possible if the
result is a data structure from the beginning.

So the rule for Phase 1: never call `print()` from the runner, and never let the
runner know about files. It produces a `RunResult`, and a list of sinks consume it.
The interface is plural before there is more than one implementation — which is
exactly when it is cheap to get right.

### 3. The gate and the probe fail differently

This phase builds **gate mode only**: run the checks, exit non-zero if anything
failed, suitable for CI. Phase 4 adds **probe mode**: the same `.feature` file,
running forever, reporting metrics, never exiting because a scenario failed.

Those two modes disagree about what failure means, and the disagreement is
load-bearing. A CI gate should fail loudly and stop. A probe that exits non-zero on
every bad scenario becomes a crash loop under any supervisor that restarts on
failure — one flaky endpoint takes down the monitor. So the failure policy is
decided in **one place**, from the mode, and Phase 1 must already have that seam
even though it only ever runs one mode.

You are deliberately not building the interesting part yet. You are building the
place where it will go. That is the difference between a design and an
accumulation.

---

## What Phase 1 delivers

A working vertical slice, roughly 500 lines:

```
features/smoke.feature  →  parse  →  match  →  run  →  report  →  exit code
```

- `Feature` / `Scenario` / `Step`, read from a real `.feature` file
- Named-regex step patterns with typed parameters
- A fresh context per scenario
- Text report with per-step status and a failure block naming *both* the feature
  line and the implementation line
- JUnit XML
- Exit `0` / `1`

Nothing else. No `Background`, no `Scenario Outline`, no tag filtering, no
parallelism, no retries, no loop. Those are Phases 2 to 5, and pulling any of them
forward is how this stops being finishable.

### The acceptance test for the whole phase

Run your *own* regression checks — the ones currently living in the script — from a
`.feature` file, in under two seconds, with an exit code CI can read.

### Kill criterion

If that slice is not running within about a week of evenings, the idea is wrong for
you right now. Stop. Write down what blocked it and move on. The single greatest
risk to this project is not difficulty, it is a slow yes that consumes a month.

---

## Where the finished code lives

The reference blocks in each task are **contracts** — signatures, invariants,
expected output — not implementations. The implementation lives in its own
repository at `code_files/herman/`, one git tag per phase. Write the code there
first, then compare. When the phase is done, the contract here gets replaced by the
real code from that tag, so the two can never drift apart.

Typing the code yourself is the entire point of the exercise. Reading a solution
teaches you that a solution exists.
