## Probe

The reason the project exists. The same `.feature` file runs forever against a live
service: a scheduler that does not drift, jitter, per-scenario timeouts, skipped runs
when a cycle overruns, atomic metric files, `@readonly` defaults that refuse to loop
destructive scenarios, and a `last_success_timestamp` so you find out when the prober
itself dies.
