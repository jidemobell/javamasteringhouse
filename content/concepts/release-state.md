## Release state — Helm's history is a ledger, not the cluster

`helm install` does two unrelated things: it applies manifests, and it records a
**release**. The record is what makes `history`, `diff` and `rollback` possible —
and what makes people believe Helm is watching the cluster. It is not.

### What a release actually is

A release is identified by three things: **name + namespace + revision**. The
history lives in the release namespace as Secrets named:

```
sh.helm.release.v1.<release>.v<revision>
```

Each one stores the rendered manifest, the merged values, and the chart. That is
the whole memory.

```bash
helm history drydock -n drydock      # revisions, actions, status
helm get manifest drydock -n drydock # exactly what revision N applied
helm get values drydock -n drydock --all
```

### Rollback is forward, not backward

```bash
helm rollback drydock 2 -n drydock   # creates revision N+1 whose content = rev 2
```

Helm never deletes history, so "rollback" is a **new release** that reproduces an
older one. This matters when reading `history`: the cluster is always at the
newest revision, even when that revision is a copy of an old one.

### What rollback cannot do

| Thing that changed | Does `helm rollback` undo it? |
|---|---|
| An object the chart owns | yes — the manifest is re-applied |
| An object the chart does **not** own | no — never knew about it |
| A field edited by hand with `kubectl edit` | yes, *by coincidence*: re-applying the manifest overwrites it |
| A database migration | **no** — and this is the one that hurts |
| An image deleted from the node | no |

The migration row is the reason "we can always roll back" is a claim worth
testing before you need it. A schema change is not in the release history.

### `--atomic` versus `--wait`

- `--wait` blocks until resources are ready, then reports success or failure.
  On failure it leaves the **broken release in place**.
- `--atomic` implies `--wait`, and on failure **rolls back to the previous
  revision automatically**.

For a pipeline the default should be `--atomic --timeout 5m`; a failed deploy
that stays broken while the job reports red is the worst of both worlds.

### Two ledgers that disagree

`kubectl rollout history` is a different record entirely — the Deployment's own
ReplicaSets (`revisionHistoryLimit`, default 10). So:

```bash
helm history drydock          # release revisions
kubectl rollout history deploy/drydock   # pod-template revisions
```

They are numbered independently. `helm rollback` rewrites the pod template via a
new release; `kubectl rollout undo` rewinds the template directly and leaves Helm
believing it is on a revision it no longer matches. Mixing the two is how you get
a cluster that is on "version 7" by one ledger and "version 3" by the other.

### What to avoid

- `helm upgrade` without `--atomic` in an automated path.
- Deleting a failed release with `helm uninstall` to "clean up" — you lose the
  history you need to diagnose it.
- Assuming `helm list` reflects reality. It reflects *releases*, which is the
  thing that was applied, not the thing that is running.
- Editing release Secrets by hand.

### The one-sentence takeaway

**Helm records what it was told to apply — and the cluster is what actually
happened; when those disagree, only a diff will tell you.**
