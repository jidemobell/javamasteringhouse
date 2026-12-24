import type { Concept } from '../types';

import templateMethodMd from '../../content/concepts/template-method.md?raw';
import memoryManagementMd from '../../content/concepts/memory-management.md?raw';
import dsaPolicyMd from '../../content/concepts/dsa-policy.md?raw';
import raceConditionsMd from '../../content/concepts/race-conditions.md?raw';
import deadlocksMd from '../../content/concepts/deadlocks.md?raw';
import executorServiceMd from '../../content/concepts/executor-service.md?raw';
import builderPatternMd from '../../content/concepts/builder-pattern.md?raw';
import genericsWildcardsMd from '../../content/concepts/generics-wildcards.md?raw';
import healthChecksMd from '../../content/concepts/health-checks.md?raw';
import connectionPoolingMd from '../../content/concepts/connection-pooling.md?raw';
import kafkaMd from '../../content/concepts/kafka-producer-consumer.md?raw';
import provenanceMd from '../../content/concepts/provenance-and-merge.md?raw';
import testingMd from '../../content/concepts/testing.md?raw';
import specificationPatternMd from '../../content/concepts/specification-pattern.md?raw';
import agentLoopMd from '../../content/concepts/agent-loop.md?raw';
import promptSpecMd from '../../content/concepts/prompt-spec.md?raw';
import trustBoundaryMd from '../../content/concepts/trust-boundary.md?raw';
import moduleLayeringMd from '../../content/concepts/module-layering.md?raw';
import spiPluginMd from '../../content/concepts/spi-plugin.md?raw';
import viewModelSeparationMd from '../../content/concepts/view-model-separation.md?raw';
import mavenMultimoduleMd from '../../content/concepts/maven-multimodule.md?raw';
import sliSloSlaMd from '../../content/concepts/sli-slo-sla.md?raw';
import errorBudgetsMd from '../../content/concepts/error-budgets.md?raw';
import burnRateAlertsMd from '../../content/concepts/burn-rate-alerts.md?raw';
import terraformStateMd from '../../content/concepts/terraform-state.md?raw';
import goContextMd from '../../content/concepts/go-context.md?raw';
import backpressureMd from '../../content/concepts/backpressure.md?raw';
import stepRegistryMd from '../../content/concepts/step-registry.md?raw';
import scenarioIsolationMd from '../../content/concepts/scenario-isolation.md?raw';
import processBoundaryMd from '../../content/concepts/process-boundary.md?raw';
import determinismMd from '../../content/concepts/determinism.md?raw';
import flakeRateMd from '../../content/concepts/flake-rate.md?raw';
import dataProvenanceMd from '../../content/concepts/data-provenance.md?raw';
import survivorshipMd from '../../content/concepts/survivorship.md?raw';
import reconciliationLoopMd from '../../content/concepts/reconciliation-loop.md?raw';
import idempotenceMd from '../../content/concepts/idempotence.md?raw';
import immutableArtifactMd from '../../content/concepts/immutable-artifact.md?raw';
import releaseStateMd from '../../content/concepts/release-state.md?raw';
import valuesPrecedenceMd from '../../content/concepts/values-precedence.md?raw';
import driftDetectionMd from '../../content/concepts/drift-detection.md?raw';
import evaluationContractMd from '../../content/concepts/evaluation-contract.md?raw';
import tfIdfMd from '../../content/concepts/tf-idf.md?raw';
import logisticRegressionMd from '../../content/concepts/logistic-regression.md?raw';
import retrievalGroundingMd from '../../content/concepts/retrieval-grounding.md?raw';
import toolCallingMd from '../../content/concepts/tool-calling.md?raw';
import agentHandoffMd from '../../content/concepts/agent-handoff.md?raw';
import mcpProtocolMd from '../../content/concepts/mcp-protocol.md?raw';

