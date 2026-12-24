import type { Track } from '../../types';

import phase1Md from '../../../content/relay/phase-1.md?raw';
import phase2Md from '../../../content/relay/phase-2.md?raw';
import phase3Md from '../../../content/relay/phase-3.md?raw';
import phase4Md from '../../../content/relay/phase-4.md?raw';
import phase5Md from '../../../content/relay/phase-5.md?raw';

import cardStarter from '../../../content/relay/samples/phase1-capability-card.starter.md?raw';
import cardReference from '../../../content/relay/samples/phase1-capability-card.reference.md?raw';
import handoffStarter from '../../../content/relay/samples/phase2-handoff.starter.py?raw';
import handoffReference from '../../../content/relay/samples/phase2-handoff.reference.py?raw';
import mcpChecklistStarter from '../../../content/relay/samples/phase3-mcp-checklist.starter.md?raw';
import mcpChecklistReference from '../../../content/relay/samples/phase3-mcp-checklist.reference.md?raw';
import mcpServerStarter from '../../../content/relay/samples/phase4-mcp-server.starter.py?raw';
import mcpServerReference from '../../../content/relay/samples/phase4-mcp-server.reference.py?raw';
import adrStarter from '../../../content/relay/samples/phase5-adr.starter.md?raw';
import adrReference from '../../../content/relay/samples/phase5-adr.reference.md?raw';

// Track — Switchboard II / Relay: The Handshake (Agents to Agents, Tools and MCP)
// A foundation orchestrator delegates to a domain specialist; explicit handoff
// contract; inspection then construction of an MCP server; final ADR comparing the
// handoff architecture with the monolith from Signal.

const baseSetup = `~~~bash
# Python 3.10+ recommended for Relay — the MCP SDK needs it.
# If python3 --version is older, use python3.12 -m venv .venv instead.
mkdir -p ~/relay-lab && cd ~/relay-lab
python3 -m venv .venv && source .venv/bin/activate
python -m pip install --upgrade pip
~~~`;

