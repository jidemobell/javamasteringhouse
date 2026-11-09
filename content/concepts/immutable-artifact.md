## Tags and digests — a name is not a fact

An image reference has two parts, and only one of them is verifiable:

```
ghcr.io/acme/hello:0.1.0@sha256:9f2c…     # both
ghcr.io/acme/hello:0.1.0                  # a mutable name
```

A **tag is a label** someone can move. A **digest is a content hash** — the same
string can only ever mean the same bytes.

### Why this is not pedantry

| Event | With tags | With digests |
|---|---|---|
| Someone re-pushes `0.1.0` | two nodes can run different code | impossible |
| Rollback to "the previous version" | re-pulls whatever the tag now says | exact bytes restored |
| Audit "what ran in prod on Tuesday?" | unanswerable | recorded |
| Cache behaves differently per node | yes | no |

The classic incident is not exotic: a rebuild of the same tag, a rolling update
that pulls on only *some* nodes, and two versions of your service behind one
load balancer. It presents as "intermittent" and takes days to find.

### Tags change the pull policy

`imagePullPolicy` defaults from the tag, which surprises everyone exactly once:

| Image reference | Default policy | Behaviour |
|---|---|---|
| `hello` (no tag) → `:latest` | `Always` | node cache ignored; registry must answer |
| `hello:0.1.0` | `IfNotPresent` | local image used if present |
| any reference with a digest | `IfNotPresent` | digest must match |

Consequence for a local `kind` cluster: `kind load docker-image` puts an image in
the node's containerd store, but if the manifest says `:latest`, the kubelet
ignores it and tries to pull from a registry you do not have. The pod sits in
`ImagePullBackOff` and the event says only "failed to pull". Pin a version, or
set the policy explicitly.

### `kind`: distribution without a registry

```bash
docker build -t drydock/hello:0.1.0 ./image
kind load docker-image drydock/hello:0.1.0 --name drydock

# prove it is genuinely on the node, not just on the host
docker exec drydock-worker ctr -n k8s.io images ls | grep drydock/hello
```

Two stores exist: Docker's (on your host) and containerd's inside each node.
`kind load` copies between them. Understanding that there are two is the whole
concept — and it is precisely the gap a registry fills in a real cluster.

### Promotion means moving one artifact

"Build once, promote the bytes" only works if the *identity* is immutable. The
same digest goes to dev and prod; only values change.

```bash
digest=$(docker inspect --format='{{index .RepoDigests 0}}' drydock/hello:0.1.0)
echo "$digest"    # drydock/hello@sha256:…
```

If your pipeline rebuilds the image per environment, you are not promoting
anything — you are shipping two artifacts that merely share a version string.

### What to avoid

- `:latest` anywhere that is not a throwaway local experiment.
- Re-tagging a published version. Publish a new one; tags are append-only in
  spirit even though no tool enforces it.
- `imagePullPolicy: Always` on a local cluster with no registry.
- Trusting `kubectl describe pod` to explain a pull failure; read the event's
  *message*, then check which store the node actually has.

### The one-sentence takeaway

**Pin the digest to know what ran; use tags for humans, digests for machines.**
