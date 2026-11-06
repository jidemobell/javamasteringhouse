## Step Registry — the matcher you already wrote

A BDD tool has two jobs that look like one: reading structure, and deciding which
of your functions a step line calls. Behave merges them into a parser. Separating
them is the single biggest size decision in a homegrown harness.

### The two designs

| | Parser owns meaning | Registry owns meaning |
|---|---|---|
| Input | `.feature` → AST → lookup | `.feature` → structure → pattern match |
| Where does `{count:d}` live | Gherkin grammar, typed parameter syntax | your decorator's regex |
| Ambiguity rule | part of the step-matching spec | "first registered pattern wins" or "raise on overlap" |
| `And` inheritance | parser remembers the previous keyword | none — `And` is just another keyword, the pattern decides |
| Size | ~1000 lines before it is useful | ~120 |
| Failure mode | dies in the parser | dies in a badly-written pattern |

The registry design is not less rigorous. It is *differently* rigorous: correctness
moves from a grammar you did not write to patterns you did, where you can read them.

### The mechanism

```python
_STEPS: list[tuple[re.Pattern[str], Callable[..., None]]] = []

def step(pattern: str) -> Callable[[F], F]:
    compiled = re.compile(pattern)

    def register(fn: F) -> F:
        for existing, _ in _STEPS:
            if existing.pattern == compiled.pattern:
                raise StepAlreadyRegistered(pattern)
        _STEPS.append((compiled, fn))
        return fn

    return register
```

Two properties matter more than the code:

- **Registration is import-time.** Importing the steps module is what populates the
  registry. Forgetting to import it is the number one "why did zero steps match"
  bug, which is why discovery (Phase 2) matters more than it looks.
- **`functools.wraps` is not optional.** Without it, every failure traceback points
  at `register.<locals>.wrapper` and the harness becomes useless exactly when you
  need it.

### Matching, and the one rule

```python
@step(r"the response status is {status:d}")
def then_status(ctx: Context, status: int) -> None:
    assert ctx.response.status_code == status, (
        f"expected {status}, got {ctx.response.status_code}"
    )
```

The matcher walks registered patterns in order, calls `re.fullmatch`, and converts
named groups using the type the *function signature* declares via
`inspect.signature(...).parameters`. That is the whole design. It gives you typed
parameters, better errors than a stringly-typed table, and it makes the signature
the source of truth for what a step accepts.

The rule worth stating out loud: **overlap is an error, not a race.** If two
patterns match the same line, the second one was written by someone who did not
know the first existed. Raise at match time with both function names.

### What to avoid

- `if "status" in text:` style matching. It scans, it is unorderable, and it degrades
  into a pile of substring checks nobody dares delete.
- Silently ignoring a step with no registered pattern. A skip that looks like a pass
  is the most expensive bug a harness can have — see Undefined Steps vs Skips.
- Letting steps import each other. Steps form a leaf layer; if two need shared logic,
  that logic belongs in the application, not the harness.

### The one-sentence takeaway

**A registry of patterns is a grammar you can read; parse only structure, and let
the decorator own meaning.**
