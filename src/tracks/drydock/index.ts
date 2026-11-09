import type { Track } from '../../types';

import phase1Md from '../../../content/drydock/phase-1.md?raw';
import phase2Md from '../../../content/drydock/phase-2.md?raw';
import phase3Md from '../../../content/drydock/phase-3.md?raw';
import phase4Md from '../../../content/drydock/phase-4.md?raw';
import phase5Md from '../../../content/drydock/phase-5.md?raw';
import phase6Md from '../../../content/drydock/phase-6.md?raw';

// Track — Drydock: the delivery path, and who actually repairs drift.
//
// One sentence carries the whole track: Ansible converges when you run it, Helm
// renders and applies when you run it, Kubernetes reconciles continuously — and
// only one of the three is a loop. Every phase is an experiment on that sentence.
//
// Deliberately not cloud-based. `kind` gives a real control plane for €0 and,
// because it has no registry, forces the question on-prem shops ask daily: how
// does the binary actually get onto the node?
//
// Phase 1 is written against a running cluster. Phases 2–6 are one-page stubs on
// purpose: building Phase 1 invalidates assumptions about Phase 2, and a stub
// that is honest beats a phase that is invented.

export const drydockTrack: Track = {
  id: 'drydock',
  name: 'Drydock — Delivery You Can Prove',
  tagline:
    'Kubernetes, Helm and Ansible as one spine: build a cluster you can rebuild, then break each layer by hand and see which one actually repairs it.',
  description:
    'kind + Helm + Ansible, no cloud spend. Six phases from a rebuildable cluster to a pipeline that rolls back by itself. The deliverable is not a deployment — it is the drift matrix that tells you which surface each tool owns.',
  mode: 'phased',
  phases: [
    {
      id: 'phase-1',
      index: 1,
      title: 'The Cluster You Can Rebuild',
      subtitle: 'kind from a file, a static image on the node, the first honest manifest',
      difficulty: 'intermediate',
      concepts: ['reconciliation-loop', 'immutable-artifact'],
      overview: phase1Md,
      sourceRef: 'code_files/drydock/',
      runInstructions: `\`\`\`bash
# host tooling (macOS). Docker Desktop must be running with ~4 GB of RAM.
brew install kind helm
kind version && helm version

mkdir -p drydock && cd drydock
git init
mkdir -p kind image deploy scripts
\`\`\`

> **The service is given — do not improve it.** Save this as \`image/main.go\` and
> \`image/go.mod\`, then leave it alone until Phase 5, where you break it on
> purpose. It has three endpoints so liveness, readiness and identity can fail
> independently.

\`\`\`go
// image/main.go
package main

import (
	"encoding/json"
	"log"
	"net/http"
	"os"
	"time"
)

var started = time.Now()

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	http.HandleFunc("/healthz", func(w http.ResponseWriter, _ *http.Request) {
		w.Write([]byte("ok"))
	})

	// Readiness answers "may I receive traffic?", not "am I alive?".
	http.HandleFunc("/readyz", func(w http.ResponseWriter, _ *http.Request) {
		if time.Since(started) < time.Second {
			http.Error(w, "warming up", http.StatusServiceUnavailable)
			return
		}
		w.Write([]byte("ready"))
	})

	http.HandleFunc("/version", func(w http.ResponseWriter, _ *http.Request) {
		pod, _ := os.Hostname()
		json.NewEncoder(w).Encode(map[string]string{
			"version": os.Getenv("VERSION"),
			"pod":     pod,
		})
	})

	log.Printf("listening on :%s", port)
	log.Fatal(http.ListenAndServe(":"+port, nil))
}
\`\`\`

\`\`\`bash
cd image && go mod init example.com/hello && cd ..
\`\`\`

> Accepting the whole phase:
> \`bash scripts/rebuild.sh\` then \`curl -s localhost:8080/version\`.
> If the cluster was deleted first and those still work, Phase 1 is done.`,
      tasks: [
        {
          id: 'declare-the-cluster',
          title: 'Declare the cluster, do not click it',
          concepts: ['reconciliation-loop'],
          brief: `
> 🧠 **A cluster you created by clicking is a cluster you cannot recreate.** The
> config file is not documentation *about* the cluster — it is the cluster. The
> acceptance is \`kind delete cluster\` followed by \`kind create cluster --config\`
> and everything coming back.

Write \`kind/cluster.yaml\`:

- The cluster is named \`drydock\`. That name becomes the kubectl context
  \`kind-drydock\`, which every later command in this track assumes.
- One control-plane node, two workers. One node hides every scheduling question;
  two workers make "which node is it on?" a question you can answer.
- On the control plane, map \`containerPort: 30080\` to \`hostPort: 8080\`,
  protocol TCP. Both numbers are decisions — write down why in a comment.
- Do **not** override the node image. \`kind\` pins a matched kubeadm/kubelet
  version per release; changing it is how people get a cluster whose components
  disagree.

- ✅ \`kind get clusters\` → \`drydock\`
- ✅ \`kubectl config current-context\` → \`kind-drydock\`
- ✅ \`kubectl get nodes\` → three nodes, all \`Ready\`
- ❌ \`nodes: []\` left empty and "it worked anyway" — you built the default
  single-node cluster, not this one
`,
          samples: [
            {
              filename: 'kind/cluster.yaml',
              language: 'yaml',
              starter: `# kind/cluster.yaml
kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
# TODO: name the cluster "drydock"
# TODO: one control-plane node with a port mapping 30080 → 8080
# TODO: two worker nodes
nodes: []
`,
              reference: `# kind/cluster.yaml
# The cluster is this file. Deleting it and re-running create must be enough.
kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
name: drydock
nodes:
  - role: control-plane
    extraPortMappings:
      # NodePort 30080 *inside the node* reaches 8080 *on the host*.
      # Both numbers are arbitrary; the requirement is that they agree with
      # the Service's nodePort and nothing else in the path disagrees.
      - containerPort: 30080
        hostPort: 8080
        protocol: TCP
  - role: worker
  - role: worker
`,
            },
          ],
        },
        {
          id: 'build-a-static-image',
          title: 'A runtime image with nothing in it',
          concepts: ['immutable-artifact'],
          brief: `
> 🧠 **A Dockerfile answers two different questions:** what does the build need,
> and what does the *run* need? A Go binary needs a compiler to build and a
> kernel to run. Shipping the compiler to production is 400 MB of attack surface
> that every future CVE scanner will remind you about.

Write \`image/Dockerfile\`:

- Two stages: \`golang:1.22-alpine\` to build, \`gcr.io/distroless/static-debian12:nonroot\`
  to run.
- \`CGO_ENABLED=0\`. Without it the binary links against a libc that
  \`distroless/static\` does not contain, and the container exits with a confusing
  "no such file or directory".
- \`-trimpath -ldflags="-s -w"\` — drop build paths and the symbol table.
- Run as non-root. The distroless nonroot tag already sets UID 65532; the
  manifest in the next task states it again, because the manifest is what a
  reviewer reads.
- There is **no shell** in that image. \`kubectl exec … -- sh\` will fail. That is
  the feature, not the bug — no shell means no shell to exploit.

- ✅ \`docker images drydock/hello:0.1.0\` → well under 30 MB
- ✅ \`docker run --rm -e VERSION=0.1.0 drydock/hello:0.1.0\` starts and logs the port
- ❌ \`FROM golang:1.22\` as the final stage — you shipped the compiler
- ❌ \`RUN apk add --no-cache bash\` "so I can debug" — you just re-added the shell
`,
          samples: [
            {
              filename: 'image/Dockerfile',
              language: 'dockerfile',
              starter: `FROM golang:1.22-alpine
WORKDIR /src
COPY . .
RUN go build -o /hello .
ENTRYPOINT ["/hello"]
`,
              reference: `# syntax=docker/dockerfile:1
FROM golang:1.22-alpine AS build
WORKDIR /src

# Copy the module file alone first: this layer is cached until dependencies change.
COPY go.mod ./
RUN go mod download

COPY . .
# CGO_ENABLED=0 → no libc, so distroless/static can run it.
RUN CGO_ENABLED=0 GOOS=linux go build -trimpath -ldflags="-s -w" -o /out/hello .

FROM gcr.io/distroless/static-debian12:nonroot
COPY --from=build /out/hello /hello
USER nonroot:nonroot
EXPOSE 8080
ENTRYPOINT ["/hello"]
`,
            },
          ],
        },
        {
          id: 'load-and-verify-the-image',
          title: 'Get the image onto the node, then prove it',
          concepts: ['immutable-artifact'],
          brief: `
> 🧠 **There are two image stores.** Docker's, on your laptop, and containerd's,
> inside each node. \`kind load\` is the bridge — it is what a registry does in a
> real cluster. Skip it and the kubelet tries to pull from a registry that does
> not exist, and you will spend an hour misreading \`ImagePullBackOff\` as a
> broken image.

Write \`scripts/load-image.sh\`:

- Build \`drydock/hello:0.1.0\`.
- Load it into the \`drydock\` cluster.
- **Prove it arrived**: list images in a worker node's containerd store. The
  host having the image is not evidence; the node having it is.
- containerd prints the *canonical* name, including the \`docker.io/library/\`
  prefix Docker implies, so match on the part you control.

- ✅ The worker lists \`…/drydock/hello:0.1.0\`
- ✅ \`kind load\` is fast on the second run (it skips what is already there)
- ❌ Concluding "the image is fine" from \`docker images\` alone
`,
          samples: [
            {
              filename: 'scripts/load-image.sh',
              language: 'shell',
              starter: `#!/usr/bin/env bash
set -euo pipefail

TAG=0.1.0
CLUSTER=drydock
IMAGE=drydock/hello:\$TAG

# TODO 1: build the image
# TODO 2: copy it into every node of the cluster
# TODO 3: prove it arrived — list the worker's containerd images
`,
              reference: `#!/usr/bin/env bash
set -euo pipefail

TAG=0.1.0
CLUSTER=drydock
IMAGE=drydock/hello:\$TAG

docker build -t "\$IMAGE" ./image
kind load docker-image "\$IMAGE" --name "\$CLUSTER"

# The host having the image is not evidence. The node having it is.
# containerd prints the canonical name, so match on what we control.
docker exec "\$CLUSTER-worker" ctr -n k8s.io images ls | grep -F 'drydock/hello'
`,
            },
          ],
        },
        {
          id: 'the-first-honest-manifest',
          title: 'Deployment, probes, and resources that mean something',
          concepts: ['reconciliation-loop', 'health-checks'],
          brief: `
> 🧠 **A Deployment is the unit of delivery; a Pod is not.** Delete a bare Pod
> and nothing brings it back, because no controller's desired state mentions it.
> Delete a Pod owned by a Deployment and it is recreated in seconds. Same object,
> opposite outcome — ownership is the whole difference.

Write \`deploy/deployment.yaml\`:

- Two replicas. Selector and pod-template labels must match **exactly**; the
  selector is immutable after creation.
- Image pinned to \`drydock/hello:0.1.0\` and \`imagePullPolicy: IfNotPresent\`
  written out explicitly, so the behaviour does not silently change with the tag.
- \`readinessProbe\` → \`/readyz\` every 5s. \`livenessProbe\` → \`/healthz\` every 10s.
  Two endpoints because they answer two questions.
- \`resources.requests\` **and** \`limits\`. Requests decide where the pod is
  scheduled; limits decide what happens when it misbehaves. Memory limit overrun
  is an OOM kill; CPU limit overrun is throttling.
- \`securityContext.runAsNonRoot: true\` and \`runAsUser: 65532\`.

- ✅ \`kubectl -n drydock get pods\` → \`2/2 Running\`
- ✅ \`kubectl -n drydock rollout status deploy/drydock\` completes
- ❌ \`livenessProbe\` pointed at \`/readyz\` — a dependency blip then becomes a
  restart storm, which is the most common self-inflicted outage in Kubernetes
- ❌ \`imagePullPolicy: Always\` — there is no registry here to pull from
`,
          samples: [
            {
              filename: 'deploy/deployment.yaml',
              language: 'yaml',
              starter: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: drydock
spec:
  # TODO: 2 replicas
  selector:
    matchLabels:
      app: drydock
  template:
    metadata:
      labels:
        app: drydock
    spec:
      containers:
        - name: hello
          # TODO: pin the image and state the pull policy
          image: drydock/hello:latest
          ports:
            - containerPort: 8080
          # TODO: readinessProbe /readyz, livenessProbe /healthz
          # TODO: requests and limits
`,
              reference: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: drydock
  labels:
    app: drydock
spec:
  replicas: 2
  selector:
    matchLabels:
      app: drydock
  template:
    metadata:
      labels:
        app: drydock
    spec:
      securityContext:
        runAsNonRoot: true
        runAsUser: 65532
      containers:
        - name: hello
          image: drydock/hello:0.1.0
          imagePullPolicy: IfNotPresent
          env:
            - name: VERSION
              value: "0.1.0"
          ports:
            - name: http
              containerPort: 8080
          readinessProbe:
            httpGet:
              path: /readyz
              port: http
            periodSeconds: 5
          livenessProbe:
            httpGet:
              path: /healthz
              port: http
            periodSeconds: 10
          resources:
            requests:
              cpu: 50m
              memory: 32Mi
            limits:
              memory: 64Mi
`,
            },
          ],
        },
        {
          id: 'reach-it-from-the-host',
          title: 'Three numbers that must agree',
          concepts: ['reconciliation-loop'],
          brief: `
> 🧠 **Reaching a service from your laptop is a chain of three independent
> numbers**, and a mismatch produces the same \`connection refused\` for all of
> them. kind maps host \`8080\` → node \`30080\`. The Service must use
> \`nodePort: 30080\`. The Service must forward to the container's \`8080\`.
> Any one wrong and nothing anywhere tells you which.

Write \`deploy/service.yaml\`:

- \`type: NodePort\`, \`nodePort: 30080\`, \`port: 80\`, \`targetPort: http\`.
- Target the port **by name** (\`http\`), so the number only exists in one place.
- Selector labels must equal the pod-template labels. Nothing checks this for you.

- ✅ \`kubectl -n drydock get endpoints drydock\` → two addresses
- ✅ \`curl -s localhost:8080/healthz\` → \`ok\`
- ✅ \`curl -s localhost:8080/version\` → JSON with a \`pod\` field that changes
  between calls
- ❌ Empty \`ENDPOINTS\` and a pod that is Running — that is a selector mismatch,
  not a networking problem, and it is the cause nine times in ten
`,
          samples: [
            {
              filename: 'deploy/service.yaml',
              language: 'yaml',
              starter: `apiVersion: v1
kind: Service
metadata:
  name: drydock
spec:
  # TODO: NodePort, nodePort 30080 (must match kind's extraPortMappings)
  type: ClusterIP
  selector:
    # TODO: the same labels as the pod template
    app: wrong
  ports:
    - port: 80
      # TODO: forward to the container's named port
      targetPort: 9999
`,
              reference: `apiVersion: v1
kind: Service
metadata:
  name: drydock
  labels:
    app: drydock
spec:
  # 30080 is the node-side half of kind's 8080→30080 mapping.
  type: NodePort
  selector:
    app: drydock
  ports:
    - name: http
      port: 80
      targetPort: http
      nodePort: 30080
`,
            },
          ],
        },
        {
          id: 'prove-you-can-rebuild',
          title: 'One script that destroys and reconstructs everything',
          concepts: ['idempotence'],
          brief: `
> 🧠 **An infrastructure claim you cannot reproduce is a story.** This is the
> acceptance test for the entire phase, and it is deliberately last: everything
> above it is something you did once. This is the only thing that proves you can
> do it *again*, in order, from nothing.

Write \`scripts/rebuild.sh\`:

- Destroy the cluster (tolerate "not found" — the script must run when nothing
  exists).
- Create it from \`kind/cluster.yaml\`.
- Build and load the image.
- Create the namespace \`drydock\` without failing if it exists
  (\`--dry-run=client -o yaml | kubectl apply -f -\`).
- Apply \`deploy/\`, then **wait** for the rollout rather than sleeping.
- End by printing the three evidence lines. A human pastes them; a script
  asserting nothing is a script that proves nothing.

- ✅ Run it twice in a row; the second run also ends green
- ✅ Total time under two minutes
- ✅ \`curl\` after the run returns a pod name that is not the previous one
- ❌ \`sleep 30\` instead of \`rollout status\`
- ❌ \`kind delete cluster\` with no guard, so the first run on a clean machine
  exits non-zero and the script "does not work"
`,
          samples: [
            {
              filename: 'scripts/rebuild.sh',
              language: 'shell',
              starter: `#!/usr/bin/env bash
set -euo pipefail

CLUSTER=drydock
NS=drydock
TAG=0.1.0
IMAGE=drydock/hello:\$TAG

# TODO 1: delete the cluster, tolerating "not found"
# TODO 2: create it from kind/cluster.yaml
# TODO 3: build + load the image
# TODO 4: create the namespace idempotently
# TODO 5: apply deploy/ and wait for the rollout
# TODO 6: print the three evidence lines
`,
              reference: `#!/usr/bin/env bash
set -euo pipefail

CLUSTER=drydock
NS=drydock
TAG=0.1.0
IMAGE=drydock/hello:\$TAG

echo "== destroy"
kind delete cluster --name "\$CLUSTER" || true

echo "== create"
kind create cluster --config kind/cluster.yaml

echo "== image"
docker build -t "\$IMAGE" ./image
kind load docker-image "\$IMAGE" --name "\$CLUSTER"

echo "== apply"
kubectl create namespace "\$NS" --dry-run=client -o yaml | kubectl apply -f -
kubectl -n "\$NS" apply -f deploy/
kubectl -n "\$NS" rollout status deploy/drydock --timeout=120s

echo "== verify — paste these three lines"
kind get clusters
kubectl -n "\$NS" get pods
curl -fsS localhost:8080/version
echo
`,
            },
          ],
        },
      ],
    },
    {
      id: 'phase-2',
      index: 2,
      title: 'The Smallest Chart That Is Still Honest',
      subtitle: 'Chart.yaml, values, helpers — and helm template as the only honest view',
      difficulty: 'intermediate',
      concepts: ['values-precedence', 'release-state'],
      overview: phase2Md,
      sourceRef: 'code_files/drydock/',
      tasks: [],
    },
    {
      id: 'phase-3',
      index: 3,
      title: 'The Machine Is Not the Cluster',
      subtitle: 'Ansible converges the host: idempotence proven by changed=0, not claimed',
      difficulty: 'intermediate',
      concepts: ['idempotence', 'reconciliation-loop'],
      overview: phase3Md,
      sourceRef: 'code_files/drydock/',
      tasks: [],
    },
    {
      id: 'phase-4',
      index: 4,
      title: 'Promotion Is a Diff, Not a Copy',
      subtitle: 'Same chart, same digest, environments differ only in values — enforced',
      difficulty: 'advanced',
      concepts: ['values-precedence', 'immutable-artifact', 'drift-detection'],
      overview: phase4Md,
      sourceRef: 'code_files/drydock/',
      tasks: [],
    },
    {
      id: 'phase-5',
      index: 5,
      title: 'Break It, Then See Who Fixes It',
      subtitle: 'The drift matrix: which surface each tool owns, and which ones nobody repairs',
      difficulty: 'advanced',
      concepts: ['drift-detection', 'reconciliation-loop', 'release-state'],
      overview: phase5Md,
      sourceRef: 'code_files/drydock/',
      tasks: [],
    },
    {
      id: 'phase-6',
      index: 6,
      title: 'The Pipeline That Owns the Upgrade Path',
      subtitle: 'Install, upgrade, fail, roll back — automatically, and prove it',
      difficulty: 'advanced',
      concepts: ['release-state', 'idempotence', 'immutable-artifact'],
      overview: phase6Md,
      sourceRef: 'code_files/drydock/',
      tasks: [],
    },
  ],
};
