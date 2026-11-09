## Break It, Then See Who Fixes It

This is the phase the track exists for. You have three tools that all claim to
be declarative. Now break each surface by hand and record who notices, who
repairs, and how long it takes. The output is a table — and that table is the
answer to the interview question *"how do you handle configuration drift?"*

| What you break | Who repairs it | How long |
|---|---|---|
| Delete a `Pod` | Deployment controller — recreates it | seconds |
| Delete the `Deployment` | **nobody** — Helm will not notice | forever |
| `kubectl set image` to a bad tag | **nobody** — the API server is satisfied | forever |
| `kubectl scale --replicas=5` | **nobody** — until the next `helm upgrade` | forever |
| Delete a `ConfigMap` still mounted | **nobody** — the Deployment does not own it | forever |
| Remove the loaded image from a node | **nobody in-cluster** — only Ansible | forever |
| Make `/readyz` fail | endpoints controller — removes it from the Service | seconds |

Two rows there are the whole lesson. The controller reconciles the objects it
*owns*, toward the spec in the API server — not toward your chart, and not
toward your playbook. Helm compares a release to what it recorded, and only when
you invoke it. Ansible compares a playbook to a machine, and only when you
invoke it. None of the three is looking at the other two.

Then run the rollback experiments, because they teach a second, sharper point:

- `helm rollback` restores chart + values as a **new** revision. It is
  forward-only history, and it does not undo an out-of-band `kubectl edit`.
- `kubectl rollout undo` rewinds the Deployment's own ReplicaSet history. It
  knows nothing about Helm, and the two ledgers can disagree about "the previous
  version".
- Neither one un-applies a database migration. That is the sentence to say out
  loud in a design review.

**Tasks (6):** the drift matrix as a table you fill by experiment · a
`make drift` target that breaks one thing and prints how long it took to heal ·
a `DRIFT.md` in the repo that states, per surface, the owner and the detection
mechanism · a scripted `helm diff upgrade` that reveals a hand-edit Helm cannot
see · `helm rollback` versus `kubectl rollout undo` run side by side with
`helm history` and `kubectl rollout history` captured · one honest paragraph on
what still has no owner.

> 🧠 **The correct sentence about drift is not "we use GitOps".** It is: *the
> controller reconciles only what it owns; Helm and Ansible are delivery
> mechanisms with no continuous loop; therefore the only thing that detects
> out-of-band change is a diff you run on a schedule.* Everything else is
> marketing.
