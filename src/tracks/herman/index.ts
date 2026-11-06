import type { Track } from '../../types';

import phase1Md from '../../../content/herman/phase-1.md?raw';
import phase2Md from '../../../content/herman/phase-2.md?raw';
import phase3Md from '../../../content/herman/phase-3.md?raw';
import phase4Md from '../../../content/herman/phase-4.md?raw';
import phase5Md from '../../../content/herman/phase-5.md?raw';
import phase6Md from '../../../content/herman/phase-6.md?raw';

// Track — Herman: a spec that gates *and* probes.
//
// One `.feature` file drives two modes: a CI gate that exits non-zero on failure,
// and (from Phase 4) a synthetic probe that runs forever and exports metrics.
// That second mode is the reason the project exists — behave has no scheduler, no
// metrics export, no per-scenario timeout, and a runner that assumes run-once-exit.
//
// Central design decision: the step registry IS the matcher. The parser reads
// structure only (Feature / Scenario / step lines) and never owns meaning. ~120
// lines instead of ~1000, and it is a decision you can defend out loud.

export const hermanTrack: Track = {
  id: 'herman',
  name: 'Herman — A Spec That Gates and Probes',
  tagline:
    'Build the smoke harness your suite cannot fit into: one .feature file that gates a build, then keeps probing production every 60 seconds.',
  description:
    'Python. A structure-only feature reader, a registry-as-matcher, sinks instead of print(), and a probe mode that behaves nothing like a test runner. Deliberately not "a smaller behave" — narrow on purpose, finished in weeks.',
  mode: 'phased',
  phases: [
    {
      id: 'phase-1',
      index: 1,
      title: 'The Slice',
      subtitle: 'Structure-only parse, registry matching, isolated context, sinks, exit codes',
      difficulty: 'intermediate',
      concepts: ['step-registry', 'scenario-isolation', 'process-boundary'],
      overview: phase1Md,
      sourceRef: 'code_files/herman/',
      runInstructions: `\`\`\`bash
# the harness lives in its own repo, not in this platform
cd code_files/herman
python -m venv .venv && source .venv/bin/activate
pip install -e .

# the acceptance test for the whole phase
herman run features/smoke.feature --steps steps/
echo "exit: $?"
\`\`\`

> Python 3.11+ (3.12 if you want \`asyncio.TaskGroup\` in Phase 5). No BDD
> dependencies, by design — the point is to own the parser and the matcher.`,
      tasks: [
        {
          id: 'write-the-spec',
          title: 'Write the spec before the code',
          concepts: [],
          brief: `
> 🧠 **The feature file is the deliverable, not the by-product.** Everything in
> this phase exists to serve this file. Write it first and the parser's job
> becomes obvious; write it last and you will build an abstraction for a
> requirement you never had.

Write the checks you already run in the regression script as scenarios. Not
aspirational ones — the real ones, so the harness has something true to prove
itself against.

Rules:

- Every scenario carries \`@readonly\` or \`@destructive\`. **Nothing untagged.**
  Probe mode will default to deny, and the tag is the only thing that stops a
  destructive check running every 60 seconds forever.
- One behaviour per scenario. If the name needs the word "and", it is two.
- Steps describe *intent*, not HTTP mechanics: "I GET /health" is fine, "I call
  requests.get" is not.
- Use \`And\` freely. There is no keyword inheritance rule to satisfy — the step
  pattern decides everything.

- ✅ Three to five scenarios you would genuinely run on every build
- ✅ Both tags present, applied deliberately
- ❌ \`Scenario Outline\` — that is Phase 2, do not smuggle it in early
`,
          samples: [
            {
              filename: 'features/smoke.feature',
              language: 'gherkin',
              starter: `Feature: smoke
  The checks that must pass on every build.

  # TODO: tag every scenario @readonly or @destructive.
  # TODO: cover the checks currently living in the regression script.

  Scenario: the service reports healthy
    Given the service is running
    When I GET /health
    Then the response status is 200
`,
              reference: `Feature: smoke
  The checks that must pass on every build, and that are safe to repeat.

  @readonly
  Scenario: the service reports healthy
    Given the service is running
    When I GET /health
    Then the response status is 200
    And the body contains "ok"

  @readonly
  Scenario: version endpoint answers
    Given the service is running
    When I GET /version
    Then the response status is 200
    And the body matches a semver string

  @readonly
  Scenario: unknown routes are rejected, not silently accepted
    Given the service is running
    When I GET /no-such-endpoint
    Then the response status is 404

  @destructive
  Scenario: a session can be created and revoked
    Given the service is running
    When I create a session for "regression@example.test"
    Then the response status is 201
    When I revoke that session
    Then the response status is 204
`,
            },
          ],
        },
        {
          id: 'read-the-spec',
          title: 'Read structure, and nothing else',
          concepts: [],
          brief: `
> 🧠 **A step registry already is a grammar.** If the parser also decided what a
> step *means*, you would need Gherkin's ambiguity rules, \`And\` inheritance and
> typed-parameter syntax — roughly a thousand lines, and the place most homegrown
> tools die. Parse structure; let decorators own meaning.

Three questions only:

1. Where does a \`Feature\` open?
2. Where does a \`Scenario\` open and end (the next \`Scenario:\` or EOF)?
3. Which lines are steps, and which keyword did they use?

Frozen dataclasses, and the 1-based line number on every step — because every
failure message later must point back at the \`.feature\` file, and you cannot
reconstruct that number once you have thrown the source away.

- ✅ \`@tag\` lines attach to the *next* scenario, never the previous one
- ✅ Unrecognised content raises with the line number, never silently skipped
- ❌ Any attempt to match a step to a function in this module
`,
          samples: [
            {
              filename: 'herman/parser.py',
              language: 'python',
              starter: `"""Structure-only reader for .feature files.

Deliberately not a Gherkin parser. This module answers three questions:
    1. Where does a Feature start?
    2. Where does a Scenario start and end?
    3. Which lines are steps, and what kind?

Step *matching* belongs to the registry, not here.
"""
from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class Step:
    keyword: str
    text: str
    line: int


@dataclass(frozen=True)
class Scenario:
    name: str
    tags: tuple[str, ...]
    line: int
    steps: tuple[Step, ...]


@dataclass(frozen=True)
class Feature:
    name: str
    path: str
    scenarios: tuple[Scenario, ...]


class FeatureSyntaxError(Exception):
    """Raised with the source line that could not be understood."""


def parse_feature(path: str) -> Feature:
    # TODO: read the file, track line numbers, build Scenario objects.
    # TODO: attach @tags to the next scenario.
    # TODO: step keywords are Given / When / Then / And / But.
    raise NotImplementedError
`,
              reference: `# CONTRACT — signatures, invariants and expected output.
# The implementation lives at code_files/herman/herman/parser.py (tag phase-1).

@dataclass(frozen=True)
class Step:
    keyword: str          # 'Given' | 'When' | 'Then' | 'And' | 'But'
    text: str             # everything after the keyword, stripped
    line: int             # 1-based source line


@dataclass(frozen=True)
class Scenario:
    name: str
    tags: tuple[str, ...]
    line: int
    steps: tuple[Step, ...]


@dataclass(frozen=True)
class Feature:
    name: str
    path: str
    scenarios: tuple[Scenario, ...]


class FeatureSyntaxError(Exception):
    def __init__(self, line: int, message: str) -> None: ...


def parse_feature(path: str) -> Feature: ...


# INVARIANTS
#  1. Immutable. Every dataclass is frozen: a parsed feature is a value.
#  2. Total. Returns a Feature or raises FeatureSyntaxError(line, message).
#  3. Honest lines. step.line is the 1-based source line.
#  4. Meaning-free. Nothing here knows what a step does.
#  5. Tags bind forward. '@readonly' applies to the scenario that follows it.


# ACCEPTANCE — this input:
#
#   Feature: smoke
#     @readonly
#     Scenario: the service reports healthy
#       Given the service is running
#       When I GET /health
#       Then the response status is 200
#
# must produce exactly:
#
#   Feature(
#     name='smoke',
#     path='features/smoke.feature',
#     scenarios=(
#       Scenario(
#         name='the service reports healthy',
#         tags=('readonly',),
#         line=3,
#         steps=(
#           Step('Given', 'the service is running', 4),
#           Step('When', 'I GET /health', 5),
#           Step('Then', 'the response status is 200', 6),
#         ),
#       ),
#     ),
#   )
`,
            },
          ],
        },
        {
          id: 'match-steps',
          title: 'Match lines to functions with a registry',
          concepts: ['step-registry'],
          brief: `
> 🧠 **The registry is the grammar, so the ambiguity rule is yours to state.**
> Two patterns that match the same line is not a race — the second one was
> written by someone who did not know the first existed. Raise, with both
> function names, at match time.

The one mechanism to get right: **the parameter annotation decides the type, not
the pattern.** \`{status:d}\` matches digits; the \`int\` annotation is what you
converting. That keeps the signature the source of truth for what a step accepts,
and it gives you better errors than a stringly-typed table.

- ✅ \`match("the response status is 201")\` returns \`{"status": 201}\`, an \`int\`
- ✅ A line no pattern matches raises \`StepUndefined\` carrying the feature line
- ✅ \`functools.wraps\` on the decorator — without it every traceback points at
  \`register.<locals>.wrapper\` and the harness is useless when you need it
- ❌ Substring scanning (\`if "status" in text\`). It is unorderable and grows into
  a pile of checks nobody dares delete
`,
          samples: [
            {
              filename: 'herman/registry.py',
              language: 'python',
              starter: `"""Step declaration and matching. This module is the matcher."""
from __future__ import annotations

import re
from typing import Any, Callable

_STEPS: list[tuple[re.Pattern[str], Callable[..., None]]] = []


def step(pattern: str) -> Callable[[Callable[..., None]], Callable[..., None]]:
    # TODO: compile, reject duplicate patterns, append, return fn unwrapped-looking
    raise NotImplementedError


def match(text: str) -> tuple[Callable[..., None], dict[str, Any]]:
    # TODO: re.fullmatch in registration order; coerce via annotations
    raise NotImplementedError


def load_steps(package: str) -> int:
    # TODO: import every module in the package so decorators run
    raise NotImplementedError
`,
              reference: `# CONTRACT — signatures, the rule, and what must be observable.
# Implementation: code_files/herman/herman/registry.py (tag phase-1).

StepFn = Callable[..., None]


def step(pattern: str) -> Callable[[StepFn], StepFn]: ...


def match(text: str) -> tuple[StepFn, dict[str, Any]]: ...


def load_steps(package: str) -> int: ...   # returns how many steps registered


# THE RULE — the whole matching semantics, in five lines
#  - patterns are tried with re.fullmatch, in registration order
#  - named groups become keyword arguments
#  - a group's type comes from the parameter annotation, not the pattern
#  - two patterns matching one line  -> StepAmbiguous(pattern_a, pattern_b)
#  - nothing matching                -> StepUndefined(text, feature_line)


# ACCEPTANCE
#
#   @step(r"the response status is {status:d}")
#   def then_status(ctx: Context, status: int) -> None: ...
#
#   match("the response status is 201")   ->  (then_status, {"status": 201})
#   match("the response status is many")  ->  StepUndefined(...)
#
#   # :d rejected "many"; the int annotation produced an int, not "201".
#
#
#   @step(r"I GET {path}")
#   def when_get(ctx: Context, path: str) -> None: ...
#   @step(r"I GET {path}")
#   def when_get_again(ctx: Context, path: str) -> None: ...
#
#   match("I GET /health")                ->  StepAmbiguous(
#                                                 'I GET {path}',
#                                                 'I GET {path}',
#                                             )
`,
            },
          ],
        },
        {
          id: 'isolate-context',
          title: 'Run a scenario against a fresh context',
          concepts: ['scenario-isolation'],
          brief: `
> 🧠 **If a scenario only passes after another one, you have a dependency, not a
> test.** A module-level context dict passes locally and fails in CI the day
> scenario order changes — and it will change.

Fresh \`Context\` per scenario, discarded when the scenario ends. A failed step
stops its scenario (later steps are not run) but never stops the run.

Record \`duration_ms\` per step **now**, even though Phase 1 only prints a total.
Metrics in Phase 3 are impossible on a model that never stored durations — this
is the cheapest seam in the project and the most expensive one to retrofit.

- ✅ Scenario 3 cannot see \`ctx\` from scenario 2
- ✅ A failing step marks the scenario failed and skips the rest
- ✅ No \`print\`, no file writes, no \`sys.exit\` anywhere in this module
`,
          samples: [
            {
              filename: 'herman/runner.py',
              language: 'python',
              starter: `"""Execute a parsed Feature. Produces data; never reports."""
from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any


@dataclass
class Context:
    items: dict[str, Any] = field(default_factory=dict)
    response: Any = None


def run_feature(feature) -> "RunResult":
    # TODO: one fresh Context per scenario
    # TODO: match each step, call it with (ctx, **args)
    # TODO: stop the scenario on the first failure, keep going with the next
    # TODO: record duration_ms per step
    raise NotImplementedError
`,
              reference: `# CONTRACT — shapes, invariants, and the seam that Phases 3-5 depend on.
# Implementation: code_files/herman/herman/runner.py (tag phase-1).

@dataclass
class Context:
    items: dict[str, Any] = field(default_factory=dict)
    response: Any = None


@dataclass(frozen=True)
class StepResult:
    step: Step
    status: Literal["passed", "failed", "undefined"]
    duration_ms: float          # recorded from Phase 1, printed only from Phase 3
    error: BaseException | None = None


@dataclass(frozen=True)
class ScenarioResult:
    scenario: Scenario
    steps: tuple[StepResult, ...]
    # .ok  ->  every step passed


@dataclass(frozen=True)
class RunResult:
    feature: Feature
    scenarios: tuple[ScenarioResult, ...]
    # .ok  ->  every scenario passed


def run_feature(feature: Feature) -> RunResult: ...


# INVARIANTS
#  1. One fresh Context per scenario. Never shared, never module-level.
#  2. A failed step stops its scenario; the run continues with the next one.
#  3. An undefined step is a FAILURE, not a skip. A skip that looks like a pass
#     is the most expensive bug a harness can have.
#  4. Source order is preserved in the result.
#  5. This module prints nothing, writes no files, and never exits. It returns
#     data; the sinks decide what to do with it.
`,
            },
          ],
        },
        {
          id: 'report-and-exit',
          title: 'Sinks and one exit-code decision',
          concepts: ['process-boundary', 'determinism'],
          brief: `
> 🧠 **The runner must never call \`print()\`.** \`--report json:-\` writes JSON to
> stdout, so anything else writing there corrupts the format. The report is data
> with several destinations; the runner produces it, sinks consume it.

Two sinks in Phase 1 — text and JUnit — behind one interface. The list is plural
before there is more than one implementation, which is exactly when it is cheap.

Then the decision that Phase 4 depends on: **one function decides the exit code
from the result and the mode.** Gate mode fails on failure; probe mode must not
(a supervisor restarting on exit 1 turns one flaky endpoint into a crash loop).
Phase 1 only ever runs gate mode — the seam is the deliverable.

Failure output must name **both** files: the \`.feature\` line that failed and the
Python line that raised. One pointer is a puzzle; two is a fix.

- ✅ \`0\` ran and passed · \`1\` ran and failed · \`2\` could not run at all
- ✅ A sink that raises does not change the exit code — report, then decide
- ✅ No timestamps or durations inside JUnit's compared body beyond attributes
`,
          samples: [
            {
              filename: 'herman/report.py',
              language: 'python',
              starter: `"""Sinks and the exit-code decision. The edge of the program."""
from __future__ import annotations

from enum import IntEnum
from typing import TextIO


class ExitCode(IntEnum):
    OK = 0
    FAILED = 1
    USAGE = 2


def text_sink(stream: TextIO):
    # TODO: return a callable that renders RunResult to the stream
    raise NotImplementedError


def junit_sink(path: str):
    # TODO: return a callable that writes JUnit XML for CI
    raise NotImplementedError


def decide_exit(result, mode: str) -> ExitCode:
    # TODO: None -> USAGE; probe -> OK; gate -> FAILED if not result.ok
    raise NotImplementedError
`,
              reference: `# CONTRACT — the sinks, the exit decision, and the exact expected stdout.
# Implementation: code_files/herman/herman/report.py (tag phase-1).

class ExitCode(IntEnum):
    OK = 0        # ran, everything passed
    FAILED = 1    # ran, something failed  -> a RESULT, not an error
    USAGE = 2     # could not run at all   -> an ERROR, pages a different person


Sink = Callable[[RunResult], None]

def text_sink(stream: TextIO) -> Sink: ...
def junit_sink(path: str) -> Sink: ...


def decide_exit(result: RunResult | None, mode: Mode) -> ExitCode: ...


# EXPECTED STDOUT — this shape exactly, because a human reads it 50 times a day
#
#   smoke.feature
#     PASS  the service reports healthy            3 steps   12ms
#     FAIL  a session can be created and revoked   2 steps   40ms
#         features/smoke.feature:18  Then the response status is 204
#         steps/session.py:31        assert response.status_code == 204
#         AssertionError: expected 204, got 500
#
#   2 scenarios: 1 passed, 1 failed   (68ms)


# INVARIANTS
#  1. Sinks never raise into the runner. A failed sink is reported on stderr and
#     the exit code is still computed from the result.
#  2. decide_exit is a pure function of (result, mode) — no globals, no I/O.
#  3. Exit 1 and exit 2 mean different things. Collapsing them means CI cannot
#     tell "your service is broken" from "your test config is broken".
#  4. No timestamps in the compared body: two runs of the same input diff clean.
`,
            },
          ],
        },
      ],
    },
    {
      id: 'phase-2',
      index: 2,
      title: 'Structure Without a Grammar',
      subtitle: 'Background, Scenario Outline, Examples, tag filtering — without a parser',
      difficulty: 'intermediate',
      concepts: [],
      overview: phase2Md,
      tasks: [],
    },
    {
      id: 'phase-3',
      index: 3,
      title: 'Sinks',
      subtitle: 'JSON, Prometheus textfile, per-step timings — one result, many destinations',
      difficulty: 'intermediate',
      concepts: [],
      overview: phase3Md,
      tasks: [],
    },
    {
      id: 'phase-4',
      index: 4,
      title: 'Probe',
      subtitle: 'The loop: jitter, timeouts, overlap, atomic writes, last_success',
      difficulty: 'advanced',
      concepts: ['determinism'],
      overview: phase4Md,
      tasks: [],
    },
    {
      id: 'phase-5',
      index: 5,
      title: 'Prove It',
      subtitle: 'Flake rate, retries that record, CI wiring, before/after numbers',
      difficulty: 'advanced',
      concepts: ['determinism', 'flake-rate'],
      overview: phase5Md,
      tasks: [],
    },
    {
      id: 'phase-6',
      index: 6,
      title: 'Capstone — Go Port (Optional)',
      subtitle: 'Same spec, second runtime, deterministic output under concurrency',
      difficulty: 'advanced',
      concepts: [],
      overview: phase6Md,
      tasks: [],
    },
  ],
};
