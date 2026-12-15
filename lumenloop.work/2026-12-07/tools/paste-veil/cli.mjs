#!/usr/bin/env node
import fs from 'node:fs';
import { inspect, veil } from './engine.mjs';

const args = process.argv.slice(2);
const check = args.includes('--check');
const paths = args.filter(arg => arg !== '--check');

if (paths.length > 1) {
  console.error('Usage: paste-veil [--check] [file]');
  process.exit(2);
}

const text = paths.length ? fs.readFileSync(paths[0], 'utf8') : fs.readFileSync(0, 'utf8');
const hits = inspect(text);

if (check) {
  const kinds = [...new Set(hits.map(hit => hit.kind))];
  console.error(hits.length
    ? `${hits.length} possible exposure${hits.length === 1 ? '' : 's'}: ${kinds.join(', ')}`
    : 'No patterns found. This is a lint, not a guarantee.');
  process.exitCode = hits.length ? 1 : 0;
} else {
  process.stdout.write(veil(text, hits));
}
