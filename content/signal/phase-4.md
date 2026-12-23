## Give the Model Hands

An answer is not an action. This phase separates **deciding** from **doing**: the
model may choose a tool by name and arguments, but only deterministic code can look
up a service, create a ticket, or page the on-call engineer. Tools have schemas,
permissions and logs. The model never gets a shell.

Build a small tool registry and a trace of every request → tool call → observation.
Start with a deterministic mock planner so the mechanics work without a model; then
optionally connect a local Ollama model through the same interface and compare.
