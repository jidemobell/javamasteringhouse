## Phase 4 — The Same Signal, Better Pipeline

> **Stub, on purpose.** The design is stated; the mechanics are deliberately left
> until Phases 1–3 are running. You cannot relabel a signal you have not polled.

### The picture: the same switch, two pipelines

```mermaid
flowchart LR
    subgraph DEV["the device"]
        SW["core-sw-01"]
    end

    subgraph OLD["2005 → Nagios"]
        N["one check per<br/>OID per device"]
        NST["state only<br/>OK / WARN / CRIT"]
    end

    subgraph NEW["now → exporter + Prometheus"]
        EX["snmp_exporter<br/>polls, translates"]
        PR[("Prometheus<br/>labelled time series")]
        Q["one query<br/>over 200 devices"]
    end

    SW --> N --> NST
    SW --> EX --> PR --> Q

    classDef new fill:#0e2a2e,stroke:#22d3ee,stroke-width:2px,color:#a5f3fc
    class EX,PR,Q new
```

### The four things to prove

1. **An exporter is a translator, not a monitor.** `snmp_exporter` polls the device
   and republishes the answer as `/metrics` — the same text format `relayd` already
   speaks in Beacon.
2. **Labels beat stanzas.** `if_oper_status{device="core-sw-01",ifName="Gi1/0/7"}`
   replaces a config block, and one query covers the estate.
3. **History is free once it is a time series.** "Fraction of ports up over 28 days"
   is a ratio, exactly like Beacon's availability SLI — same arithmetic, different
   subject.
4. **The physical signals are the interesting ones.** Temperature, PSU state and
   fan speed are the numbers that predict a dead rack, and they are the ones nobody
   instruments because they look like plumbing.

### The experiments to run when you get here

- Point `snmp_exporter` at the same `snmp-target` container and compare its output
  with `snmpwalk`. Same values, one is queryable.
- Write one PromQL query that returns the number of ports down across every device.
- Add `device` and `ifName` labels and watch cardinality: 4 devices × 24 ports = 96
  series. Add `mac_address` and see what happens.

### The one-sentence takeaway

**The signal never changed — the pipeline did, and a labelled time series can answer
questions a state list cannot.**
