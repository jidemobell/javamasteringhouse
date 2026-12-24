import type { Track } from '../../types';

import phase1Md from '../../../content/signal/phase-1.md?raw';
import phase2Md from '../../../content/signal/phase-2.md?raw';
import phase3Md from '../../../content/signal/phase-3.md?raw';
import phase4Md from '../../../content/signal/phase-4.md?raw';
import phase5Md from '../../../content/signal/phase-5.md?raw';

import evalStarter from '../../../content/signal/samples/phase1-eval-contract.starter.md?raw';
import evalReference from '../../../content/signal/samples/phase1-eval-contract.reference.md?raw';
import rulesStarter from '../../../content/signal/samples/phase1-rules-baseline.starter.py?raw';
import rulesReference from '../../../content/signal/samples/phase1-rules-baseline.reference.py?raw';
import classifierStarter from '../../../content/signal/samples/phase2-classifier.starter.py?raw';
import classifierReference from '../../../content/signal/samples/phase2-classifier.reference.py?raw';
import retrieveStarter from '../../../content/signal/samples/phase3-retrieval.starter.py?raw';
import retrieveReference from '../../../content/signal/samples/phase3-retrieval.reference.py?raw';
import toolsStarter from '../../../content/signal/samples/phase4-tools.starter.py?raw';
import toolsReference from '../../../content/signal/samples/phase4-tools.reference.py?raw';
import agentStarter from '../../../content/signal/samples/phase5-agent.starter.py?raw';
import agentReference from '../../../content/signal/samples/phase5-agent.reference.py?raw';

// Track — Switchboard I / Signal: The Night Shift (From Problem to Agent)
// One-person incident desk. Rules baseline -> small classifier -> retrieval ->
// deterministic tools -> an agent loop with guardrails. Local-first: every phase
// runs without a paid API; model steps work with a deterministic mock and optionally
// a small local Ollama model.

const setup = `~~~bash
mkdir -p ~/signal-lab && cd ~/signal-lab
python3 -m venv .venv && source .venv/bin/activate
python -m pip install --upgrade pip
~~~`;

