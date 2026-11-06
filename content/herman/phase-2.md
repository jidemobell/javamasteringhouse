## Structure without a grammar

Add the structure real suites need, while keeping the parser small: `Background`
steps that run before every scenario, `Scenario Outline` with `Examples` rows, and
`@tag` filtering from the CLI.

The test of the design decision made in Phase 1 is whether these land as ~150 more
lines of reader, or whether they drag a real parser in behind them. If it is the
latter, the grammar was hiding in `Outline` all along and Phase 1's abstraction was
wrong — find that out here, cheaply, rather than in Phase 4.
