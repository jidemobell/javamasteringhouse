## Phase 1 — The Cluster You Can Rebuild

Every later phase assumes one thing: you can destroy this cluster and get it
back, identically, in under two minutes. Until that is true nothing here is
reproducible — and an infrastructure claim you cannot reproduce is a story, not
evidence.

### The sentence this whole track is built on

> **Ansible converges when you run it. Helm renders and applies when you run it.
> Kubernetes reconciles continuously. Only one of the three is a loop.**

That asymmetry is behind almost every "it drifted" incident you will ever be
paged for. Teams install a package manager and a config tool, then assume they
have continuous convergence. They have two well-behaved scripts and one actual
controller. Phase 5 makes you prove that, by hand, one broken object at a time.

You cannot jump to that lesson yet. First the cluster has to exist on demand.

### Where this fits

```mermaid
flowchart LR
    P1["Phase 1<br/>Rebuildable cluster"]
    P2["Phase 2<br/>Honest Helm chart"]
    P3["Phase 3<br/>Ansible: the machine"]
    P4["Phase 4<br/>Promotion by diff"]
    P5["Phase 5<br/>Who repairs drift?"]
    P6["Phase 6<br/>Pipeline + rollback"]

    P1 --> P2 --> P3 --> P4 --> P5 --> P6
    classDef active fill:#0f766e,stroke:#22d3ee,color:#e0f2fe,stroke-width:3px
    classDef todo fill:#0b1020,stroke:#334155,color:#475569
    class P1 active
    class P2,P3,P4,P5,P6 todo
```

### Why `kind`, and not a cloud cluster

| Requirement | `kind` | Managed cloud |
|---|---|---|
| Cost | €0 | billable from minute one |
| Identical API surface | yes — a real `kubeadm` control plane | yes |
| Destroy/rebuild in one command | `kind delete` / `kind create` | Terraform, minutes, billing risk |
| Teaches image distribution **without** a registry | yes, and it hurts | no — the registry is hidden |
| Works on a laptop with no account | yes | no |

The second-to-last row is the point. On a managed cluster your image magically
appears, because you pushed it to a registry the node can already reach. `kind`
has no registry by default, so you must answer the question air-gapped and
on-prem shops ask every day: **how does the binary get onto the node?**

> 🧠 **A tag is a name; a digest is a fact.** `kind load docker-image` puts a
> specific image into a node's containerd store. The Deployment asks for a
> *name*. If that name is `latest`, Kubernetes defaults `imagePullPolicy` to
> `Always`, ignores the loaded image, and tries to pull from a registry that
> does not exist here. You get `ImagePullBackOff` with nothing useful in the
> event. This is the most common first-hour failure on `kind`, and it is not a
> `kind` bug — it is the tag/policy rule doing exactly what it says.

### What Phase 1 must leave behind

- [ ] `kind/cluster.yaml` — one control plane, two workers, one port mapping
- [ ] `Dockerfile` — multi-stage, static binary, non-root, no shell
- [ ] `image/` — a ~45-line service you will not touch again
- [ ] `deploy/deployment.yaml` — pinned image, probes, requests and limits
- [ ] `deploy/service.yaml` — NodePort chosen to match the mapping
- [ ] `scripts/rebuild.sh` — delete, create, load, apply, wait, verify

The acceptance test is the last item, and it is deliberately last. Everything
above it is something you *did*. It is the only thing that proves you can do it
**again**.

### Evidence rules for this track

Every task ends with a command and an output you can paste. Not "it works" —
the actual line. In this phase the three that matter are:

```bash
kind get clusters                  # drydock
kubectl get pods -n drydock        # 2/2 Running
curl -s localhost:8080/version     # {"pod":"...","version":"0.1.0"}
```

If you cannot paste those three lines *after* a `kind delete cluster`, Phase 1
is not finished, however much YAML exists.

### The app is not the subject

You will build a 45-line HTTP service answering `/healthz`, `/readyz` and
`/version`. It is deliberately boring. In Phase 5 you will make it *fail* on
purpose to watch a controller react, and it has three endpoints only so that
liveness, readiness and identity can be broken independently.

**Do not improve it.** Every minute spent on the service is a minute not spent
on the three layers that are actually being taught.
