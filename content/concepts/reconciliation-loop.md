## The reconciliation loop — desired state, observed state, forever

A Kubernetes controller is a loop, not an event handler. That one sentence
explains why deleting a pod "fixes itself" and why editing a Deployment by hand
never does.

### What the loop actually does

```
        ┌──────────────────────────────────────────────┐
        │                                              │
        ▼                                              │
  read the object  ──▶  compare spec vs status  ──▶ act ─┘
  (from a cache)        (desired vs observed)
```

Every controller — Deployment, ReplicaSet, Endpoints, your operator — does the
same five things:

1. Watch a resource type and keep a **cache** of it.
2. When anything changes, enqueue the *key* (namespace/name), not the object.
3. On dequeue, **re-read the current object from the cache**. Never trust what
   was in the queue; it may be stale.
4. Compare `spec` (what you asked for) with `status` (what it observes).
5. Act on the difference, then update `status`. The write triggers another
   round; the loop exits when spec and observed agree.

`spec` is intent. `status` is evidence. Nothing else in the object is either.

### Level-triggered, not edge-triggered

This is the property that makes it robust:

| Model | Reacts to | If an event is lost |
|---|---|---|
| Edge-triggered (callback) | the transition | the work is lost |
| Level-triggered (reconcile) | the current state, every round | the next round notices anyway |

A reconcile is *supposed* to be redundant. It is called with no knowledge of why
— only what is. That is also why reconcile functions must be safe to run twice
(see `idempotence`) and why they must not depend on ordering.

> 🧠 **The controller reconciles what it owns, toward the spec — nothing more.**
> It does not know about your chart, your playbook, or your git history. Delete a
> pod owned by a Deployment and it is recreated in seconds. Delete the Deployment
> itself and no controller is left whose *desired state* mentions it, so it stays
> gone forever. Same tool, opposite outcome, because ownership changed.

### The three tools you will use do not share this property

| Tool | Is it a loop? | What it compares | When it acts |
|---|---|---|---|
| Kubernetes controllers | **yes**, continuously | `spec` vs observed reality | always |
| Helm | no | chart+values vs its recorded release | when you invoke it |
| Ansible | no | playbook vs machine state | when you invoke it |
| Terraform | no | config vs **state file** (refreshed) | when you invoke it |

A GitOps operator (Argo CD, Flux) does not change this — it adds *another*
controller, outside the cluster, whose desired state is your git repo. That is
why GitOps genuinely repairs drift and Helm alone does not. It is a fourth
reconciler, not a better `helm upgrade`.

### What to avoid

- Writing a controller that trusts the object it dequeued instead of re-reading.
- Returning an error for "already correct" — it becomes a hot requeue loop.
- Doing slow I/O inline in reconcile; use the work queue and requeue with delay.
- Assuming ordering across objects. Two reconciles can arrive in any order.

### The one-sentence takeaway

**Kubernetes does not remember what you did, it re-derives what should be — and
that is the only reason a broken pod heals without you.**
