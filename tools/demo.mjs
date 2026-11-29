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
 */
import fs from 'node:fs';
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
const browser = await chromium.launch({ headless: !rest.includes('--headed') });
const context = await browser.newContext({
  viewport,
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
    const dest = path.join(outDir, `${scenario}.webm`);
    fs.renameSync(video, dest);
    console.log(`\nrecorded ${dest}`);
    console.log('  convert and add a poster frame:');
    console.log(`  ffmpeg -i ${dest} -vf "fps=30" -c:v libx264 -crf 28 public/demo/${scenario}.mp4`);
    console.log(`  ffmpeg -i ${dest} -vframes 1 public/demo/${scenario}-poster.jpg`);
  }
}
