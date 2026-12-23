## The Night Shift

You are the only engineer on call at a small clinic network. Every alert arrives as a
short message on a shared desk: a noisy monitoring box, a worried receptionist, a
nurse who cannot save a record. You have one job: **decide what to do next** — page
someone, queue a ticket, or ask one clarifying question.

For this track you will build the desk's assistant in five steps:

1. **Problem, not model** — write the evaluation contract and a rules baseline.
2. **A small model** — learn from a synthetic ticket set and compare it with rules.
3. **Ground it** — retrieve the right runbook before answering.
4. **Give it hands** — let it call a small set of deterministic tools.
5. **Close the loop** — an agent that plans, acts, observes, verifies and knows when
   to stop or escalate.

The scenario is deliberately small. There is no production data and no paid API.
Everything runs with Python in VS Code; the model steps work with a deterministic
mock and, optionally, a small local Ollama model.

## Why start without a model

A language model is persuasive before it is correct. The only way to tell whether it
helped is to have a baseline and a fixed evaluation before it arrives. So Phase 1
forbids AI: write down the labels, the cost of each mistake, and what a dumb set of
`if` statements scores. Everything later must beat that honestly — or say why not.

## What Phase 1 delivers

- an **evaluation contract**: labels, metrics, costs, pass mark;
- a **rules baseline** scored against 40 synthetic night-shift tickets;
- a short written list of cases where rules fail and why.
