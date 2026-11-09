## Drift detection — four ledgers, four disagreeing truths

"Drift" sounds like one problem. It is at least four, because four different
systems keep a record and none of them consult the others.

### The four ledgers

| Ledger | Written by | Detects change to | Blind to |
|---|---|---|---|
| Terraform state | `terraform apply` | infrastructure it created | anything it did not create |
| Helm release Secret | `helm install/upgrade` | objects in the release manifest | objects outside it; manual edits until next diff |
| API server objects | every writer | nothing on its own — it *is* state | node filesystem, releases |
| Node filesystem | OS, Ansible, image | files on the machine | everything above it |

A `kubectl edit` writes to the third ledger only. Helm's secret still says the
old thing, Terraform's state says the old thing, and the node knows nothing.
Nobody is lying; they are answering different questions.

### Who repairs what

| Surface | Owner | Repairs by itself? | Detectable by |
|---|---|---|---|
| Pods of a Deployment | Deployment controller | **yes**, continuously | — (it just does) |
| Deployment spec edited by hand | Helm release | no | `helm diff upgrade`, `kubectl diff` |
| Object deleted, not in any chart | nobody | **no** | a scheduled diff you wrote |
| Node package / file / binary | Ansible | no | `ansible-playbook --check` |
| Cloud resource | Terraform | no | `terraform plan -detailed-exitcode` |

Memorise the second and third rows. They are the ones that become incidents.

### The detectors, and what their exit codes mean

```bash
terraform plan -detailed-exitcode   # 0 = no drift, 2 = drift, 1 = error
helm diff upgrade drydock ./chart -f values-prod.yaml   # nonzero = drift
kubectl diff -f deploy/             # unified diff, nonzero = drift
ansible-playbook site.yml --check --diff   # "changed" = drift
```

Each one is a **pull** check: something must be scheduled to run it. That is the
gap. Controllers are push-like (always on); these are cron-like (only when
invoked). A cluster with Helm and no scheduled diff has **zero** drift detection,
even though it has a release history that looks reassuring.

### The distinction worth being precise about

> **Drift is not "someone changed something". Drift is "a ledger disagrees with
> the world, and no process is looking at that disagreement".**

Two consequences follow:

1. Adding a GitOps reconciler (Argo CD, Flux) genuinely fixes one class — it is
   a pull loop that compares git to cluster continuously.
2. Everything the reconciler does not manage — node-level state, out-of-band
   cloud resources, database schemas — is still undetected. Drift coverage is
   exactly the union of your reconcilers' scopes.

### The environment-drift check that catches real bugs

Same chart, two values files, rendered offline:

```bash
helm template drydock ./chart -f values-dev.yaml  > /tmp/dev.yaml
helm template drydock ./chart -f values-prod.yaml > /tmp/prod.yaml
diff /tmp/dev.yaml /tmp/prod.yaml
```

Every line in that diff must match an allowlist you wrote down — replicas,
resource sizes, hostnames. A line outside the allowlist means the chart is
carrying environment logic, and the two environments are not the same system.

### What to avoid

- "We use GitOps" as an answer to drift. Ask: what is *not* in the repo, and who
  diffs it?
- `helm diff` in a pipeline with no `--detailed-exitcode`-style gate; a diff that
  only prints is a diff nobody reads.
- Auto-repair (`helm upgrade` on every poll) without a diff first. That turns a
  detection problem into an outage generator.
- Treating a green `helm list` as evidence the cluster matches the chart.

### The one-sentence takeaway

**Only a controller repairs drift, and only a scheduled diff finds it — pick per
surface which one you have, and write down the ones you do not.**
