## The Machine Is Not the Cluster

Helm can describe anything the API server accepts. It cannot install `kind`,
cannot put an image on a node, cannot pin a CLI version, cannot render a kubeconfig
for a CI runner. Those are facts about the **machine**, and they belong to
Ansible. This phase draws the line and then polices it.

The hard part is not writing a playbook. It is that Ansible will happily let you
write a script in YAML and call it automation: `command: kubectl apply -f ...`
is not idempotent, reports `changed` every single run, and quietly fights Helm
for ownership of the same objects. **A playbook whose second run says `changed=3`
is a bash script with better formatting.**

So the exercise is a *measurement*: write the playbook, run it twice, and get
`changed=0` the second time. Then make it prove itself with `--check --diff`,
which is Ansible's equivalent of `terraform plan` — a preview of intent, not an
action.

**Tasks (5):** an inventory of one `localhost` target · tool presence pinned and
idempotent (`stat` + `get_url` with `creates`, never a bare `command`) · a
cluster-lifecycle task guarded by `changed_when` so "already exists" is not a
change · a templated config file rendered from a Jinja2 template, diffed with
`--check --diff` · a `scripts/verify-idempotence.sh` that runs the playbook
twice and **fails if run 2 reports any change**.

**The boundary test, which is the real deliverable:** add one task that applies
a Kubernetes object via Ansible, then argue in writing why it does not belong
there — who owns it now, what `helm diff` will say about it, and which of the
two tools is lying. Delete the task afterwards. The lesson is the argument, not
the YAML.