export const concepts: Concept[] = [
  {
    id: 'template-method',
    title: 'Template Method',
    oneLiner: 'Fix the algorithm skeleton in a base class; let subclasses fill the variable step.',
    category: 'pattern',
    body: templateMethodMd,
    appearsIn: [
    ],
  },
  {
    id: 'memory-management',
    title: 'Memory Management & Heap Dump Analysis',
    oneLiner: 'Diagnose memory issues, analyze heap dumps, and write memory-aware Java code.',
    category: 'java',
    body: memoryManagementMd,
    appearsIn: [
    ],
    sourceRef: 'general-knowlegde/heap-dump-analysis.md',
  },
  {
    id: 'dsa-policy',
    title: 'DSA & Policy Management',
    oneLiner: 'Build, load, and test custom event-processing policies and adapters.',
    category: 'architecture',
    body: dsaPolicyMd,
    appearsIn: [
    ],
    sourceRef: 'general-knowlegde/dsa-policy.md',
  },
  {
    id: 'race-conditions',
    title: 'Race Conditions',
    oneLiner: 'Two threads, one field, no happens-before. Fix with atomicity, isolation, or a single mutator.',
    category: 'concurrency',
    body: raceConditionsMd,
    appearsIn: [
    ],
    sourceRef: 'general-knowlegde/race-conditions.md',
  },
  {
    id: 'deadlocks',
    title: 'Deadlocks',
    oneLiner: 'Break circular wait by always acquiring locks in a globally consistent order.',
    category: 'concurrency',
    body: deadlocksMd,
    appearsIn: [
    ],
  },
  {
    id: 'executor-service',
    title: 'ExecutorService & Thread Pools',
    oneLiner: 'Stop calling `new Thread()`. Pick a pool that matches the workload, name your threads, shut down properly.',
    category: 'concurrency',
    body: executorServiceMd,
    appearsIn: [
    ],
  },
  {
    id: 'builder-pattern',
    title: 'Builder Pattern',
    oneLiner: 'Tame constructors with 7+ parameters. Make objects immutable. Validate in build().',
    category: 'pattern',
    body: builderPatternMd,
    appearsIn: [
    ],
  },
  {
    id: 'generics-wildcards',
    title: 'Generics & Wildcards (PECS)',
    oneLiner: 'Producer Extends, Consumer Super. Bounded generics keep the contract while allowing flexibility.',
    category: 'language',
    body: genericsWildcardsMd,
    appearsIn: [
    ],
  },
  {
    id: 'health-checks',
    title: 'Health Checks (Liveness vs Readiness)',
    oneLiner: 'Liveness restarts the process; readiness pulls it from traffic. They are not the same check.',
    category: 'architecture',
    body: healthChecksMd,
    appearsIn: [
      { trackId: 'beacon', phaseId: 'phase-1', taskId: 'health-endpoints' },
      { trackId: 'drydock', phaseId: 'phase-1', taskId: 'the-first-honest-manifest' },
    ],
  },
  {
    id: 'connection-pooling',
    title: 'Connection Pooling',
    oneLiner: 'A finite, configured pool. Bigger is not better. Always close (return) the connection.',
    category: 'architecture',
    body: connectionPoolingMd,
    appearsIn: [
    ],
  },
  {
    id: 'kafka-producer-consumer',
    title: 'Kafka — Producer/Consumer Done Right',
    oneLiner: 'Idempotent producer + at-least-once consumer + idempotent downstream = pragmatic exactly-once.',
    category: 'architecture',
    body: kafkaMd,
    appearsIn: [
    ],
  },
  {
    id: 'provenance-and-merge',
    title: 'Provenance & Merge Strategies',
    oneLiner: 'Don\'t lose data — attribute it. Every field carries its source, time, and confidence.',
    category: 'architecture',
    body: provenanceMd,
    appearsIn: [
    ],
  },
  {
    id: 'testing',
    title: 'Testing — Contracts, Not Code',
    oneLiner: 'Tests freeze decisions and document behavior. Test the contract, not the implementation.',
    category: 'practice',
    body: testingMd,
    appearsIn: [
    ],
  },
  {
    id: 'specification-pattern',
    title: 'Specification Pattern',
    oneLiner: 'A host should not contain a question it can ask someone else. Lift yes/no decisions into a tiny interface.',
    category: 'pattern',
    body: specificationPatternMd,
    appearsIn: [
    ],
  },
  {
    id: 'agent-loop',
    title: 'The Agent Loop',
    oneLiner: 'Every AI tool runs the same skeleton: plan → act → verify → fix. You own the skeleton; the agent fills the steps.',
    category: 'practice',
    body: agentLoopMd,
    appearsIn: [
    ],
  },
  {
    id: 'prompt-spec',
    title: 'Prompts Are Contracts',
    oneLiner: 'A prompt is a spec, not a sentence — intent, context, constraints, and acceptance criteria.',
    category: 'practice',
    body: promptSpecMd,
    appearsIn: [
    ],
  },
  {
    id: 'trust-boundary',
    title: 'The Trust Boundary',
    oneLiner: 'The AI produces, you own. Only verified output crosses the line between cargo and yours.',
    category: 'practice',
    body: trustBoundaryMd,
    appearsIn: [
    ],
  },
  {
    id: 'module-layering',
    title: 'Module Layering & the Dependency DAG',
    oneLiner: 'Split a codebase into modules whose dependencies form a one-way DAG; expose only a small public surface.',
    category: 'architecture',
    body: moduleLayeringMd,
    appearsIn: [
      { trackId: 'guitarlab', phaseId: 'phase-1' },
      { trackId: 'guitarlab', phaseId: 'phase-2' },
    ],
    sourceRef: 'code_files/JJazzLab/',
  },
  {
    id: 'spi-plugin',
    title: 'Service Provider Interface (SPI / Plugin)',
    oneLiner: 'Register implementations via @ServiceProvider and let the container find them — no central registry to edit.',
    category: 'architecture',
    body: spiPluginMd,
    appearsIn: [
      { trackId: 'guitarlab', phaseId: 'phase-2' },
    ],
    sourceRef: 'app/InstrumentComponents/',
  },
  {
    id: 'view-model-separation',
    title: 'View/Model Separation',
    oneLiner: 'Keep the model free of UI; let the view take a model and render it.',
    category: 'architecture',
    body: viewModelSeparationMd,
    appearsIn: [
      { trackId: 'guitarlab', phaseId: 'phase-3' },
    ],
    sourceRef: 'app/CL_EditorImpl/',
  },
  {
    id: 'maven-multimodule',
    title: 'Maven Multi-Module Build',
    oneLiner: 'A parent POM orchestrates modules; mvn install puts each artifact in the local repo so siblings can use it.',
    category: 'practice',
    body: mavenMultimoduleMd,
    appearsIn: [
      { trackId: 'guitarlab', phaseId: 'phase-1' },
    ],
    sourceRef: 'code_files/JJazzLab/',
  },
  {
    id: 'sli-slo-sla',
    title: 'SLI, SLO, SLA',
    oneLiner: 'An SLI is a ratio, an SLO is a threshold on it, an SLA is that threshold with a consequence.',
    category: 'reliability',
    body: sliSloSlaMd,
    appearsIn: [
      { trackId: 'beacon', phaseId: 'phase-3', taskId: 'outcome-counter' },
      { trackId: 'beacon', phaseId: 'phase-3', taskId: 'latency-histogram' },
      { trackId: 'beacon', phaseId: 'phase-5', taskId: 'slo-document' },
      { trackId: 'beacon', phaseId: 'phase-5', taskId: 'recording-rules' },
      { trackId: 'beacon', phaseId: 'phase-5', taskId: 'promql-practice' },
    ],
  },
  {
    id: 'error-budgets',
    title: 'Error Budgets',
    oneLiner: 'The complement of the SLO: the unreliability you are allowed to spend, and what spending it changes.',
    category: 'reliability',
    body: errorBudgetsMd,
    appearsIn: [
      { trackId: 'beacon', phaseId: 'phase-5', taskId: 'slo-document' },
      { trackId: 'beacon', phaseId: 'phase-5', taskId: 'recording-rules' },
      { trackId: 'beacon', phaseId: 'phase-6', taskId: 'postmortem' },
      { trackId: 'beacon', phaseId: 'phase-6', taskId: 'budget-policy' },
    ],
  },
  {
    id: 'burn-rate-alerts',
    title: 'Burn-Rate Alerts',
    oneLiner: 'Alert on how fast the budget is being consumed, with a long window for materiality and a short one for currency.',
    category: 'reliability',
    body: burnRateAlertsMd,
    appearsIn: [
      { trackId: 'beacon', phaseId: 'phase-6', taskId: 'burn-rate-alerts' },
      { trackId: 'beacon', phaseId: 'phase-6', taskId: 'runbook' },
      { trackId: 'beacon', phaseId: 'phase-6', taskId: 'postmortem' },
    ],
  },
  {
    id: 'terraform-state',
    title: 'Terraform State & Drift',
    oneLiner: 'Plan compares your intent to recorded state, not to the world — which is why drift and manual fixes surprise people.',
    category: 'practice',
    body: terraformStateMd,
    appearsIn: [
      { trackId: 'beacon', phaseId: 'phase-4', taskId: 'first-apply' },
      { trackId: 'beacon', phaseId: 'phase-4', taskId: 'variables-outputs' },
      { trackId: 'beacon', phaseId: 'phase-4', taskId: 'drift-exercise' },
      { trackId: 'drydock', phaseId: 'phase-5' },
    ],
  },
  {
    id: 'go-context',
    title: 'context & Graceful Shutdown',
    oneLiner: 'Cancellation flows from the entry point; shut down in the order that leaves no producer writing to a closed channel.',
    category: 'concurrency',
    body: goContextMd,
    appearsIn: [
      { trackId: 'beacon', phaseId: 'phase-2', taskId: 'graceful-shutdown' },
    ],
  },
  {
    id: 'backpressure',
    title: 'Backpressure',
    oneLiner: 'Block, drop or reject — choose explicitly, bound every queue, and let the choice decide which metric tells the truth.',
    category: 'reliability',
    body: backpressureMd,
    appearsIn: [
      { trackId: 'beacon', phaseId: 'phase-2', taskId: 'worker-pool' },
      { trackId: 'beacon', phaseId: 'phase-2', taskId: 'overload-decision' },
      { trackId: 'beacon', phaseId: 'phase-3', taskId: 'queue-gauge' },
    ],
  },
  {
    id: 'step-registry',
    title: 'Step Registry',
    oneLiner: 'A registry of patterns is a grammar you can read; parse only structure, and let the decorator own meaning.',
    category: 'pattern',
    body: stepRegistryMd,
    appearsIn: [{ trackId: 'herman', phaseId: 'phase-1', taskId: 'match-steps' }],
  },
  {
    id: 'scenario-isolation',
    title: 'Scenario Isolation',
    oneLiner: 'The context is per scenario or it is not a context; if a scenario only passes after another one, you have a dependency, not a test.',
    category: 'architecture',
    body: scenarioIsolationMd,
    appearsIn: [{ trackId: 'herman', phaseId: 'phase-1', taskId: 'isolate-context' }],
  },
  {
    id: 'process-boundary',
    title: 'Process Boundary',
    oneLiner: 'Design the exit code, stderr, files and metrics before the happy path — that is the entire interface everything else trusts.',
    category: 'architecture',
    body: processBoundaryMd,
    appearsIn: [{ trackId: 'herman', phaseId: 'phase-1', taskId: 'report-and-exit' }],
  },
  {
    id: 'determinism',
    title: 'Determinism',
    oneLiner: 'Same feature file, same service state, same bytes out — concurrency may change the timing, never the order.',
    category: 'practice',
    body: determinismMd,
    appearsIn: [
      { trackId: 'herman', phaseId: 'phase-1', taskId: 'report-and-exit' },
      { trackId: 'herman', phaseId: 'phase-5' },
    ],
  },
  {
    id: 'flake-rate',
    title: 'Flake Rate',
    oneLiner: 'Measure flake per step, never let a retry erase its own evidence, and treat a green suite with a 10% flake rate as a red one.',
    category: 'reliability',
    body: flakeRateMd,
    appearsIn: [{ trackId: 'herman', phaseId: 'phase-5' }],
  },
  {
    id: 'data-provenance',
    title: 'Data Provenance',
    oneLiner: 'Every derivation drops, rescales or invents something; if you cannot name what, you are analysing testimony, not data.',
    category: 'practice',
    body: dataProvenanceMd,
    appearsIn: [
      { trackId: 'calibre', phaseId: 'phase-1', taskId: 'inventory-before-you-plot' },
      { trackId: 'calibre', phaseId: 'phase-1', taskId: 'provenance-note' },
    ],
  },
  {
    id: 'survivorship',
    title: 'Survivorship Bias',
    oneLiner: 'The data you have is a sample of something; name it, and measure what left — the missing rows are a finding, not an inconvenience.',
    category: 'practice',
    body: survivorshipMd,
    appearsIn: [
      { trackId: 'calibre', phaseId: 'phase-1', taskId: 'reconcile-the-sample' },
      { trackId: 'calibre', phaseId: 'phase-1', taskId: 'provenance-note' },
    ],
  },
  {
    id: 'reconciliation-loop',
    title: 'The Reconciliation Loop',
    oneLiner: 'A controller re-derives desired state every round; it does not remember what you did — which is why a deleted pod heals and a hand-edited Deployment does not.',
    category: 'reliability',
    body: reconciliationLoopMd,
    appearsIn: [
      { trackId: 'drydock', phaseId: 'phase-1', taskId: 'declare-the-cluster' },
      { trackId: 'drydock', phaseId: 'phase-1', taskId: 'the-first-honest-manifest' },
      { trackId: 'drydock', phaseId: 'phase-1', taskId: 'reach-it-from-the-host' },
      { trackId: 'drydock', phaseId: 'phase-5' },
    ],
  },
  {
    id: 'idempotence',
    title: 'Idempotence',
    oneLiner: 'Run it twice; the second run must report changed=0. Anything else is a script with YAML syntax.',
    category: 'practice',
    body: idempotenceMd,
    appearsIn: [
      { trackId: 'drydock', phaseId: 'phase-1', taskId: 'prove-you-can-rebuild' },
      { trackId: 'drydock', phaseId: 'phase-3' },
      { trackId: 'drydock', phaseId: 'phase-6' },
    ],
  },
  {
    id: 'immutable-artifact',
    title: 'Tags, Digests & Immutable Artifacts',
    oneLiner: 'A tag is a name someone can move; a digest is the bytes. Promotion means moving one digest, not rebuilding per environment.',
    category: 'practice',
    body: immutableArtifactMd,
    appearsIn: [
      { trackId: 'drydock', phaseId: 'phase-1', taskId: 'build-a-static-image' },
      { trackId: 'drydock', phaseId: 'phase-1', taskId: 'load-and-verify-the-image' },
      { trackId: 'drydock', phaseId: 'phase-4' },
      { trackId: 'drydock', phaseId: 'phase-6' },
    ],
  },
  {
    id: 'release-state',
    title: 'Release State',
    oneLiner: 'Helm’s revision history is a record of what it applied — not of what the cluster is running, and not of your database schema.',
    category: 'reliability',
    body: releaseStateMd,
    appearsIn: [
      { trackId: 'drydock', phaseId: 'phase-2' },
      { trackId: 'drydock', phaseId: 'phase-5' },
      { trackId: 'drydock', phaseId: 'phase-6' },
    ],
  },
  {
    id: 'values-precedence',
    title: 'Values Precedence & Rendering',
    oneLiner: 'The rendered manifest is the artifact: helm template shows the truth, --set hides it, and a committed values file is reviewable.',
    category: 'practice',
    body: valuesPrecedenceMd,
    appearsIn: [
      { trackId: 'drydock', phaseId: 'phase-2' },
      { trackId: 'drydock', phaseId: 'phase-4' },
    ],
  },
  {
    id: 'drift-detection',
    title: 'Drift Detection',
    oneLiner: 'Four ledgers keep four truths; only a controller repairs drift and only a scheduled diff finds it — write down the surfaces you do not cover.',
    category: 'reliability',
    body: driftDetectionMd,
    appearsIn: [
      { trackId: 'drydock', phaseId: 'phase-4' },
      { trackId: 'drydock', phaseId: 'phase-5' },
    ],
  },
  {
    id: 'snmp-polling',
    title: 'SNMP Polling',
    oneLiner:
      'A device with no agent answers only when asked. The poller, not the device, owns the truth.',
    category: 'reliability',
    body: `## Polling is a question, not an event

A switch does not tell you anything. Until you send a \`GET\`, it emits nothing at
all — and if the poller stops, the estate goes dark **silently**, because a device
that is not polled produces no data to notice.

That inverts the usual assumption. With a scrapeable service, absence of data is
suspicious. With a polled device, absence of data looks exactly like a quiet night
unless something watches the poller itself.

## The three verbs

| Verb | Meaning | Use |
|---|---|---|
| \`GET\` | one OID | a specific, chosen signal |
| \`WALK\` / \`GETNEXT\` | a subtree | discovery, inventory |
| \`TRAP\` | device pushes | the one push — unacknowledged, lossy |

Traps are tempting because they feel like events. They are fire-and-forget UDP: no
acknowledgement, no retry, dropped under load. **Never page on a trap.**

## OIDs are addresses

\`1.3.6.1.2.1.1.3.0\` is \`sysUpTime.0\`. The number is meaningless without the MIB
that names it. \`1.3.6.1.2.1\` is \`mib-2\`, the standard tree; vendor branches live
under \`1.3.6.1.4.1.\`

## The four signals worth polling

1. **Reachability** — \`sysUpTime.0\` *resetting* is the event, not being low
2. **Interface state** — \`ifOperStatus\`
3. **Interface errors** — \`ifInErrors\` / \`ifOutErrors\`, as a rate
4. **Environment** — temperature, PSU, fan, from vendor MIBs

The fourth is the one that predicts a dead rack, and the one most estates skip.

## Security

A community string is a plaintext password. \`public\`/\`private\` are defaults and
exist on millions of devices. SNMPv3 adds real authentication and encryption; v2c
is a boundary you accept, not a control you rely on.`,
    appearsIn: [
      { trackId: 'warden', phaseId: 'phase-1', taskId: 'first-poll' },
      { trackId: 'warden', phaseId: 'phase-4', taskId: 'exporter-vs-walk' },
    ],
  },
  {
    id: 'check-state-model',
    title: 'The Check State Model',
    oneLiner:
      'OK / WARNING / CRITICAL / UNKNOWN, two intervals, retry before notify — Nagios got this right in 2002.',
    category: 'reliability',
    body: `## The unit of monitoring is the check

A **host** has **services**. Each service is a command with thresholds, run on a
schedule, producing one of four states. That shape predates every modern alerting
system and every one of them inherited it.

| State | Exit | Means | Who acts |
|---|---|---|---|
| OK | 0 | answered, value in range | nobody |
| WARNING | 1 | answered, drifting | next morning |
| CRITICAL | 2 | answered, and it is bad | now |
| UNKNOWN | 3 | **could not determine** | monitoring owner |

## UNKNOWN is the important one

CRITICAL means *the device is unwell*. UNKNOWN means *we have lost the ability to
observe it*. A dashboard that counts only CRITICALs shows a rack of UNKNOWN checks
as calm — and that is how a blind spot becomes an outage nobody saw coming.

## Two intervals

- \`check_interval\` — how often to check normally
- \`retry_interval\` — how often to re-check when not OK

The second is what prevents a single bad sample from waking a human. Modern systems
call the same idea \`for:\` in an alert rule.

## Retry before notify, and flapping

A check oscillating CRITICAL→OK→CRITICAL is **flapping**. Suppress it rather than
page on every swing. Every alerting system re-invents this; Nagios had it in 2005.

## Inverted thresholds

Most thresholds catch "too big". The failure nobody notices is "too new": a device
with three minutes of uptime rebooted, and a green dashboard hides it. Range syntax
\`start:end\` with a trailing colon means "and above" — so \`8640000:\` alarms on
uptime *below* ten days.

## What the model cannot do

No history beyond the last state and an event log; no aggregation into "is the
estate healthy?"; and one dead switch produces one alert per dependent service.
That gap is what the exporter-and-time-series model closed.`,
    appearsIn: [
      { trackId: 'warden', phaseId: 'phase-2', taskId: 'check-snmp-thresholds' },
      { trackId: 'warden', phaseId: 'phase-3', taskId: 'count-the-storm' },
    ],
  },
  {
    id: 'evaluation-contract',
    title: 'The Evaluation Contract',
    oneLiner: 'Labels, costs, baseline, metrics, pass mark — fixed before any model exists.',
    category: 'practice',
    body: evaluationContractMd,
    appearsIn: [
      { trackId: 'signal', phaseId: 'phase-1', taskId: 'write-evaluation-contract' },
    ],
  },
  {
    id: 'tf-idf',
    title: 'TF-IDF',
    oneLiner: 'Weight every word by how often it is in this ticket × how rare it is across all tickets.',
    category: 'practice',
    body: tfIdfMd,
    appearsIn: [
      { trackId: 'signal', phaseId: 'phase-2', taskId: 'train-small-classifier' },
    ],
  },
  {
    id: 'logistic-regression',
    title: 'Logistic Regression',
    oneLiner: 'Linear scores into softmax probabilities — weights learned from labelled tickets, not hand-written.',
    category: 'practice',
    body: logisticRegressionMd,
    appearsIn: [
      { trackId: 'signal', phaseId: 'phase-2', taskId: 'train-small-classifier' },
    ],
  },
  {
    id: 'retrieval-grounding',
    title: 'Retrieval Grounding',
    oneLiner: 'Retrieve, threshold, cite — or say unknown and ask a human.',
    category: 'practice',
    body: retrievalGroundingMd,
    appearsIn: [
      { trackId: 'signal', phaseId: 'phase-3', taskId: 'retrieval-baseline' },
    ],
  },
  {
    id: 'tool-calling',
    title: 'Tool Calling',
    oneLiner: 'The model proposes; a registry validates; deterministic code executes; the trace records it.',
    category: 'architecture',
    body: toolCallingMd,
    appearsIn: [
      { trackId: 'signal', phaseId: 'phase-4', taskId: 'tool-registry' },
    ],
  },
  {
    id: 'agent-handoff',
    title: 'Agent Handoff',
    oneLiner: 'Delegation is a protocol: request, capability, result, bounds — never permission you do not own.',
    category: 'architecture',
    body: agentHandoffMd,
    appearsIn: [
      { trackId: 'relay', phaseId: 'phase-2', taskId: 'handoff-protocol' },
    ],
  },
  {
    id: 'mcp-protocol',
    title: 'Model Context Protocol (MCP)',
    oneLiner: 'A wire protocol for capability discovery: host/client, server, tools, resources — and your permissions.',
    category: 'architecture',
    body: mcpProtocolMd,
    appearsIn: [
      { trackId: 'relay', phaseId: 'phase-3', taskId: 'inspect-mcp' },
      { trackId: 'relay', phaseId: 'phase-4', taskId: 'build-mcp-server' },
    ],
  },
];

export const conceptsById: Record<string, Concept> = Object.fromEntries(
  concepts.map((c) => [c.id, c]),
);