export const relayTrack: Track = {
  id: 'relay',
  name: 'Relay — The Handshake (Agents to Agents, Tools and MCP)',
  tagline:
    'A foundation agent meets a domain specialist: capability cards, a handoff protocol, MCP, and an ADR that decides whether the split is worth it.',
  description:
    'Switchboard II. Agent-to-agent handoff, domain-specific vs foundation agents, and the journey into MCP servers and clients. Local-first Python; no paid API.',
  mode: 'phased',
  phases: [
    {
      id: 'phase-1',
      index: 1,
      title: 'Two Heads Are Better Than One?',
      subtitle: 'Capability card for a domain specialist, and the monolith baseline',
      difficulty: 'intermediate',
      concepts: ['agent-handoff', 'trust-boundary'],
      overview: phase1Md,
      runInstructions: `${baseSetup}

No code yet. Copy the Task starter into ~/relay-lab/capability_card.md and fill it in.
Keep your Signal monolith results beside it — that is the baseline for later phases.`,
      tasks: [
        {
          id: 'capability-card',
          title: 'Write the specialist capability card',
          concepts: ['agent-handoff', 'trust-boundary'],
          brief: `
Define a domain specialist (network / runbook) as an explicit contract: what it owns,
which tools it may call, what it must never see, when it accepts a handoff, what it
returns, and when it refuses or escalates.

If the card cannot decide a boundary case, neither can the handoff protocol.
`,
          samples: [
            {
              filename: 'capability_card.md',
              language: 'markdown',
              starter: cardStarter,
              reference: cardReference,
            },
          ],
        },
      ],
    },
    {
      id: 'phase-2',
      index: 2,
      title: 'The Handshake',
      subtitle: 'A small request/result protocol with bounds',
      difficulty: 'intermediate',
      concepts: ['agent-handoff', 'determinism'],
      overview: phase2Md,
      runInstructions: `${baseSetup}

Copy the Task starter into ~/relay-lab/handoff.py, then:

~~~bash
python handoff.py
~~~`,
      tasks: [
        {
          id: 'handoff-protocol',
          title: 'Build the handoff protocol and its failure cases',
          concepts: ['agent-handoff', 'determinism'],
          brief: `
Implement Request and Result dataclasses, validation (handoff budget, ambiguous ask,
missing success criteria, out-of-scope) and a simulated specialist. Then add a test
harness over at least 8 cases and score success, refusals and failure modes.

A handoff without bounds becomes a loop. Enforce MAX_HANDOFFS.
`,
          samples: [
            {
              filename: 'handoff.py',
              language: 'python',
              starter: handoffStarter,
              reference: handoffReference,
            },
          ],
        },
      ],
    },
    {
      id: 'phase-3',
      index: 3,
      title: 'The Universal Socket: MCP',
      subtitle: 'Inspect a real MCP server before building one',
      difficulty: 'intermediate',
      concepts: ['mcp-protocol', 'trust-boundary'],
      overview: phase3Md,
      runInstructions: `${baseSetup}

Copy the Task starter into ~/relay-lab/mcp_checklist.md. Inspect an existing MCP server
from a client you already have — VS Code / Copilot tools configuration, or a small
Python MCP client. Record the transport, tools, resources, permissions and one call
you made. Do not point it at anything sensitive.`,
      tasks: [
        {
          id: 'inspect-mcp',
          title: 'Inspect an MCP server and record the trust boundary',
          concepts: ['mcp-protocol', 'trust-boundary'],
          brief: `
Run or connect to one existing local MCP server. List its tools and resources. Make one
safe read-only call. Fill in the checklist with what it can see, what surprised you,
and one trust-boundary concern.

MCP is capability discovery plus transport — not a sandbox.
`,
          samples: [
            {
              filename: 'mcp_checklist.md',
              language: 'markdown',
              starter: mcpChecklistStarter,
              reference: mcpChecklistReference,
            },
          ],
        },
      ],
    },
    {
      id: 'phase-4',
      index: 4,
      title: 'Build Your Own MCP Server',
      subtitle: 'Wrap the Night Shift domain as a resource + read-only tool',
      difficulty: 'advanced',
      concepts: ['mcp-protocol', 'tool-calling'],
      overview: phase4Md,
      runInstructions: `${baseSetup}

Copy the Task starter into ~/relay-lab/night_shift_mcp.py, then:

~~~bash
python -m pip install mcp   # MCP SDK 2.x works; the sample also imports on 1.x
python night_shift_mcp.py  # runs a stdio server; use an MCP client to call it
~~~

The sample supports both MCP 1.x (FastMCP) and 2.x (MCPServer). The server runs on
stdio; connect a client (or your orchestrator) to it — running it with no client will
simply wait. Keep the boundary the same: read-only resource + read-only tool first.`,
      tasks: [
        {
          id: 'build-mcp-server',
          title: 'Expose a runbook resource and a service-lookup tool over MCP',
          concepts: ['mcp-protocol', 'tool-calling'],
          brief: `
Implement the server in the sample. Expose runbook://{service} as a resource and
lookup_service(name) as a read-only tool. Do not expose mutating tools yet.

Test it with a client: list capabilities, read one runbook, call lookup_service, and
try an unknown service to confirm a clean "unknown" response rather than a crash.
`,
          samples: [
            {
              filename: 'night_shift_mcp.py',
              language: 'python',
              starter: mcpServerStarter,
              reference: mcpServerReference,
            },
          ],
        },
      ],
    },
    {
      id: 'phase-5',
      index: 5,
      title: 'The Ecosystem',
      subtitle: 'Compose, measure against the monolith, and write the ADR',
      difficulty: 'advanced',
      concepts: ['agent-handoff', 'evaluation-contract'],
      overview: phase5Md,
      runInstructions: `${baseSetup}

Copy the Task starter into ~/relay-lab/adr-0001.md. Use the same 20 Night Shift
incidents through the monolith (Signal) and the handoff system. Write the ADR with
the measured comparison table and a revisit condition.`,
      tasks: [
        {
          id: 'architecture-decision-record',
          title: 'Write ADR-0001: monolith or handoff?',
          concepts: ['agent-handoff', 'evaluation-contract'],
          brief: `
Decide whether the foundation + domain-specialist architecture beats one generalist
agent on your evaluation contract. Record: context, decision, options, consequences,
how you will evaluate, and the condition that makes you collapse it back to one agent.

The revisit condition is mandatory. An architecture without a failure exit is a belief.
`,
          samples: [
            {
              filename: 'adr-0001.md',
              language: 'markdown',
              starter: adrStarter,
              reference: adrReference,
            },
          ],
        },
      ],
    },
  ],
};
