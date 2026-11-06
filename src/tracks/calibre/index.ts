import type { Track } from '../../types';

import phase1Md from '../../../content/calibre/phase-1.md?raw';
import phase2Md from '../../../content/calibre/phase-2.md?raw';
import phase3Md from '../../../content/calibre/phase-3.md?raw';
import phase4Md from '../../../content/calibre/phase-4.md?raw';
import phase5Md from '../../../content/calibre/phase-5.md?raw';
import phase6Md from '../../../content/calibre/phase-6.md?raw';

// Track — Calibre: analytics as evidence.
//
// Uses the WQU Mexican real-estate dataset but reverses the usual framing. The data is
// not an input to be processed; it is a claim to be examined. Verified pathologies:
//
//   2100 raw rows -> 1736 combined = 364 dropped, and the raw files hold exactly
//   117 + 129 + 118 rows with blank coordinates. The "clean" file is the raw data
//   minus every row missing a latitude, and nothing records that decision.
//   File 2 prices are MXN; combined is USD, max 326,734 — conversion rate unknown.
//   29 distinct `state` values include 'Distrito Federal', 'Estado de México' and
//   'México' — three entities that are not three states.
//
// Thesis: a number that cannot change a decision is decoration; a number whose
// provenance you cannot defend is worse than no number.

