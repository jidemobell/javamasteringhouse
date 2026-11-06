## Why this track exists

The standard analytics exercise is: load a clean file, group by a column, plot the
means, draw a conclusion. It is not difficult and it is not wrong — it is just
**unanchored**. Nothing is at stake, so nothing you learn from it can be tested
against your instinct, and the habits it builds are exactly the ones that fail on
real work.

This track uses the same dataset (Mexican real-estate listings, from the WQU data
module) but reverses the framing. The data is not an input to be processed. It is a
**claim to be examined** — and in this case, a claim that turns out to be false in a
way you can prove.

### The finding that makes this a good dataset

Three raw files, 700 rows each. The combined file has 1,736 rows.

```
2100 − 1736 = 364
```

And the raw files contain exactly `117 + 129 + 118 = 364` rows with blank
coordinates.

**The "clean" file is the raw data minus every row missing a latitude.** Someone's
`dropna()` decided your sample for you, silently, and nothing in the combined file
records that decision. Every price statistic computed from it describes a slightly
different population than the one you think you are describing — and whether that
matters is an empirical question you can actually answer, because you still have the
raw files.

That is a better analytics lesson than any groupby: **the transformation between raw
and analysis is itself a source of error, and it is usually undocumented.**

There are three more in the same file:

- **Currency.** File 2 prices are in MXN (values around 1,300,000); the combined file
  is in USD with a maximum of 326,734. So a conversion happened at a rate nobody wrote
  down. Every price in your analysis inherits that rate. You cannot verify it, and you
  should say so rather than pretend otherwise.
- **Entity resolution.** The combined file has 29 distinct `state` values, including
  `Distrito Federal` *and* `Estado de México` *and* `México`. Those are not three
  comparable states. Splitting one entity into three inflates its count and dilutes
  its mean.
- **Formatting.** File 1 prices are strings like `$67,965.56`. Any naive `float()`
  fails; any coercing you write with a bare `errors='coerce'` produces silent nulls.

### What the track actually teaches

Not pandas. Not plotting. Four habits that are hard to acquire and easy to name:

1. **Profile before you compute.** Know the shape, the nulls, the units and the
   provenance of the file before any statistic exists.
2. **Distrust the summary.** Means over skewed data are dominated by outliers, and
   group comparisons are usually comparisons of composition unless you control for it.
3. **Ask what is absent.** Dropped rows, censored outcomes, unlisted properties. The
   data you have is a sample of *something* — name it.
4. **Report with uncertainty, or do not report.** "3% higher" without an interval is a
   sentence about your sample pretending to be a sentence about the world.

The thread's thesis, in one line:

> **A number that cannot change a decision is decoration — and a number whose
> provenance you cannot defend is worse than no number.**

---

## What Phase 1 delivers

The diagnostic foundation for everything after it:

- **A question specification** — population, comparison, metric, threshold, and what
  result would change your mind. Written before any analysis.
- **An inventory script** that reports what it *cannot* understand instead of silently
  coercing it: column types, unit ambiguity, null counts, duplicate counts, and a
  refusal to proceed on an unknown currency.
- **A reconciliation** of 2,100 raw rows into 1,736 combined ones, including a
  characterisation of the 364 dropped rows — are they like the kept ones, or did the
  drop change the sample?
- **A provenance note** stating what this dataset can support and what it cannot.

Four small deliverables, no models, no statistics beyond counts.

### Success, and failure

**Success:** you can state, in one sentence, what population the combined file
describes, and you can name the decision that sentence would change.

**Failure mode to watch for:** producing a beautiful `describe()` table and feeling
informed. Every number in it may be correct and the sample still be wrong. The
reconciliation exercise exists to make that difference impossible to ignore.

### Kill criterion

If the 364-row reconciliation does not change how you would describe the data, you
have not done it — you have only run it. Rerun it by hand on ten rows.