export const signalTrack: Track = {
  id: 'signal',
  name: 'Signal — The Night Shift (From Problem to Agent)',
  tagline:
    'One incident desk, five escalations: rules -> classifier -> retrieval -> tools -> an agent that knows when to stop.',
  description:
    'Switchboard I. A scenario-driven path from a problem with no model to a small, traced agent with tools and guardrails. Python, VS Code, no paid API.',
  mode: 'phased',
  phases: [
    {
      id: 'phase-1',
      index: 1,
      title: 'The Problem Before the Model',
      subtitle: 'Write the evaluation contract and a rules baseline',
      difficulty: 'entry',
      concepts: ['evaluation-contract', 'determinism'],
      overview: phase1Md,
      runInstructions: `## Phase 1 setup — no venv, no packages, no model

~~~bash
# 1. Open VS Code's terminal (Terminal -> New Terminal), then:
mkdir -p ~/signal-lab && cd ~/signal-lab
~~~

Create these two files in ~/signal-lab by copying the starter code from the tasks
on the left. **The starter is visible in two places when you select a task:** under
the task brief in a copyable *Starter code* block, and preloaded in the editor pane on
the right. Click **Copy starter** and paste into a file, or copy the block by hand:

| File | From task | What it is |
|---|---|---|
| eval_contract.md | Task 1 — Write the evaluation contract | labels, costs, metrics, pass mark |
| rules_baseline.py | Task 2 — Build the rules baseline | hand-written keyword rules (the baseline) |

A **baseline** is the dumbest honest system before any model: here, keyword if-statements
that score the tickets. Later models must beat it.

~~~bash
# 3. Run your rules baseline and read accuracy + P1 recall:
python3 rules_baseline.py
~~~

The untouched starter returns P3 for every ticket, so it prints:

~~~text
accuracy=0.33  P1 recall=0.00
hard case: P3
~~~

That is expected — it is the stub floor. After you add your tickets and keyword rules,
the same script should print an accuracy, a P1 recall (aim for 1.00) and a hard case of P1.
The confusion(...) output is rows = truth, columns = predicted — see "How to read the
confusion matrix" below.`,
      tasks: [
        {
          id: 'write-evaluation-contract',
          title: 'Write the evaluation contract',
          concepts: ['evaluation-contract'],
          brief: `
> 🧠 **Concept — The Evaluation Contract**

Before any model exists, decide what "better" means: labels, cost of mistakes, baseline,
metrics, pass mark, and when the system must refuse.

Fill in **every** section. A contract without a numeric pass mark is decoration. Keep it
to one page — a stranger should be able to label new tickets from it.
`,
          samples: [
            {
              filename: 'eval_contract.md',
              language: 'markdown',
              starter: evalStarter,
              reference: evalReference,
            },
          ],
        },
        {
          id: 'rules-baseline',
          title: 'Build the rules baseline',
          concepts: ['determinism', 'evaluation-contract'],
          brief: `
**What "baseline" means:** the simplest system that is still honest — before any model.
Here that is hand-written keyword rules in plain Python.

1. Copy this starter into ~/signal-lab/rules_baseline.py.
2. Add at least 12 synthetic tickets (some easy, some awkwardly phrased) and ordered
   keyword rules.
3. Run python3 rules_baseline.py.
4. Report accuracy and **P1 recall**, then note two tickets the rules get wrong.

The untouched starter always returns P3: it prints accuracy around 0.33 and P1
recall 0.00. That is expected. No ML, no API.

The printed confusion matrix has **rows = truth, columns = predicted**; the diagonal
is correct, off-diagonal cells are mistakes. Read the P1 row: any P1s predicted P2 or
P3 are missed P1s. See "How to read the confusion matrix" in the phase overview.

If your finished rules are perfect on your ticket set, your tickets are too easy —
add one phrased like a real stressed human would write it.
`,
          samples: [
            {
              filename: 'rules_baseline.py',
              language: 'python',
              starter: rulesStarter,
              reference: rulesReference,
            },
          ],
        },
      ],
    },
    {
      id: 'phase-2',
      index: 2,
      title: 'From Rules to a Model',
      subtitle: 'A small classifier on the same labels and contract',
      difficulty: 'entry',
      concepts: ['evaluation-contract', 'tf-idf', 'logistic-regression'],
      overview: phase2Md,
      runInstructions: `${setup}

Copy the Task starter (classifier.py) into ~/signal-lab/classifier.py, then:

~~~bash
python -m pip install scikit-learn
python classifier.py
~~~`,
      tasks: [
        {
          id: 'train-small-classifier',
          title: 'Train a small classifier and compare it with rules',
          concepts: ['evaluation-contract', 'tf-idf', 'logistic-regression'],
          brief: `
Use [TF-IDF](/concepts/tf-idf) + [logistic regression](/concepts/logistic-regression)
on the same synthetic tickets. Report the confusion
matrix and macro F1 against the rules baseline.

Do not celebrate a higher accuracy. Name where the classifier fails confidently and
whether the cost is acceptable under your contract.
`,
          samples: [
            {
              filename: 'classifier.py',
              language: 'python',
              starter: classifierStarter,
              reference: classifierReference,
            },
          ],
        },
      ],
    },
    {
      id: 'phase-3',
      index: 3,
      title: 'Ground It in the Runbook',
      subtitle: 'Retrieve, threshold, cite — or say unknown',
      difficulty: 'intermediate',
      concepts: ['retrieval-grounding'],
      overview: phase3Md,
      runInstructions: `${setup}

Copy the Task starter (retrieve.py) into ~/signal-lab/retrieve.py, then:

~~~bash
python -m pip install scikit-learn
python retrieve.py
~~~`,
      tasks: [
        {
          id: 'retrieval-baseline',
          title: 'Build a retrieval baseline with an unknown threshold',
          concepts: ['retrieval-grounding'],
          brief: `
Score runbook passages against the question. Return the best id and score. If the best
score is below a fixed threshold, return UNKNOWN — do not answer.

Test at least one in-scope and one out-of-scope question. The out-of-scope answer must
be UNKNOWN.
`,
          samples: [
            {
              filename: 'retrieve.py',
              language: 'python',
              starter: retrieveStarter,
              reference: retrieveReference,
            },
          ],
        },
      ],
    },
    {
      id: 'phase-4',
      index: 4,
      title: 'Give the Model Hands',
      subtitle: 'A tool registry, schemas, permissions and a trace',
      difficulty: 'intermediate',
      concepts: ['tool-calling', 'trust-boundary'],
      overview: phase4Md,
      runInstructions: `${setup}

Copy the Task starter (tools.py) into ~/signal-lab/tools.py. This phase runs with
plain Python — no model needed.

~~~bash
python tools.py
~~~

If you want to try a local model later (optional, free, offline):

~~~bash
brew install ollama && ollama serve
ollama pull qwen2.5:3b
export OLLAMA_HOST=http://127.0.0.1:11434
~~~`,
      tasks: [
        {
          id: 'tool-registry',
          title: 'Build a tool registry that refuses unsafe calls',
          concepts: ['tool-calling', 'trust-boundary'],
          brief: `
The model may choose a tool by name and pass JSON arguments. Only deterministic code
executes it. Validate the tool name, parse arguments as JSON, enforce permissions for
mutating tools, and log a trace line.

Verify that an unknown tool and an unapproved mutation are refused.

The untouched starter returns a {'error': 'unimplemented'} dict for any call — that is
the stub floor. Replace call_tool with the registry, JSON validation and permission
check before testing real tools.
`,
          samples: [
            {
              filename: 'tools.py',
              language: 'python',
              starter: toolsStarter,
              reference: toolsReference,
            },
          ],
        },
      ],
    },
    {
      id: 'phase-5',
      index: 5,
      title: 'Close the Loop',
      subtitle: 'Plan, act, observe, verify — with limits and escalation',
      difficulty: 'advanced',
      concepts: ['agent-loop', 'tool-calling', 'trust-boundary'],
      overview: phase5Md,
      runInstructions: `${setup}

Copy the Task starter (agent.py) into ~/signal-lab/agent.py, then:

~~~bash
# Deterministic mock path needs no model:
python agent.py
~~~

Optional: swap the planner for a local Ollama model behind the same interface.`,
      tasks: [
        {
          id: 'agent-loop',
          title: 'Build the agent loop and survive a prompt injection',
          concepts: ['agent-loop', 'tool-calling', 'trust-boundary'],
          brief: `
Loop at most MAX_STEPS times: plan -> act (tool) -> observe -> update state. Stop when
the goal is met, the budget is spent, or the ticket contains an instruction that tries
to change the policy — then escalate.

Success is a readable trace: what it decided, called, observed, and why it stopped.
`,
          samples: [
            {
              filename: 'agent.py',
              language: 'python',
              starter: agentStarter,
              reference: agentReference,
            },
          ],
        },
      ],
    },
  ],
};
