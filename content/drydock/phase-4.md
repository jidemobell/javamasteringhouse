## Promotion Is a Diff, Not a Copy

Two environments, one chart, one image digest. The only thing that may differ is
the values file. This phase turns that sentence from a policy into a build gate
that fails.

Every shortcut people take here is a way of smuggling environment differences
into structure: a separate chart per environment, a `prod` branch, or
`{{ if eq .Values.env "prod" }}` inside a template. Each one looks faster for a
week and then makes "what is running in prod?" a question nobody can answer
without a running cluster and a prayer. **Templating is structure; values are
configuration.** If prod and dev need different *shapes*, that is two charts;
if they need different *numbers*, that is two values files. Almost nothing needs
two shapes.

The gate is `helm diff upgrade` (the `helm-diff` plugin) run against the live
release, plus a script that renders both environments with
`helm template` and asserts the manifests differ only inside an allowlist of
fields you wrote down and can defend.

**Tasks (5):** `values-dev.yaml` and `values-prod.yaml` that differ in at most
three fields · a `helm template` render-diff script with an explicit allowlist ·
a CI gate that fails when a difference appears outside it · an
`imagePullPolicy`/digest rule so both environments provably run the same bytes ·
a `helm diff upgrade` run that shows a human-readable promotion before it
happens.

**The number to record:** how many fields actually differ between dev and prod.
If it is more than five, the chart is carrying environment logic it should not,
and Phase 5 will be harder than it needs to be.
