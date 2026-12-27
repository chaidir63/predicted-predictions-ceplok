// Sandbox entrypoint for predicted-predictions-week-01 (program/v1, Node 22, standard library only).
// Copies PREDICTED.json from the repository root (/bot) to /output/PREDICTED.json.
// Live trading runs on your own infrastructure using starter/node/bot.mjs or starter/python/main.py;
// this sandbox runs with no network and env_secrets: false.

import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(OUTPUT_DIR, { recursive: true });
const src = join(BOT_DIR, 'PREDICTED.json');
const dst = join(OUTPUT_DIR, 'PREDICTED.json');

if (!existsSync(src)) {
  console.error(`PREDICTED.json not found at ${src}`);
  process.exit(1);
}

// Validate: PREDICTED.json must parse and contain handle, order, and receipt.
const raw = readFileSync(src, 'utf8');
let parsed;
try {
  parsed = JSON.parse(raw);
} catch (err) {
  console.error(`PREDICTED.json is not valid JSON: ${(err as Error).message}`);
  process.exit(1);
}

if (typeof parsed?.handle !== 'string' || parsed.handle.length === 0) {
  console.error('PREDICTED.json missing or empty "handle"');
  process.exit(1);
}
if (!parsed?.order || typeof parsed.order !== 'object') {
  console.error('PREDICTED.json missing "order" object');
  process.exit(1);
}
if (!parsed?.receipt || typeof parsed.receipt !== 'object') {
  console.error('PREDICTED.json missing "receipt" object');
  process.exit(1);
}

try {
  writeFileSync(dst, raw, { mode: 0o644 });
} catch (err) {
  console.error(`PREDICTED.json could not be written to ${OUTPUT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
console.log(`PREDICTED.json validated (handle=${parsed.handle}) and copied to ${dst}`);
