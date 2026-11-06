## Data Provenance — every clean file is somebody's decision

A dataset does not arrive. It is produced, by a process, and that process made choices.
Provenance is the record of those choices. When the record is missing — which is most of
the time — the file is not data, it is **testimony**.

### The chain

```
raw scrape ──► filter ──► convert ──► dedupe ──► join ──► "clean.csv" ──► your analysis
              (drops)     (rescales)  (drops)    (invents)
```

Every arrow can change the population, the units, or the meaning. Only the first box is
the world; everything after it is a claim about the world. Your analysis inherits every
claim in the chain and cannot audit any of them from the output alone.

### The three questions

Before any statistic, ask all three. A "no" is not a blocker — an *unanswered* one is.

| Question | Why it changes the answer | How to check |
|---|---|---|
| **What was removed?** | The survivors are a different population | Row counts vs the raw source; null counts in raw |
| **What was transformed?** | Units, currencies, encodings, rounding | Compare distributions against raw values; look for round numbers |
| **What was inferred?** | Filled values, imputed geocodes, derived categories | Suspicious uniformity: one value dominating a column it should not |

### The unverifiable transformation

The dangerous case is a transformation you can *detect* but not *reconstruct*. A currency
conversion is the clean example: if a file of MXN prices appears in USD, you know a rate
was applied and you do not know which one. Every price in the file now depends on a number
nobody wrote down.

You cannot fix this. You can only do two things, and both are mandatory:

1. **Bound it.** "If the rate was anywhere between A and B, then this conclusion holds or
   fails." A conclusion that survives the plausible range is worth having.
2. **Say it.** One sentence in the report. Provenance you cannot establish is a limitation
   to state, not a gap to hide.

### What to record, cheaply

You do not need a data-cataloguing platform. Three lines in a README, per file:

- where it came from (source, date)
- what was done to it (each step, in order)
- what you could not determine (the honest list)

The last line is the one that saves you. Writing "conversion rate unknown" costs five
seconds and prevents an entire class of confident nonsense.

### What to avoid

- `df.dropna()` in a pipeline with no count logged. It is a silent population filter.
- `errors='coerce'` without counting what it destroyed. Coercion is deletion with better
  manners.
- Treating a combined file as the source of truth when raw files exist. The raw files are
  the only thing that can validate the combined one.
- Provenance as ceremony. If the note does not change a decision, it is decoration — same
  test as any number.

### The one-sentence takeaway

**Every derivation drops, rescales or invents something; if you cannot name what, you are
analysing testimony, not data.**
