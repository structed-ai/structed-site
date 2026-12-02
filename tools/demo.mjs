#!/usr/bin/env node
/**
 * pnpm demo <scenario> [--url https://app.structed.ai] [--headed]
 *
 * Drives the real product with Playwright and records it, so a demo on the site
 * is reproducible: when the UI changes, re-run the scenario instead of booking
 * time to re-record a screen capture that nobody can edit afterwards.
 *
 * Scenarios live in tools/demos/<scenario>.mjs and export
 * { name, viewport, steps(page) }.
 *
 * Anything behind the app's login needs a saved session, because the product
 * signs in by magic link and a scenario cannot click a link in an inbox. Get
 * one with `pnpm demo:login`, then:
 *
 *   DEMO_STORAGE_STATE_PATH=~/.structed-demo-session.json pnpm demo setup-interview
 *
 * In CI the same thing arrives as the secret DEMO_STORAGE_STATE, holding the
 * JSON itself. Either way it is a live session: it lives outside the
 * repository and it is never committed.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const [, , scenario, ...rest] = process.argv;
const flag = (n, d) => (rest.indexOf(`--${n}`) === -1 ? d : rest[rest.indexOf(`--${n}`) + 1]);

if (!scenario) {
  const available = fs.existsSync('tools/demos')
    ? fs.readdirSync('tools/demos').filter((f) => f.endsWith('.mjs')).map((f) => f.replace(/\.mjs$/, ''))
    : [];
  console.error('usage: pnpm demo <scenario> [--url <base>] [--headed]');
  console.error(available.length ? `scenarios: ${available.join(', ')}` : 'no scenarios in tools/demos yet');
  process.exit(2);
}

const file = path.resolve('tools/demos', `${scenario}.mjs`);
if (!fs.existsSync(file)) {
  console.error(`no scenario at ${file}`);
  process.exit(2);
}

let chromium;
try {
  ({ chromium } = await import('playwright'));
} catch {
  console.error('playwright is not installed. pnpm add -D playwright && npx playwright install chromium');
  process.exit(2);
}

const def = (await import(pathToFileURL(file).href)).default;
const outDir = path.resolve('public/demo');
fs.mkdirSync(outDir, { recursive: true });

const viewport = def.viewport ?? { width: 1440, height: 900 };
/**
 * A saved session, if one was supplied. Playwright takes a path or an object;
 * CI has the JSON in an environment variable rather than on disk, so both are
 * accepted and neither is written into the repository.
 */
function storageState() {
  const inline = process.env.DEMO_STORAGE_STATE;
  if (inline) {
    try {
      return JSON.parse(inline);
    } catch {
      console.error('DEMO_STORAGE_STATE is set but is not valid JSON.');
      process.exit(2);
    }
  }
  const file = process.env.DEMO_STORAGE_STATE_PATH;
  if (!file) return undefined;
  const resolved = file.startsWith('~') ? path.join(os.homedir(), file.slice(1)) : file;
  if (!fs.existsSync(resolved)) {
    console.error(`DEMO_STORAGE_STATE_PATH points at ${resolved}, which does not exist.`);
    console.error('Make one with: pnpm demo:login');
    process.exit(2);
  }
  return resolved;
}

const session = storageState();
if (session) console.log('· using a saved session');

const browser = await chromium.launch({ headless: !rest.includes('--headed') });
const context = await browser.newContext({
  viewport,
  storageState: session,
  recordVideo: { dir: outDir, size: viewport },
  // A demo recorded with motion still running produces a file that is twice the
  // size and reads as frantic. The product's own transitions are the exception
  // the scenario can re-enable.
  reducedMotion: def.reducedMotion ?? 'reduce',
});
const page = await context.newPage();

try {
  await def.steps(page, { baseURL: flag('url', 'https://app.structed.ai') });
} finally {
  await page.close();
  const video = await page.video()?.path();
  await context.close();
  await browser.close();
  if (video) {
    const webm = path.join(outDir, `${scenario}.webm`);
    fs.renameSync(video, webm);
    console.log(`\nrecorded ${webm}`);

    // Printing two ffmpeg commands and trusting someone to run them is how a
    // site ends up serving a .webm with no poster: Safari will not play every
    // webm, and a video with no poster is a black rectangle until it buffers.
    // If ffmpeg is here, finish the job.
    const mp4 = path.join(outDir, `${scenario}.mp4`);
    const poster = path.join(outDir, `${scenario}-poster.jpg`);
    const ff = (args) => spawnSync('ffmpeg', ['-y', '-loglevel', 'error', ...args], { stdio: 'inherit' });

    if (spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' }).status === 0) {
      ff(['-i', webm, '-vf', 'fps=30', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '28', '-movflags', '+faststart', '-an', mp4]);
      ff(['-i', webm, '-frames:v', '1', '-q:v', '4', poster]);
      fs.rmSync(webm);
      const kb = (f) => `${Math.round(fs.statSync(f).size / 1024)} KB`;
      console.log(`  ${mp4} (${kb(mp4)})`);
      console.log(`  ${poster} (${kb(poster)})`);
    } else {
      console.log('  ffmpeg is not installed, so the .webm is all you get. To finish it:');
      console.log(`  ffmpeg -i ${webm} -vf "fps=30" -c:v libx264 -crf 28 ${mp4}`);
      console.log(`  ffmpeg -i ${webm} -frames:v 1 ${poster}`);
    }
  }
}
