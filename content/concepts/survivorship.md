## Survivorship — you are only looking at what survived

The classic illustration: engineers asked where to reinforce aircraft, using the
distribution of bullet holes on returning planes. The holes clustered on wings and tail.
The correct answer was the opposite of the obvious one — reinforce where the planes had
**no** holes, because planes hit there did not come back.

The dataset was a sample of survivors. The absence of a case was the signal, and it was
invisible because the data only contained presences.

### The mechanical version

```python
raw      = 2_100   # three files, 700 rows each
combined = 1_736
dropped  = 364     # == 117 + 129 + 118 rows with blank coordinates
```

Nothing in the combined file says this. Anyone analysing it is describing the
**1,736 properties that happened to have coordinates** while believing they describe
Mexican real estate.

Whether that matters is a separate, answerable question — and it is answerable *only
because the raw files still exist*.

### The test

Never accept "small number of drops, shouldn't matter". Measure it:

1. Identify the rows that were removed, in the raw source.
2. Compare them to the survivors on every column you plan to use.
3. If they differ, the survivors are a biased sample, and the direction of the bias is now
   known and can be written down.

In the real-estate case, the dropped rows are the ones missing geocodes. Geocode quality
correlates with location and listing effort, which need not be independent of price. That
is a hypothesis, not a finding — step 2 is what turns it into one.

### The forms it takes

| Form | Where it bites |
|---|---|
| **Row filtering** | `dropna()`, de-duplication, outlier removal, date cut-offs |
| **Outcome censoring** | You only observe sales that completed; withdrawn listings vanish |
| **Population entry** | Only users who registered, or who stayed, appear in the logs |
| **Threshold effects** | Only items above a rating count get displayed at all |
| **Competing risk** | Users who churned before the event never generate one |

Product analytics lives on the fourth and fifth. "Average session length rose" is a
sentence about surviving sessions; users who bounced in four seconds may have been
improved out of the metric entirely.

### The discipline

For every dataset, write the sentence: **"This is a sample of ___."** If you cannot fill
the blank, you do not know what you are measuring — and any number you produce inherits
the ambiguity.

Then ask the two follow-ups:

- **Who is missing, and why did they go?**
- **Does the reason correlate with what I am measuring?**

If the answer to the second is "possibly", the honest report says so and bounds it.

### What to avoid

- Treating dropped rows as random noise. They are a selection with a cause.
- Cleaning before profiling. Once the rows are gone you cannot measure them.
- Reporting a rate without its denominator's population. "31% conversion" from which
  cohort?

### The one-sentence takeaway

**The data you have is a sample of something; name it, and measure what left — the
missing rows are a finding, not an inconvenience.**
