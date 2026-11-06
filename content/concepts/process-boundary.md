## Process Boundary — the part of your program CI can see

A verification tool only communicates with the world in four ways, and three of them
are routinely designed by accident:

| Channel | Consumer | Wrong design |
|---|---|---|
| **Exit code** | shells, CI, supervisors | `sys.exit(1)` scattered everywhere; `0` on partial failure |
| **stdout / stderr** | humans | logs on stdout, so JSON on stdout is unparseable |
| **files** | other processes | non-atomic writes; a path that is not configurable |
| **metrics endpoint** | the monitoring system | metrics only on success |

The exit code is the one that carries the most weight and gets the least thought. It
is a *protocol*, and the protocol has exactly two useful values plus a convention:

- `0` — the run happened and everything passed.
- `1` — the run happened and something failed. That is a **result**, not an error.
- `2` — the tool could not run at all (bad arguments, unreadable feature file, no
  steps registered). Nothing was verified.

Collapsing `1` and `2` means CI cannot tell "your service is broken" from "your test
config is broken", and those page different people. Collapsing "0 with failures in
the log" into `0` means a human has to read logs, which is not a gate.

### The mechanism

```python
class ExitCode(IntEnum):
    OK = 0          # ran, everything passed
    FAILED = 1      # ran, at least one scenario failed  → a result
    USAGE = 2       # could not run                     → an error


def decide_exit(result: RunResult | None, mode: Mode) -> ExitCode:
    if result is None:
        return ExitCode.USAGE
    if mode is Mode.PROBE:
        return ExitCode.OK          # a monitor must not die because a probe failed
    return ExitCode.FAILED if not result.ok else ExitCode.OK
```

Two decisions live in that one function, and both are worth defending:

**The mode decides, not the outcome.** A CI gate that exits non-zero on failure is
correct. A probe that exits non-zero on failure is a crash loop under any supervisor
that restarts on exit — one flaky endpoint becomes a dead monitor.

**It is a pure function of the result.** Exit codes computed at the edge of the
program, from a data structure, cannot disagree with the report. When `sys.exit(1)`
appears inside a step runner instead, some later code can print "PASSED" after it.

### Atomic files

Anything that writes a metrics file another process scrapes must write
`file.tmp` then `rename()`. `rename` is atomic on POSIX within a filesystem;
`open().write()` is not, and a scraper that arrives mid-write gets a truncated file
and reports a parse error for a run that actually succeeded.

### stdout is a format

If `--report json:-` writes to stdout, then *nothing else may write to stdout*. Logs
go to stderr. This is why the rule "the runner never calls `print()`" exists: the
report is data, and stdout is one of several possible destinations for it.

### The one-sentence takeaway

**Design the boundary — exit code, stderr, files, metrics — before the happy path,
because that is the entire interface between your tool and everything that has to
trust it.**
