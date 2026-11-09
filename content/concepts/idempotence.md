## Idempotence — the second run must change nothing

Idempotence is not a style preference. It is the property that makes automation
safe to **re-run**, and re-running is the only recovery mechanism most pipelines
have.

### The definition, exactly

An operation is idempotent when applying it twice has the same effect as
applying it once:

```
f(f(x)) = f(x)
```

Descriptive state ("the file exists with these contents") is idempotent.
Imperative steps ("append this line", "start the service") usually are not.

### The only test that counts

> **Run it twice. The second run must report `changed=0`.**

```bash
ansible-playbook site.yml          # RUN 1  → changed=7
ansible-playbook site.yml          # RUN 2  → changed=0   ← this is the evidence
```

Anything else is a script with YAML syntax. A playbook that reports `changed=3`
on every run cannot tell you whether the machine was already correct, so it
cannot be trusted on a schedule, in CI, or after a partial failure.

### Preview is not the same as idempotence

| Command | What it gives you |
|---|---|
| `ansible-playbook --check --diff` | a *prediction* of changes — Ansible's `plan` |
| `terraform plan -detailed-exitcode` | exit 2 means "there is a diff" |
| `helm diff upgrade` | what the release would become |
| `kubectl diff -f` | server-side diff of manifests |

A preview tells you what *would* change **now**. Idempotence is the guarantee
that a second application changes nothing. You want both; they answer different
questions.

### Where idempotence comes from, per tool

- **Ansible:** the *modules* are idempotent (`file`, `template`, `package`,
  `lineinfile` with a regexp). `command` and `shell` are **not** — they will run
  every time. Make them idempotent explicitly:
  - `creates: /path` / `removes: /path` — skip if the outcome already exists
  - `changed_when:` — declare the real condition for "this changed something"
  - `check_mode: false` — allow it to run during `--check` when it is read-only
- **Kubernetes:** `kubectl apply` is a PATCH toward your manifest, so it is
  idempotent by construction. That is the whole reason it beat `create`.
- **Helm:** `helm install` is **not** idempotent — it errors on an existing
  release. The idempotent idiom is `helm upgrade --install`.
- **Terraform:** `apply` is idempotent because state records the result; a
  second apply produces an empty plan.

### The anti-pattern to refuse

```yaml
- command: /usr/local/bin/setup.sh
  changed_when: false      # ← silences the report, does not create idempotence
```

`changed_when: false` makes the run *look* clean while re-executing the script
every time. That is not idempotence, it is a lie with good formatting. If the
script cannot be made idempotent, at least guard it (`creates:`) so it does not
run again.

### Why it matters beyond tidiness

- **Retries.** A failed pipeline re-runs the whole job. Non-idempotent steps
  corrupt on the second attempt.
- **Convergence.** Ansible's value is not "install things", it is "make the
  machine match this description, whatever it currently looks like".
- **Drift repair.** You can only converge a drifted machine if running the tool
  again is safe.
- **Trust.** A run reporting `changed=0` is proof the system was already
  correct. That is a test result; `changed=7` is just noise.

### The one-sentence takeaway

**If you cannot run it twice and get `changed=0`, you have written a script —
and a script cannot be scheduled, retried, or trusted.**
