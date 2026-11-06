// scripts/assert-no-private-tracks.mjs
//
// Post-build guard. Fails the build if material from a dev-only track reached dist/.
// Run after `vite build`. Because "it should be excluded" is a claim, and an empty
// grep is evidence.

import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = fileURLToPath(new URL('../dist/', import.meta.url));

const CONTENT_RULES = [
  // Track identity and its most distinctive task ids / titles.
  { pattern: /\bnexus\b/i, label: 'nexus' },
  { pattern: /super-collector/i, label: 'super-collector' },
  { pattern: /route topology/i, label: 'route topology' },
  { pattern: /\bforge\b/i, label: 'forge' },
  { pattern: /\b(meridian|miniasm)\b/i, label: 'meridian' },
];

const TEXT_EXT = /\.(js|mjs|css|html|json|map|txt|md)$/i;

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else out.push(full);
  }
  return out;
}

const problems = [];
const warnings = [];

let files;
try {
  files = await walk(DIST);
} catch {
  console.error('assert-no-private-tracks: dist/ not found — run vite build first.');
  process.exit(1);
}

for (const file of files) {
  const rel = relative(DIST, file);

  // Anything whose *name* leaks is a warning: it can only exist in a local build
  // (the sources are gitignored), but it must never be deployed.
  if (/\b(nexus|forge|meridian|miniasm)\b/i.test(rel)) {
    warnings.push(rel);
    continue;
  }

  if (!TEXT_EXT.test(rel)) continue;

  const text = await readFile(file, 'utf8');
  for (const { pattern, label } of CONTENT_RULES) {
    if (pattern.test(text)) problems.push(`${rel} contains "${label}"`);
  }
}

if (problems.length) {
  console.error('\n✗ Private track material found in dist:\n');
  for (const p of problems) console.error(`   ${p}`);
  console.error('\nRefusing to ship. Check the #dev-tracks alias in vite.config.ts.\n');
  process.exit(1);
}

if (warnings.length) {
  console.warn('\n⚠ Local-only artifacts present in dist (never deploy this folder):\n');
  for (const w of warnings) console.warn(`   ${w}`);
  console.warn('');
}

console.log('✓ dist is free of dev-only track content.');