export const calibreTrack: Track = {
  id: 'calibre',
  name: 'Calibre — Analytics as Evidence',
  tagline:
    'The dataset is not an input, it is a claim. Find the 364 rows someone deleted, then answer a question that survives the audit.',
  description:
    'Analytics for engineers who have to defend a number: provenance before statistics, distributions before means, absent data before conclusions, intervals before sentences.',
  mode: 'phased',
  phases: [
    {
      id: 'phase-1',
      index: 1,
      title: 'Is This Data What It Claims To Be?',
      subtitle: 'Question spec, inventory, the 364 missing rows, and a provenance note',
      difficulty: 'intermediate',
      concepts: ['data-provenance', 'survivorship'],
      overview: phase1Md,
      sourceRef: 'learning_projects/WQU/datalab/mexicoestate/',
      runInstructions: `\`\`\`bash
# the raw files and the combined file, side by side — never only the combined one
cd code_files/learning_projects/WQU/datalab/mexicoestate
ls -la

python3 -m venv .venv && source .venv/bin/activate
pip install pandas
\`\`\`

> Keep the three raw files. They are the only thing that can validate the combined
> one, and every exercise in Phase 1 depends on being able to see what was removed.
> No notebooks required — a script that prints facts is easier to audit than one
> that prints charts.`,
      tasks: [
        {
          id: 'write-the-question',
          title: 'Write the question before the query',
          concepts: [],
          brief: `
> 🧠 **Most wrong analyses are wrong before the data is touched.** A vague question
> cannot be answered correctly, only plausibly. The spec below is the cheapest
> artefact in analytics and the one that prevents the most wasted work.

Pick a question a person would actually pay for — "is a 120 m² apartment in Nuevo
León fairly priced at 2.1M MXN?" is a question; "explore the real-estate data" is
not.

Rules:

- **One metric**, with units. Two metrics means two analyses.
- **A threshold that changes a decision.** If no result would change what you do,
  the question is decoration.
- **A stated abandon condition.** What result would make you say the data cannot
  answer this?

- ✅ Someone could disagree with your answer
- ✅ You have written down what you would do differently at two different outcomes
- ❌ "Understand the market" — not a question, and unfalsifiable
`,
          samples: [
            {
              filename: 'analysis/question-spec.md',
              language: 'markdown',
              starter: `# Question Spec

## The question
<!-- One sentence. Falsifiable. Someone should be able to disagree with the answer. -->

## Population
<!-- Which listings count, and which are excluded. Be explicit about the excluded. -->

## Comparison
<!-- Against what baseline? A group, a previous period, or a threshold. -->

## Metric
<!-- Exactly one. Include its units. -->

## Decision rule
<!-- If the answer is A, we do Z. If it is B, we do Y. -->

## Abandon condition
<!-- What result would mean this data cannot answer the question? -->
`,
              reference: `# Question Spec — Nuevo León apartment pricing

## The question
For apartments in Nuevo León listed in this dataset, is the median price per square
metre of listings above 120 m² at least 15% lower than that of listings at or below
120 m²?

## Population
Listings in the three raw files with \`property_type == 'apartment'\`, a state resolving
to Nuevo León, a non-null \`area_m2\`, and a parseable price. **Excluded:** rows whose
price is only available in MXN and whose conversion rate is unknown — flagged, not
silently converted.

## Comparison
Apartments above 120 m² versus apartments at or below 120 m², within the same state.

## Metric
Median price per square metre, in USD/m². Median, not mean: the price distribution is
right-skewed and the mean is dominated by the tail.

## Decision rule
- **≥ 15% lower** → the size premium is weak in this segment; a buyer over 120 m² should
  negotiate down, and I would say so.
- **< 15% lower** → no actionable size effect at this sample size; I would report that
  the data does not support the premise.

## Abandon condition
If either group has fewer than 30 listings, or if the 95% bootstrap interval on the
difference includes zero, the answer is "not estimable from this sample" — and that
becomes the finding.

## Known limitation, stated up front
A price per square metre comparison across property types and states compares
composition unless controlled. This spec holds state and type fixed for that reason;
anything outside Nuevo León apartments is out of scope by construction.
`,
            },
          ],
        },
        {
          id: 'inventory-before-you-plot',
          title: 'Inventory what the file is, not what it means',
          concepts: ['data-provenance'],
          brief: `
> 🧠 **A profiler that cannot say "I do not understand this" is a machine for
> producing confidence.** The inventory must refuse to proceed on ambiguity — an
> unknown currency is a stop condition, not a detail to coerce past.

Report facts only. No statistics, no plots, no conclusions.

The traps in this specific file, all real:

- \`price_usd\` in file 1 contains strings like \`$67,965.56\`. A bare \`float()\` raises;
  \`errors='coerce'\` silently deletes rows. Both are wrong unless counted.
- File 2's price column is \`price_mxn\` — different unit, different magnitude
  (millions vs tens of thousands). The combined file is USD.
- File 3 has no \`state\`, a \`lat-lon\` string, and a pipe-delimited
  \`place_with_parent_names\`.
- Exact duplicate rows exist in all three files (2, 3 and 2 respectively).

- ✅ Every column reported with: inferred type, blanks, distinct count, min/max sample
- ✅ Unit ambiguity raised as an error, naming the file and column
- ✅ Nothing dropped, nothing coerced, nothing filled
- ❌ \`df.describe()\` as the deliverable — correct numbers, wrong question
`,
          samples: [
            {
              filename: 'analysis/inventory.py',
              language: 'python',
              starter: `"""Report what the file is. Refuse to guess what it means."""
from __future__ import annotations

import sys


class AmbiguousData(Exception):
    """Raised when a column's unit or meaning cannot be established."""


def inventory(path: str) -> dict:
    # TODO: report rows, columns, per-column type/blanks/distinct/samples
    # TODO: count exact duplicate rows
    # TODO: raise AmbiguousData for an unparseable or unit-ambiguous column
    raise NotImplementedError


if __name__ == "__main__":
    for p in sys.argv[1:]:
        print(inventory(p))
`,
              reference: `# CONTRACT — required output and the refusal rule. No implementation here.

class AmbiguousData(Exception): ...


def inventory(path: str) -> ColumnReport: ...


# REQUIRED PER COLUMN
#   name, inferred_type, blanks, distinct, and two sample values (raw, unparsed)
#
# REQUIRED PER FILE
#   row_count, column_names, exact_duplicate_row_count
#
# REFUSAL RULE — the deliverable is the refusal, not the table
#   A price column that is a string, or whose unit is not declared in the column
#   name, must raise AmbiguousData naming file and column. Do not coerce. Do not
#   guess. A profiler that silently parses '$67,965.56' has hidden the decision.


# EXPECTED SHAPE OF OUTPUT (values are what the files actually contain)
#
#   mexico-real-estate-1.csv  rows=700
#     property_type     str      blanks=0    distinct=2     ['house', 'house']
#     state             str      blanks=0    distinct=28    ['Estado de México', ...]
#     lat               float    blanks=117  distinct=528   ['19.560181', ...]
#     lon               float    blanks=117  distinct=516   ['-99.233528', ...]
#     area_m2           float    blanks=0    distinct=223   ['150.0', '186.0']
#     price_usd         MONEY    blanks=0    distinct=419   ['$67,965.56', ...]
#                                 -> AmbiguousData: unparsed currency string
#   mexico-real-estate-2.csv  rows=700
#     price_mxn         MONEY    blanks=0    distinct=324   ['1300000.0', ...]
#                                 -> AmbiguousData: MXN, conversion rate unknown
#   mexico-real-estate-3.csv  rows=700
#     place_with_parent_names ...  -> pipe-delimited hierarchy, not a state name
#     lat-lon           str      blanks=118  distinct=531   ['19.52589,-99.151703', ...]
#
# THE POINT
#   Running this should leave you unable to state a single price statistic. That is
#   the correct outcome of an honest inventory, and it is the opposite of what
#   df.describe() produces.
`,
            },
          ],
        },
        {
          id: 'reconcile-the-sample',
          title: 'Reconcile 2,100 rows into 1,736',
          concepts: ['survivorship'],
          brief: `
> 🧠 **The combined file is the raw data minus somebody's filter, and the filter was
> never logged.** Whether that filter matters is an empirical question. You can
> answer it here only because the raw files still exist.

The arithmetic, verified:

\`\`\`
700 + 700 + 700 = 2,100 raw
combined        = 1,736
difference      =   364
blank coordinates: 117 + 129 + 118 = 364
\`\`\`

Do not take that as proof — **prove it**. Identify the removed rows, then compare them
to the survivors on the columns you intend to use. If the dropped rows differ, the
combined file is a biased sample and the direction of the bias is now known.

Required output, in this order:

1. The count of rows in each raw file, and the combined count
2. Which raw rows are absent from the combined file, by the rule you believe was applied
3. A comparison of dropped versus kept rows: median \`area_m2\`, and property-type share
4. One sentence: does the drop appear selective, and on which column

- ✅ You can state exactly which filter produced 1,736
- ✅ You compare dropped to kept instead of assuming "only 17%, fine"
- ❌ Reporting the difference and stopping there — the difference alone is not a finding
`,
          samples: [
            {
              filename: 'analysis/reconcile.py',
              language: 'python',
              starter: `"""Account for every row between the raw files and the combined file."""
RAW = [
    "mexico-real-estate-1.csv",
    "mexico-real-estate-2.csv",
    "mexico-real-estate-3.csv",
]
COMBINED = "mexico-real-estate-combined.csv"


def reconcile() -> None:
    # TODO: counts per raw file and combined
    # TODO: identify the removed rows under a candidate rule, and verify the count
    # TODO: compare dropped vs kept on area_m2 and property_type
    # TODO: print one sentence on selectivity
    raise NotImplementedError
`,
              reference: `# CONTRACT — required output. The FINDING is yours to produce.

def reconcile() -> ReconciliationReport: ...


# REQUIRED OUTPUT FIELDS
#   raw_counts:    per file, 700 / 700 / 700
#   combined_count: 1736
#   missing_count:  364
#   rule:          the filter you believe was applied, stated as code
#   rule_matches:  bool — does that rule account for exactly 364 rows? If not, say so
#                  and do not proceed to the comparison.
#   comparison:    dropped vs kept -> median area_m2, property_type share
#   verdict:       one sentence on selectivity


# WHY THE VERDICT IS THE DELIVERABLE, NOT THE COUNTS
#   364 of 2100 is 17%. Almost everyone reads that as tolerable. Whether it is
#   tolerable depends entirely on whether the 364 differ from the 1736 — and that is
#   measurable, not arguable.
#
#   Note also what the rule tells you about the pipeline's author: dropping rows for
#   missing coordinates is a defensible engineering choice made for convenience, not
#   evidence of carelessness. The error is that the decision was not recorded, so
#   every downstream consumer inherits it unknowingly.


# ACCEPTANCE
#   - "rule_matches: True" with missing_count == 364 == 117 + 129 + 118
#   - a comparison table with a non-trivial difference OR an explicit statement that
#     the groups are indistinguishable on the measured columns
#   - the verdict names the column and the direction, or says "no measurable difference"


# THE TRAP
#   Do not compare dropped rows to the combined file using the raw files' raw price
#   columns — file 2 is MXN and file 1 is a formatted string. Compare on area_m2 and
#   property_type, which are already in consistent units. Choosing a contaminated
#   comparison column here would reproduce, inside your own analysis, exactly the
#   error you are investigating.
`,
            },
          ],
        },
        {
          id: 'provenance-note',
          title: 'Write the limitation before the finding',
          concepts: ['data-provenance', 'survivorship'],
          brief: `
> 🧠 **Provenance you cannot establish is a limitation to state, not a gap to hide.**
> One sentence in the report is worth more than an appendix nobody reads — and it is
> the sentence that stops you overclaiming three phases later.

The currency conversion is the case to practise on. You can *detect* it (MXN
magnitudes disappear, USD magnitudes appear, max 326,734) and you cannot
*reconstruct* it (no rate is recorded anywhere).

Two mandatory responses:

1. **Bound it.** "If the applied rate was within X–Y, the comparison holds / fails."
2. **Say it.** Named in the report, not buried.

- ✅ Every transformation listed in order: filtered, converted, renamed, joined
- ✅ The undeterminable list is explicit and short
- ✅ A statement of what population the combined file actually describes
- ❌ "Data was cleaned" — that is a claim that a decision was made, without saying which
`,
          samples: [
            {
              filename: 'analysis/PROVENANCE.md',
              language: 'markdown',
              starter: `# Provenance — <dataset>

## Source
<!-- Where each file came from, and when. -->

## Transformations, in order
<!-- filtered / converted / renamed / deduplicated / joined — each one -->

## What cannot be determined
<!-- The honest list. Conversion rates, filters, encoding choices. -->

## What population this file describes
<!-- One sentence. Fill it or the analysis has no denominator. -->

## Claims this file cannot support
<!-- Be specific and short. -->
`,
              reference: `# Provenance — Mexican real-estate listings

## Source
Three files of 700 rows each, plus one combined file of 1,736 rows. Origin: WQU data
module exercises. No upstream schema documentation accompanies them.

## Transformations, in order
1. **Filtered** — 364 rows removed between raw and combined. Rule identified as:
   rows with blank \`lat\`/\`lon\` (117 + 129 + 118). Not recorded in the combined file.
2. **Converted** — file 2 prices are MXN (magnitudes around 1.3e6); the combined file
   is USD (max 326,734). A rate was applied. **The rate is not recorded anywhere.**
3. **Renamed** — file 2's \`price_mxn\` became \`price_usd\`; file 3's \`lat-lon\` string was
   split into \`lat\` and \`lon\`.
4. **Derived** — file 3's \`place_with_parent_names\` (pipe-delimited hierarchy) was
   reduced to a \`state\` value.
5. **Not deduplicated** — exact duplicate rows remain (2 in the combined file).

## What cannot be determined
- The MXN→USD conversion rate, and whether it was constant over time or per listing.
- Whether any rows were dropped for reasons **other than** missing coordinates.
- Whether the reconciliation of \`Distrito Federal\` / \`Estado de México\` / \`México\` was
  intended, or is an artefact of the source scrape.

## What population this file describes
Properties **with usable coordinates** that appeared in the source scrape — not
Mexican real estate, and not even all listed properties in the source.

## Claims this file cannot support
- Anything about the market as a whole (the sample is coordinate-filtered).
- Anything about price in absolute terms (the conversion rate is unknown; only ratios
  within the file are defensible, and only if the rate was constant).
- Any comparison that depends on treating \`México\` and \`Estado de México\` as distinct.
`,
            },
          ],
        },
      ],
    },
    {
      id: 'phase-2',
      index: 2,
      title: 'Averages Lie First',
      subtitle: 'Skew, price per m², entity resolution, and the composition trap',
      difficulty: 'intermediate',
      concepts: [],
      overview: phase2Md,
      tasks: [],
    },
    {
      id: 'phase-3',
      index: 3,
      title: 'Absent Data',
      subtitle: 'Censoring, missingness mechanisms, and what is not in the file at all',
      difficulty: 'intermediate',
      concepts: [],
      overview: phase3Md,
      tasks: [],
    },
    {
      id: 'phase-4',
      index: 4,
      title: 'Is the Difference Real?',
      subtitle: 'Bootstrap intervals, effect size, and scanning 29 states for a winner',
      difficulty: 'intermediate',
      concepts: [],
      overview: phase4Md,
      tasks: [],
    },
    {
      id: 'phase-5',
      index: 5,
      title: 'The Report That Survives',
      subtitle: 'One page, one chart, one caveat, one decision',
      difficulty: 'intermediate',
      concepts: [],
      overview: phase5Md,
      tasks: [],
    },
    {
      id: 'phase-6',
      index: 6,
      title: 'Transfer (Optional)',
      subtitle: 'The same four habits on a dataset nobody handed you',
      difficulty: 'advanced',
      concepts: [],
      overview: phase6Md,
      tasks: [],
    },
  ],
};
