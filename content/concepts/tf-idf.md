TF-IDF (Term Frequency × Inverse Document Frequency) turns free text into numbers. Every vocabulary word gets one weight:
**high when the word is frequent in this ticket but rare across the whole
corpus** — exactly the words that tell one ticket apart from another.

```text
tf(t, d)    = times term t occurs in document d ÷ total terms in d
idf(t)      = ln(N ÷ df(t))        N  = number of documents
                                   df = documents containing t
tfidf(t, d) = tf(t, d) × idf(t)
```

The numbers below use raw `ln(N / df)`. scikit-learn's `TfidfVectorizer`
smooths idf to `ln((1 + N) / (1 + df)) + 1` and L2-normalizes each row —
same idea, slightly different numbers.

## Worked example — the 12 Night Shift tickets (N = 12)

| term | df | idf = ln(12/df) | in ticket | tf there | tf-idf |
|---|---:|---:|---|---:|---:|
| `breach` | 1 | 2.49 | #10 (4 tokens) | 1/4 = 0.250 | **0.621** |
| `toner` | 1 | 2.49 | #11 (6 tokens) | 1/6 = 0.167 | **0.414** |
| `printer` | 2 | 1.79 | #11 (6 tokens) | 1/6 = 0.167 | 0.299 |
| `down` | 2 | 1.79 | #4 (7 tokens) | 1/7 = 0.143 | 0.256 |
| `my` | 4 | 1.10 | #3 (7 tokens) | 1/7 = 0.143 | 0.157 |

Read it: `breach` and `toner` each appear in a single ticket, so they get the
biggest weights. `my` appears in four tickets, so it is discounted. That is
how a model fed TF-IDF can flag "critical security breach detected" even
though no keyword rule mentions `breach`.

```mermaid
flowchart LR
    T["ticket text"] --> TOK["tokenize:<br/>lowercase, strip punctuation"]
    TOK --> TF["term frequency:<br/>count ÷ ticket length"]
    TOK --> DF["document frequency:<br/>how many tickets contain it"]
    DF --> IDF["idf = ln(N ÷ df)"]
    TF --> W["weight = tf × idf"]
    IDF --> W
    W --> V["sparse feature vector:<br/>one weight per vocabulary word"]
```

```mermaid
flowchart TB
    subgraph R["Rules baseline: one substring per rule"]
        R1["if 'down' in text → P1"] --> RL["label"]
        R2["if 'printer' in text → P2"] --> RL
        R3["otherwise → P3"] --> RL
    end
    subgraph M["TF-IDF: every token, weighted"]
        V["vector of tf-idf weights"] --> ML["classifier → label"]
    end
```

## Vocabulary around it

- **Token / tokenization** — splitting text into units (`server`, `down`).
  Fixes the rules baseline's substring bug: `"down" in text` also matches
  `download`; a tokenizer matches whole tokens only.
- **Vocabulary** — every unique token seen in the training data. The feature
  vector has one coordinate per vocabulary word; most are 0, hence **sparse
  vector** (what `TfidfVectorizer.fit_transform()` returns as a
  **document-term matrix**, `n_tickets × n_vocab`).
- **Bag of words** — treating a ticket as an unordered multiset of tokens;
  word order is discarded.
- **N-gram** — a feature made of adjacent tokens: a unigram (`down`) or a
  bigram (`server down`, `cannot save`). Bigrams are how a phrase that only
  means P1 *together* becomes learnable.
- **Stop words** — common words optionally dropped (`the`, `is`). Be careful
  here: `my` + `forgot` + `username` is real P3 signal.
- **Stemming / lemmatization** — collapsing `setting` (#9) and `settings`
  (#12) into one token; without it they are two thinner features.

## Where it shows up

This is the feature step of the classifier in Signal Phase 2 — it replaces
the hand-written `if` checks from the rules baseline with numbers the next
concept, [Logistic Regression](/concepts/logistic-regression), can weight.
Score the result with the metrics fixed in
[The Evaluation Contract](/concepts/evaluation-contract): macro F1 is the
headline, P1 recall = 1.00 is the safety gate.
