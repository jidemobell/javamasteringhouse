## The Smallest Chart That Is Still Honest

Helm is two things in one binary, and confusing them causes most release
incidents: a **template engine** (values in, manifests out) and a **release
ledger** (a numbered history of what you installed). `helm template` shows you
the first and nothing else. `helm install` shows you both — and only the ledger
survives the terminal.

This phase builds the smallest chart that can carry a real service: `Chart.yaml`,
`values.yaml`, `_helpers.tpl`, a Deployment, a Service. Then it makes the
rendering *inspectable*. `helm template` is the honest view of what will be
applied; `helm install --dry-run` is not, because it talks to the cluster and
can suppress or mutate output.

By the end you should be able to answer, from rendered YAML alone, exactly which
fields differ between two values files — no cluster, no memory, no `git diff`
of the chart. That skill is the entire prerequisite for Phase 4.

**Tasks (5):** `Chart.yaml` and `values.yaml` with no default that is not used ·
a `_helpers.tpl` that names things once · render two value sets with
`helm template` and diff them · `helm lint` plus a `values.schema.json` that
rejects a bad replica count · install with `--atomic --wait` and read
`helm history`.

**One thing not to do:** run `helm create` and then delete 80% of it. The
generated chart ships an ingress, an HPA, a service account and test hooks you
will never use, and you will not be able to explain the half you kept. Write
forty lines you own.
