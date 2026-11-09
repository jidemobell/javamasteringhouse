## The Pipeline That Owns the Upgrade Path

A pipeline is not a sequence of commands that work. It is a sequence of commands
with **defined failure semantics** — and the only interesting stage is the one
that runs after a deployment has already gone wrong.

The phase ends with a Jenkinsfile (declarative) that installs, upgrades, breaks,
and rolls back on its own: build the image tagged with the git SHA, `helm lint`,
`helm template` as a gate, deploy, wait for `condition=available`, run the smoke
check against `/version` to confirm the *new* version is actually serving, then
deploy a deliberately broken release and assert that the pipeline rolls back to
the previous revision and that the previous revision is healthy again.

The artifact side matters as much as the pipeline: `helm package` the chart,
`helm repo index` a local directory, and install **by version** from that repo.
Artifactory is the enterprise version of these two commands; the concept is
"the thing you deploy is a versioned artifact you can fetch again next month",
and it is the difference between a rollback and a re-build-and-hope.

**Tasks (6):** a `Jenkinsfile` with explicit `post` failure handling ·
immutable image tags from `git rev-parse --short HEAD` · `helm package` plus a
local `helm repo index` and an install by pinned chart version · a smoke test
that asserts the *served* version, not the pod's status · an
`--atomic --timeout` rollback demonstrated by a failing upgrade · a `CHANGELOG`
of one deployment: version in, version out, duration, and the revision the
cluster ended on.

**Success is not a green build.** It is a build that goes red, rolls back by
itself, and leaves the cluster on the version it started with. Capture the log
of that run — it is the single most convincing artifact in this entire track,
and it is the difference between "I have used Helm" and "I have owned a
deployment path".
