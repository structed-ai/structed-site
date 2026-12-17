#!/usr/bin/env node
/**
 * pnpm demo:login [--url https://app.structed.ai] [--out ~/.structed-demo-session.json]
 *
 * Opens a real browser, waits for you to sign in, and saves the session so a
 * demo scenario can record the parts of the product that are behind the login.
 *
 * It exists because the app signs in by magic link: there is no password for a
 * scenario to type, and no scenario can click a link in an inbox. A human
 * signs in once; the recording reuses it.
 *
 * The file is a live session — anyone holding it is signed in as you. It is
 * written outside the repository, with owner-only permissions, and it is not
 * something to paste anywhere. When it stops working, run this again.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import readline from 'node:readline/promises';
import { sessionExpiry, relative } from './session-expiry.mjs';

const args = process.argv.slice(2);
const flag = (n, d) => (args.indexOf(`--${n}`) === -1 ? d : args[args.indexOf(`--${n}`) + 1]);

const url = flag('url', 'https://app.structed.ai');
const raw = flag('out', '~/.structed-demo-session.json');
const out = raw.startsWith('~') ? path.join(os.homedir(), raw.slice(1)) : path.resolve(raw);

if (out.startsWith(process.cwd())) {
  console.error(`Refusing to write a live session inside the repository: ${out}`);
  console.error('Pick a path outside it, for example ~/.structed-demo-session.json');
  process.exit(2);
}

let chromium;
try {
  ({ chromium } = await import('playwright'));
} catch {
  console.error('playwright is not installed. pnpm install && npx playwright install chromium');
  process.exit(2);
}

const browser = await chromium.launch({ headless: false });
const context = await browser.newContext();
const page = await context.newPage();
await page.goto(url);

console.log(`\nA browser is open at ${url}.`);
console.log('Sign in there — magic link, the usual way — and come back here.\n');

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
await rl.question('Press Enter once you are signed in and looking at your projects… ');
rl.close();

const state = await context.storageState({ path: out });
fs.chmodSync(out, 0o600);
await browser.close();

console.log(`\nSaved to ${out} (owner-only).`);

// The expiry is the thing people get wrong about this file, so say it at the
// moment it is created rather than leaving it to be discovered by a failed
// recording a day later.
const expiry = sessionExpiry(state);
if (expiry) {
  console.log(`Good until ${expiry.exp.toISOString()} — ${relative(expiry.exp)}. The token lasts a day.`);
} else {
  console.log('No access token in it. Check you were actually signed in, and run this again.');
}

console.log('\nUse it:');
console.log(`  DEMO_STORAGE_STATE_PATH=${raw} pnpm demo setup-interview`);
console.log("\nFor CI, put the file's contents in the DEMO_STORAGE_STATE secret —");
console.log('and start the recording the same day, because the secret expires with the token.');
console.log('It is a live session: it does not belong in the repository or in a chat.');
