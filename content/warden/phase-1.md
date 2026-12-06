## Phase 1 — The Device That Answers

You are building **`warden`**: a monitoring estate for network devices — switches,
routers and hosts that will never run an agent for you, cannot be instrumented, and
answer exactly one question: *"here is my current state — ask again in five minutes."*

Everything in this track starts from one uncomfortable fact: **a switch has no
`/metrics` endpoint.** There is no library to import and no counter to increment.
There is SNMP, a protocol designed in 1988, and it is still how a physical estate
tells you it is alive.

### Where this fits

```mermaid
flowchart LR
    P1["Phase 1<br/>Poll the device"]
    P2["Phase 2<br/>Nagios states"]
    P3["Phase 3<br/>What it can't do"]
    P4["Phase 4<br/>Same signal, new pipeline"]
    P1 --> P2 --> P3 --> P4
    classDef done fill:#1e293b,stroke:#475569,color:#94a3b8
    classDef active fill:#0f766e,stroke:#22d3ee,color:#e0f2fe,stroke-width:3px
    classDef todo fill:#0b1020,stroke:#334155,color:#475569
    class P1 active
    class P2,P3,P4 todo
```

---

### The picture: a switch in a hall

Hold this before any protocol. This is the thing you are trying to see.

```mermaid
flowchart LR
    subgraph HALL["equipment room"]
        SW["core-sw-01<br/>24 ports · 2 PSUs<br/>48 °C intake"]
        UP["uplink to ISP<br/>port 24"]
    end

    subgraph BLIND["what you cannot see"]
        B1["is port 7 down?"]
        B2["did it reboot at 03:14?"]
        B3["are CRC errors climbing?"]
        B4["is the PSU about to fail?"]
    end

    ASK["you ask<br/>every 300 s"]
    SW --> UP
    ASK -->|"GET an OID"| SW
    SW -->|"a value, right now"| ASK
    BLIND -.->|"only answered<br/>if asked"| ASK

    classDef phys fill:#0e2a2e,stroke:#22d3ee,stroke-width:2px,color:#a5f3fc
    class SW,UP phys
```

Nobody in that hall is going to ring you. **The device only speaks when spoken to** —
so the monitoring system, not the device, owns the truth about the estate.

### Three things to see instantly

> 🧠 **Polling is a question, not an event.** Nothing happens until you ask. Which
> means the monitoring system decides how often the estate is observed — and a
> five-minute interval is five minutes of blindness.

1. **An OID is an address, not a name.** `1.3.6.1.2.1.1.3.0` is `sysUpTime`. The
   number means nothing until you know the MIB that defines it.
2. **Three verbs matter.** `GET` (one value), `WALK` (a subtree), and `TRAP` (the
   only push — unacknowledged, unreliable, and often lost).
3. **A community string is a password in plaintext.** `public` and `private` are
   defaults sitting on millions of devices. SNMPv3 exists because of that.

### The smallest possible poll

```bash
# a device that answers, locally
docker run -d --name snmp-target -p 161:161/udp polinux/snmpd

# what is this device?
snmpget -v2c -c public localhost 1.3.6.1.2.1.1.5.0     # sysName.0
snmpget -v2c -c public localhost 1.3.6.1.2.1.1.3.0     # sysUpTime.0

# what else does it know? (the whole discoverability problem)
snmpwalk -v2c -c public localhost 1.3.6.1.2.1.1
```

That walk returns about ten lines for the system group. On a real switch the same
walk returns thousands — interfaces, counters, temperatures, PSU states, ARP
tables. **That is the trap:** the device will hand you everything, and almost none
of it is worth waking a human for.

### The four signals worth polling first

| Signal | Where it lives | Why it matters |
|---|---|---|
| Reachability | `sysUpTime.0` resets | the device rebooted and nobody said so |
| Interface state | `ifOperStatus` | a port went down |
| Interface errors | `ifInErrors` / `ifOutErrors` | degradation before failure |
| Environment | vendor MIBs | temperature, PSU, fan — the physical estate |

The last row is the one that matters for capacity work. A device can be perfectly
reachable, serving traffic, and about to die of heat.

### Why this phase is not a history lesson

Every cloud provider re-invented these four signals as API calls. `StatusCheckFailed`
is `sysUpTime` resetting. A GPU node's thermal throttle is `ifOperStatus` for a
different era. **Learning to poll is learning to ask a physical estate what it thinks
of itself** — and that skill does not age out when the protocol changes.

### What to avoid

- Walking `.1.3.6.1` and calling the output monitoring. Discovery is not alerting.
- Polling every 30 seconds "for accuracy" — 200 devices × 2 polls/min is how a
  monitoring box becomes a load generator.
- Trusting `TRAP` for anything you would page on. Traps are fire-and-forget.
- Leaving `public` in place because "it's internal". Internal is a network, not a
  promise.

### The one-sentence takeaway

**A device answers only when asked, so the monitoring system owns the truth — pick
the four signals you will ask about, and ignore the rest.**
