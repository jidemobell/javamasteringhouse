import type { Track } from '../../types';

import phase1Md from '../../../content/warden/phase-1.md?raw';
import phase2Md from '../../../content/warden/phase-2.md?raw';
import phase3Md from '../../../content/warden/phase-3.md?raw';
import phase4Md from '../../../content/warden/phase-4.md?raw';

// Track — Warden: the estate you can only see by polling.
//
// Beacon measures a service that wants to be measured: it exposes /metrics and
// someone scrapes it. Warden is the opposite subject. A switch has no endpoint, no
// agent, and no opinion — it answers a question or it does not answer at all.
//
// The arc is deliberately historical, because the *state model* outlived the tool:
//   Phase 1  poll the device        (SNMP: GET, WALK, OIDs, community strings)
//   Phase 2  Nagios                 (host/service, four states, two intervals)
//   Phase 3  what Nagios cannot do  (sprawl, no history, no aggregation, storms)
//   Phase 4  exporter + Prometheus  (same signal, labelled time series)
//
// Phases 3 and 4 are honest stubs: building Phase 1 invalidates guesses about them.
// Everything runs locally in Docker. No cloud, no spend, no vendor account.

export const wardenTrack: Track = {
  id: 'warden',
  name: 'Warden — The Estate You Can Only Poll',
  tagline:
    'Monitor devices that have no agent: SNMP, then Nagios, then the same signals through an exporter — and learn why the second pipeline won.',
  description:
    'Network device monitoring, from the physical signal up. A switch, a port, a PSU, a temperature sensor. SNMP polling, Nagios check states, and the export path that replaced per-check configuration with labelled time series.',
  mode: 'phased',
  phases: [
    {
      id: 'phase-1',
      index: 1,
      title: 'The Device That Answers',
      subtitle: 'SNMP, OIDs, walking a subtree, and the four signals worth polling',
      difficulty: 'intermediate',
      concepts: ['snmp-polling', 'health-checks'],
      overview: phase1Md,
      runInstructions: `\`\`\`bash
# a device that answers SNMP, locally — no hardware required
docker run -d --name snmp-target -p 161:161/udp polinux/snmpd

# client tools (skip if snmpget is already present)
brew install net-snmp          # macOS
# apt-get install snmp         # debian/ubuntu

# prove the device answers at all
snmpget -v2c -c public localhost 1.3.6.1.2.1.1.5.0
snmpget -v2c -c public localhost 1.3.6.1.2.1.1.3.0

# and see how much it will tell you
snmpwalk -v2c -c public localhost 1.3.6.1.2.1.1
\`\`\`

> The container is a stand-in for a switch: same protocol, same OID tree, same
> silence when nothing asks. Everything here works identically against real kit.`,
      tasks: [
        {
          id: 'first-poll',
          title: 'Ask the device one question',
          concepts: ['snmp-polling'],
          brief: `
> 🧠 **Polling is a question, not an event.** Nothing arrives on its own. If the
> monitoring system stops asking, the estate goes dark — and it goes dark silently,
> because a device that is not polled emits nothing at all.

Get three facts out of the target, by OID:

- \`sysName.0\` — \`1.3.6.1.2.1.1.5.0\`
- \`sysUpTime.0\` — \`1.3.6.1.2.1.1.3.0\` (hundredths of a second)
- \`sysDescr.0\` — \`1.3.6.1.2.1.1.1.0\`

Then answer, in a sentence: **how would you tell, from uptime alone, that a device
rebooted overnight?**

- ✅ \`snmpget -v2c -c public <host> <oid>\` returns \`Timeticks: (1234) 0:00:12.34\`
- ✅ You can explain why \`sysUpTime\` resetting is an event and a low value is not
- ❌ \`snmpwalk .1\` and treating the output as monitoring — discovery is not alerting
`,
          samples: [
            {
              filename: 'poll.sh',
              language: 'shell',
              starter: `#!/usr/bin/env bash
# Poll one device and print the three facts this phase cares about.
set -euo pipefail

HOST="\${1:-localhost}"
COMMUNITY="\${2:-public}"

# TODO: sysName.0
# TODO: sysUpTime.0
# TODO: sysDescr.0
`,
              reference: `#!/usr/bin/env bash
# Poll one device and print the three facts this phase cares about.
set -euo pipefail

HOST="\${1:-localhost}"
COMMUNITY="\${2:-public}"

snmpget -v2c -c "$COMMUNITY" -On "$HOST" 1.3.6.1.2.1.1.5.0
snmpget -v2c -c "$COMMUNITY" -On "$HOST" 1.3.6.1.2.1.1.3.0
snmpget -v2c -c "$COMMUNITY" -On "$HOST" 1.3.6.1.2.1.1.1.0

# sysUpTime.0 is hundredths of a second. A value that RESET is the event —
# not a value that is low. A device up for two hours may be new, or may have
# just rebooted. Only a stored history can tell the two apart.
`,
            },
          ],
        },
        {
          id: 'pick-four-signals',
          title: 'Pick four signals, and refuse the rest',
          concepts: ['snmp-polling'],
          brief: `
> 🧠 **A device will tell you thousands of things. Almost none of them should wake
> anyone.** The discipline of this phase is subtraction.

From the walk output, choose exactly four signals and write one line each saying
what a human would do about it:

| Signal | OID | A human does |
|---|---|---|
| reachability | \`sysUpTime.0\` | declares the device rebooted |
| interface state | \`ifOperStatus\` | checks the patch lead |
| interface errors | \`ifInErrors\` | replaces a cable or a transceiver |
| environment | vendor MIB | walks to the rack |

- ✅ Each of your four has an action attached to it
- ✅ You rejected \`sysDescr\` (it never changes) and ARP tables (they always change)
- ❌ Polling all of \`ifTable\` because it was in the walk output
`,
          samples: [
            {
              filename: 'signals.md',
              language: 'markdown',
              starter: `# The four signals

| Signal | OID | Threshold | A human does |
|---|---|---|---|
|  |  |  |  |
|  |  |  |  |
|  |  |  |  |
|  |  |  |  |

## What I deliberately did not poll, and why

- 
`,
              reference: `# The four signals

| Signal | OID | Threshold | A human does |
|---|---|---|---|
| reachability | 1.3.6.1.2.1.1.3.0 | uptime < 10 days = alarm | checks the reboot reason log |
| interface state | 1.3.6.1.2.1.2.2.1.8.<port> | != 1 | checks the patch lead / SFP |
| interface errors | 1.3.6.1.2.1.2.2.1.14.<port> | rising over 1h | replaces cable or transceiver |
| environment | vendor MIB | vendor threshold | walks to the rack |

## What I deliberately did not poll, and why

- \`sysDescr.0\` — it never changes; it is inventory, not health.
- \`ifTable\` in full — 24 ports × 20 columns of numbers nobody reads.
- ARP / MAC tables — always changing by design. Alerting on them is alerting on traffic.
- Anything I would only look at after a human already suspected a problem.
`,
            },
          ],
        },
      ],
    },
    {
      id: 'phase-2',
      index: 2,
      title: 'Nagios, the Honest Answer of Its Era',
      subtitle: 'check_snmp, the four states, two intervals, retry before notify',
      difficulty: 'intermediate',
      concepts: ['check-state-model', 'health-checks'],
      overview: phase2Md,
      runInstructions: `\`\`\`bash
# the plugin suite contains check_snmp, check_tcp, check_ping
brew install monitoring-plugins        # macOS
# apt-get install monitoring-plugins   # debian/ubuntu

# port 24 up?
check_snmp -H localhost -C public -P 2c \\
  -o 1.3.6.1.2.1.2.2.1.8.1 -l "uplink" -s 1

# uptime under ~10 days is suspicious
check_snmp -H localhost -C public -P 2c \\
  -o 1.3.6.1.2.1.1.3.0 -w 8640000: -c 360000: -l sysUpTime

echo "exit: $?"      # 0 OK · 1 WARN · 2 CRIT · 3 UNKNOWN
\`\`\`

> You do not need a Nagios server to learn the model. The plugin exit-code contract
> is the model — a server is just a scheduler around it.`,
      tasks: [
        {
          id: 'check-snmp-thresholds',
          title: 'Write a check with an inverted range',
          concepts: ['check-state-model'],
          brief: `
> 🧠 **Most thresholds catch "too big". The one that catches the failure nobody
> notices is "too new".** A device that rebooted at 03:14 has a *low* uptime, and a
> green dashboard.

Wrap \`check_snmp\` so that:

- WARNING when uptime is below **10 days**
- CRITICAL when uptime is below **1 hour**

Nagios range syntax is \`[!]start:end\`. A trailing colon means "to infinity", so
\`8640000:\` means *8,640,000 and above*. Values outside the range trigger.

- ✅ \`-w 8640000: -c 360000:\` — outside-range, not above-threshold
- ✅ You can say out loud what \`3\` (UNKNOWN) means to an on-call engineer
- ❌ \`-c\` with no \`-w\` — WARN and CRIT fire together, so there is no early warning
`,
          samples: [
            {
              filename: 'check-uptime.sh',
              language: 'shell',
              starter: `#!/usr/bin/env bash
# Uptime check for a network device. Exit code IS the API.
set -euo pipefail

HOST="\${1:-localhost}"

# TODO: call check_snmp for sysUpTime.0 (1.3.6.1.2.1.1.3.0)
# TODO: WARN below 10 days, CRIT below 1 hour
# TODO: pass the exit code through unchanged
`,
              reference: `#!/usr/bin/env bash
# Uptime check for a network device. Exit code IS the API.
set -euo pipefail

HOST="\${1:-localhost}"

# 10 days = 864000 s = 8,640,000 hundredths
# 1 hour  = 3600 s  =   360,000 hundredths
exec check_snmp \\
  -H "$HOST" -C public -P 2c \\
  -o 1.3.6.1.2.1.1.3.0 \\
  -w 8640000: -c 360000: \\
  -l sysUpTime

# The trailing colon inverts the sense: outside the range is bad.
# A device up for 3 minutes is not healthy — it is brand new, or it just died
# and came back, and in a stable estate the second is far more likely.
`,
            },
          ],
        },
        {
          id: 'state-model-writeup',
          title: 'Say what UNKNOWN means, in one paragraph',
          concepts: ['check-state-model'],
          brief: `
> 🧠 **\`UNKNOWN\` is the state that separates a monitoring engineer from someone who
> installed monitoring.** It means the check *could not determine* an answer — the
> device timed out, the plugin was missing, the OID moved.

Write the on-call meaning of all four states, and what you would do about each.

- ✅ \`UNKNOWN\` is routed to the monitoring owner, not the network engineer
- ✅ You distinguish "the device is broken" from "we cannot see the device"
- ❌ Treating \`UNKNOWN\` as a soft OK, which is how blind spots become outages
`,
          samples: [
            {
              filename: 'states.md',
              language: 'markdown',
              starter: `# The four states

| State | Exit | Means | Who acts |
|---|---|---|---|
| OK | 0 |  |  |
| WARNING | 1 |  |  |
| CRITICAL | 2 |  |  |
| UNKNOWN | 3 |  |  |
`,
              reference: `# The four states

| State | Exit | Means | Who acts |
|---|---|---|---|
| OK | 0 | the device answered and the value is inside range | nobody |
| WARNING | 1 | answered, but drifting toward trouble | network engineer, next morning |
| CRITICAL | 2 | answered, and the answer is bad | network engineer, now |
| UNKNOWN | 3 | **could not determine** — timeout, auth failure, missing plugin | monitoring owner first, then the network engineer |

The distinction that matters: CRITICAL means *the device is unwell*. UNKNOWN means
*we have lost the ability to observe it*. A rack full of UNKNOWN checks looks calm
on a dashboard that only counts CRITICALs, and that is exactly how a blind spot
becomes an outage nobody saw coming.
`,
            },
          ],
        },
      ],
    },
    {
      id: 'phase-3',
      index: 3,
      title: "What Nagios Cannot Do",
      subtitle: 'Threshold sprawl, no history, no aggregation, notification storms',
      difficulty: 'advanced',
      concepts: ['check-state-model', 'sli-slo-sla'],
      overview: phase3Md,
      tasks: [
        {
          id: 'count-the-storm',
          title: 'Count the storm, then count the causes',
          concepts: ['check-state-model'],
          brief: `
> 🧠 **An alerting system that amplifies an incident is part of the incident.**
> One dead switch should produce one question: "is the switch dead?"

Stop the \`snmp-target\` container, then answer:

1. How many checks went non-OK?
2. How many **distinct causes** were there?

- ✅ You can state the amplification ratio as a number
- ✅ You name the fix: a parent/dependency (host down suppresses its services)
- ❌ "It alerted a lot" — a count is what makes this arguable
`,
          samples: [
            {
              filename: 'storm.md',
              language: 'markdown',
              starter: `# The storm

- Devices: 
- Checks per device: 
- Checks that went non-OK when one device died: 
- Distinct causes: 

## Amplification ratio

## The fix I would apply

`,
              reference: `# The storm

- Devices: 1 (the target)
- Checks per device: 4 (uplink, uptime, temperature, ssh)
- Checks that went non-OK when one device died: 4
- Distinct causes: 1

## Amplification ratio

4 alerts for 1 cause. At 200 devices with 40 checks each, one core switch dying
produces 40 alerts and hides the one that says "the switch is down".

## The fix I would apply

Parent/child dependency: when the host check fails, suppress its service alerts.
Modern equivalent: alert on the parent, aggregate the children behind it. The
principle survives every tool change — **alert on the cause, not on every symptom
the cause produces.**
`,
            },
          ],
        },
      ],
    },
    {
      id: 'phase-4',
      index: 4,
      title: 'The Same Signal, Better Pipeline',
      subtitle: 'snmp_exporter, labels, one query across the estate',
      difficulty: 'advanced',
      concepts: ['snmp-polling', 'sli-slo-sla'],
      overview: phase4Md,
      tasks: [
        {
          id: 'exporter-vs-walk',
          title: 'Prove the exporter says the same thing as snmpwalk',
          concepts: ['snmp-polling'],
          brief: `
> 🧠 **An exporter is a translator, not a monitor.** It polls the device and
> republishes the answer in the format Prometheus already speaks — the same text
> \`relayd\` exposed in Beacon.

Run \`prom/snmp-exporter\` against the same target, then put them side by side:

| Source | What you asked | What you got |
|---|---|---|
| \`snmpwalk\` | a subtree | text, one-off |
| \`/metrics\` | the same subtree | labelled series, queryable forever |

- ✅ The values match for the same OID
- ✅ You can write a query that covers every device at once
- ❌ Treating the exporter as a new source of truth — it is a view of the same device
`,
          samples: [
            {
              filename: 'warden-rules.yml',
              language: 'yaml',
              starter: `groups:
  - name: warden-estate
    rules:
      # TODO: how many ports are down across every device?
      - record: warden:ports_down:count
        expr: |

      # TODO: fraction of devices answering
      - record: warden:devices_up:ratio
        expr: |
`,
              reference: `groups:
  - name: warden-estate
    rules:
      - record: warden:ports_down:count
        expr: |
          sum(if_oper_status{job="snmp"} != 1)

      - record: warden:devices_up:ratio
        expr: |
          sum(up{job="snmp"} == 1) / count(up{job="snmp"})

      - record: warden:estate_temperature:celsius
        expr: |
          max by (device) (snmp_temperature_celsius{job="snmp"})

# Two numbers that answer "is the estate healthy?" — which Nagios could not.
# Note the labels doing the work: device and ifName identify a port, so one query
# covers every switch. Add mac_address and cardinality explodes — a capacity
# decision, taken at instrumentation time.
`,
            },
          ],
        },
      ],
    },
  ],
};
