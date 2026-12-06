## Phase 3 — What Nagios Cannot Do

> **Stub, on purpose.** Phase 1 and 2 are written against a running estate. This
> phase is an outline until you have run them, because building Phase 1 changes what
> you think the answer is. An honest stub beats an invented phase.

### The picture: the room fills up

```mermaid
flowchart TB
    D1["200 devices"] --> C1["40 checks each"]
    C1 --> E["8,000 checks / 5 min"]
    E --> P["one Nagios box"]
    P --> X1["config sprawl<br/>8,000 stanzas"]
    P --> X2["no history<br/>only the last state"]
    P --> X3["no aggregation<br/>&quot;is the estate healthy?&quot;"]
    P --> X4["notification storm<br/>200 alerts, one cause"]

    classDef bad fill:#3b1d1d,stroke:#f87171,color:#fecaca
    class X1,X2,X3,X4 bad
```

### The four things to prove

1. **Threshold sprawl.** One threshold per check, copied 8,000 times. Change the
   definition of "hot" and you edit 200 files.
2. **No history.** Nagios keeps the last state and an event log. Ask "what fraction of
   port-checks were OK over 28 days?" and it cannot answer.
3. **No aggregation.** 200 hosts × 40 services has no single number that means
   *"is the estate healthy?"* — and the person asking is a manager.
4. **Notification storms.** One dead switch produces 24 port alerts at once. The
   alerting system amplifies the incident.

### The experiment to run when you get here

Kill the `snmp-target` container, then count how many notifications arrive and how
many distinct causes there were. The ratio is the phase's whole lesson.

### The one-sentence takeaway

**Nagios answers "is this check OK right now?" perfectly, and cannot answer "is the
estate healthy this month?" at all.**
