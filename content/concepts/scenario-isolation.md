## Scenario Isolation — why the second scenario fails and the first passes

Nearly every "flaky" harness bug is really a leak. Scenario 2 sees something
scenario 1 left behind, and the ordering of your feature file silently becomes part
of your test suite's contract. This is the failure mode that makes people conclude
tests are unreliable when the tests are fine.

### The three places state lives

| Where | Isolated by | Isolation fails when |
|---|---|---|
| **Context object** — the thing passed to each step | construct fresh per scenario | you use a module-level dict |
| **Process globals** — caches, singletons, connection pools | nothing, unless you clear it | the app under test has a module-level cache |
| **The system under test** — the database, the service | your own setup/teardown, or someone else's | a scenario creates a user and never deletes it |

Only the first is the harness's job. The other two are the *reason the harness must
report them clearly*, because they are where the real bugs are.

### The mechanism

```python
@dataclass
class Context:
    """One scenario's world. Created fresh, discarded on completion."""
    items: dict[str, Any] = field(default_factory=dict)
    response: Response | None = None


def run_scenario(scenario: Scenario) -> ScenarioResult:
    ctx = Context()          # fresh, per scenario — never shared, never global
    ...
```

A per-scenario **bag of attributes with no schema** (`ctx.user_id`,
`ctx.response`) is the right amount of structure. Typed fields per step would mean
defining a god-class for every possible suite; a dict with a documented convention
is how real harnesses do it, and it costs one line.

### Where isolation actually leaks

- **Module-level `ctx = {}`.** The classic. Passes locally, fails in CI when
  scenario order changes.
- **`contextvars` with a token you never reset.** Looks isolated; leaks across
  `asyncio.Task`s created before the reset.
- **A shared HTTP client with cookies.** Session state crosses scenarios silently.
  Fresh client, or explicit cookie clearing.
- **Test data with a fixed ID.** `user/1` created in scenario 1 and reused in
  scenario 4 means scenario 4 cannot run alone — and will therefore never be run
  alone, and will therefore rot.
- **Setup that assumes a clean database.** If teardown is "the next run truncates",
  you cannot run a single scenario.

### The diagnostic that pays for itself

Run each scenario **twice in a row, in isolation** (`--tags` one scenario, twice). A
scenario that passes first and fails second has a teardown bug; one that fails first
and passes second has a setup bug. Two runs find most isolation defects that would
otherwise be found by a confused human at 2am.

### The one-sentence takeaway

**The context is per scenario or it is not a context; if a scenario only passes
after another one, you have a dependency, not a test.**
