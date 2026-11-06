## Sinks

Turn the single text reporter into a list of sinks fed by one `RunResult`: JSON for
machines, Prometheus textfile for scraping, and per-step durations in the result
model so the metrics are possible at all.

This is the phase that justifies Phase 1's rule about never calling `print()` from
the runner. Add a sink, and the runner does not change.
