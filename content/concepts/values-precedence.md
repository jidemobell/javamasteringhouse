## Values precedence — and why `helm template` is the honest view

A Helm chart is a function: values in, manifests out. The bugs come from not
knowing which value won.

### The order, highest wins

```
  1. --set / --set-string / --set-file        ← highest
  2. -f a.yaml -f b.yaml                       ← later file wins over earlier
  3. chart's own values.yaml                   ← lowest
```

Plus, for subcharts: a parent's `values.yaml` key named after the subchart
overrides the subchart's own defaults, and **global** values are merged down to
every subchart. Chart values can also be pinned at dependency-resolution time
(`helm dependency update`), which is a fifth source of surprise.

### `--set` is a footgun in CI

```bash
helm upgrade --install drydock ./chart --set replicas=3,image.tag=0.1.0
```

That string is parsed as a mini-language, and every part of it can betray you:

| Problem | Example | Fix |
|---|---|---|
| Commas split arguments | `--set a=1,b=2` is two values | use `-f`, or escape `\,` |
| Dots are path separators | `--set image.tag=x` sets nested key | correct, but surprising |
| Everything is coerced | `--set replicas=03` → `3` | `--set-string` for strings |
| Arrays need indices | `--set ports[0]=80` | use a values file |
| No review | invisible in the diff | a committed `values-<env>.yaml` is reviewable |

A values file in git is **reviewable**. A `--set` flag in a CI job definition is
not, and it is where production configuration silently lives in most teams that
say "we have no config drift".

### Render, then read it

```bash
helm template drydock ./chart -f values-prod.yaml            # the whole truth
helm template drydock ./chart -f values-prod.yaml --show-only templates/deployment.yaml
helm template drydock ./chart -f a.yaml -f b.yaml | grep -n "replicas:"
```

`helm template` needs no cluster, no credentials and no network. It is the only
view that shows **exactly** what would be applied.

`helm install --dry-run` is *not* the same thing: it contacts the cluster, can be
affected by existing objects and capabilities, and adds release bookkeeping noise
to the output. Good for checking whether it would be accepted; bad for reviewing
what it says.

### Two guards that catch most mistakes

- `required` and `fail` in templates — refuse to render rather than emit a
  half-configured object:

  ```yaml
  image: {{ required "image.digest is mandatory" .Values.image.digest }}
  ```

- `values.schema.json` — a JSON Schema beside `values.yaml`. `helm lint` and
  `helm install` validate against it, so `replicas: "three"` fails **before**
  anything is sent to the cluster.

### The gate that makes promotion safe

Render every environment and assert the differences are exactly the ones you
intended:

```bash
helm template drydock ./chart -f values-dev.yaml  > /tmp/dev.yaml
helm template drydock ./chart -f values-prod.yaml > /tmp/prod.yaml
diff /tmp/dev.yaml /tmp/prod.yaml | grep '^[<>]'   # every line must be justifiable
```

If that diff contains a structural change — a different probe, a different
service type, a missing annotation — then the chart is carrying environment
logic and Phase 4's promise is already broken.

### What to avoid

- `{{ if eq .Values.env "prod" }}` inside a template. Environment logic in
  *structure* means you are testing two different systems and calling it one.
- Defaults in `values.yaml` that nothing uses. Every unused default is a claim
  the chart makes about itself that is false.
- Reading `helm get values` without `--all` and believing it is the full input.
- Secrets in values files. They belong in a Secret object, referenced by name.

### The one-sentence takeaway

**The rendered manifest is the artifact — so render it, diff it, and make the
values file the only place environments are allowed to differ.**
