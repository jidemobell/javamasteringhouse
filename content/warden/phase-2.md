## Phase 2 — Nagios, the Honest Answer of Its Era

Nagios is easy to mock and hard to replace. This phase builds it properly — because
you cannot criticise a design you have not run, and because the *state model* it
introduced is still the vocabulary every on-call engineer speaks.

### Where this fits

```mermaid
flowchart LR
    P1["Phase 1<br/>Poll the device"]
    P2["Phase 2<br/>Nagios states"]
    P3["Phase 3<br/>What it can't do"]
    P1 --> P2 --> P3
    classDef done fill:#1e293b,stroke:#475569,color:#94a3b8
    classDef active fill:#0f766e,stroke:#22d3ee,color:#e0f2fe,stroke-width:3px
    classDef todo fill:#0b1020,stroke:#334155,color:#475569
    class P2 active
    class P1 done
    class P3 todo
```

---

### The picture: one device, four checks

```mermaid
flowchart TB
    H["host<br/>core-sw-01<br/><i>192.0.2.10</i>"]

    S1["service: uplink<br/><b>check_snmp</b><br/>ifOperStatus.24"]
    S2["service: uptime<br/><b>check_snmp</b><br/>sysUpTime.0"]
    S3["service: cpu<br/><b>check_snmp</b><br/>cpmCPUTotal5min"]
    S4["service: ssh<br/><b>check_tcp</b><br/>port 22"]

    R["scheduler<br/>every 300 s"]
    ST{"state"}
    OK["OK"]
    WARN["WARNING"]
    CRIT["CRITICAL"]
    UNK["UNKNOWN<br/><i>could not tell</i>"]

    H --> S1 & S2 & S3 & S4
    R --> S1 & S2 & S3 & S4
    S1 --> ST
    ST --> OK
    ST --> WARN
    ST --> CRIT
    ST --> UNK

    classDef host fill:#0e2a2e,stroke:#22d3ee,stroke-width:2px,color:#a5f3fc
    classDef bad fill:#3b1d1d,stroke:#f87171,color:#fecaca
    classDef grey fill:#1e293b,stroke:#475569,color:#cbd5e1
    class H host
    class CRIT,UNK bad
    class OK,WARN grey
```

Four checks per device × 200 devices = **800 check executions every five minutes.**
That arithmetic is the opening of Phase 3.

### Three things to see instantly

> 🧠 **Nagios made the check the unit of monitoring.** A *host* has *services*; each
> service is a command with thresholds; the result is a state. Everything since —
> Prometheus alerts, burn rates, cloud health checks — inherited that shape while
> replacing the implementation.

1. **Four states, not two.** `OK`, `WARNING`, `CRITICAL`, `UNKNOWN`. `UNKNOWN` is
   the forgotten one and the most important: a check that could not run is **not**
   a pass.
2. **`check_snmp` is a shell command with an exit code.** `0`=OK, `1`=WARN, `2`=CRIT,
   `3`=UNKNOWN. That is the entire plugin protocol — you can write one in ten lines.
3. **Thresholds live in the check definition, not the device.** Changing a threshold
   changes the meaning of history: the same number is OK yesterday and CRITICAL
   today.

### The check that carries the phase

```bash
brew install monitoring-plugins       # provides check_snmp, check_ping, check_tcp

# port 24 is up (ifOperStatus == 1)
check_snmp -H localhost -C public -P 2c \
  -o 1.3.6.1.2.1.2.2.1.8.24 \
  -l "uplink" -s 1

# uptime under ~10 days is suspicious — this device rebooted
check_snmp -H localhost -C public -P 2c \
  -o 1.3.6.1.2.1.1.3.0 \
  -w 8640000: -c 360000: -l sysUpTime
```

Read the second one carefully. `-w 8640000:` means *WARN if the value falls outside
the range starting at 8,640,000 and going up*. Uptime **less than** ten days is the
alarm, because in a stable estate only a reboot resets it.

That inverted range — an alert on "too new" rather than "too big" — is the insight
of the phase, and it is the trick that catches the failure nobody notices: a device
that quietly rebooted at 03:14.

### The behaviour worth stealing

**Flap detection.** A check oscillating CRITICAL→OK→CRITICAL is suppressed instead
of paged. Nagios calls it "flapping"; the industry now calls it *retry before
notify*. It is 2005's answer to a problem every modern alerting system still has.

**Two intervals.** `check_interval` (how often to check) and `retry_interval` (how
often to re-check when not OK). The second one is what prevents a single bad sample
from waking somebody.

### What to avoid

- `-c` without `-w` — WARNING and CRITICAL fire at the same value, so you never get
  early warning.
- Monitoring the whole interface table instead of the two ports that matter.
- Treating `UNKNOWN` like `CRITICAL`. One means *broken*, the other means *I could
  not tell* — different people, different urgency.
- A check whose command is a 60-line shell script nobody can read six months later.

### The one-sentence takeaway

**Nagios's real contribution is the state model — four states, two intervals, retry
before notify — and it is still the vocabulary on-call uses.**
