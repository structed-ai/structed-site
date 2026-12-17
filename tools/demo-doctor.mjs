#!/usr/bin/env node
/**
 * pnpm demo:doctor
 *
 * Says whether this machine can record a demo, and for each scenario whether
 * it can be recorded right now — and if not, the one command or variable that
 * is missing.
 *
 * It exists because the first half hour of every attempt was diagnosis.
 * Recording needs four things a laptop is not guaranteed to have (Node,
 * Playwright, a Chromium build, ffmpeg) and then a way into the product that
 * differs per scenario, and each of them fails differently and late: a missing
 * Chromium fails on launch, a missing ffmpeg succeeds and quietly leaves a
 * .webm the site cannot serve, and a missing credential records the sign-in
 * page. Reading all of that off one command is the difference between someone
 * recording a demo themselves and someone asking an engineer to.
 *
 * It changes nothing. Every fix it prints is a line to run, never a line it
 * runs: installing a browser or writing a credential on somebody's behalf is
 * not a diagnosis.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ok = (s) => `  \x1b[32m✓\x1b[0m ${s}`;
const bad = (s) => `  \x1b[31m✗\x1b[0m ${s}`;
const warn = (s) => `  \x1b[33m!\x1b[0m ${s}`;
const fix = (s) => `      ${s}`;

let blocking = 0;

console.log('\nThe machine\n');

// Node. The site's own gates run on the version in .nvmrc; recording only
// needs what package.json asks for, so a mismatch is worth saying and not
// worth blocking on.
const major = Number(process.versions.node.split('.')[0]);
const wanted = fs.existsSync('.nvmrc') ? fs.readFileSync('.nvmrc', 'utf8').trim() : null;
if (major >= 22) {
  console.log(ok(`Node ${process.versions.node}`));
  if (wanted && String(major) !== wanted) {
    console.log(warn(`the repo pins Node ${wanted} for its build; recording is fine on ${major}`));
  }
} else {
  blocking++;
  console.log(bad(`Node ${process.versions.node}; this needs 22 or newer`));
  console.log(fix(`nvm use ${wanted ?? '24'}`));
}

// Playwright, then the browser binary separately: the package is a
// devDependency and comes with pnpm install, the Chromium build is per machine
// and does not.
let chromium;
try {
  ({ chromium } = await import('playwright'));
  console.log(ok('Playwright is installed'));
} catch {
  blocking++;
  console.log(bad('Playwright is not installed'));
  console.log(fix('pnpm install'));
}

if (chromium) {
  const exe = (() => {
    try {
      return chromium.executablePath();
    } catch {
      return null;
    }
  })();
  if (exe && fs.existsSync(exe)) {
    console.log(ok('Chromium is downloaded'));
  } else {
    blocking++;
    console.log(bad('Chromium is not downloaded on this machine'));
    console.log(fix('npx playwright install chromium'));
  }
}

// ffmpeg is the one whose absence does not fail. Without it `pnpm demo`
// finishes, prints two commands and leaves a .webm: no mp4, no poster, and a
// video the site is not wired to serve.
const have = (bin) => spawnSync(bin, ['-version'], { stdio: 'ignore' }).status === 0;
if (have('ffmpeg') && have('ffprobe')) {
  console.log(ok('ffmpeg and ffprobe'));
} else {
  blocking++;
  console.log(bad('ffmpeg is missing, so a run would leave a .webm with no poster'));
  console.log(fix('brew install ffmpeg'));
}

// What each scenario needs

const dir = 'tools/demos';
const names = fs.existsSync(dir)
  ? fs
      .readdirSync(dir)
      .filter((f) => f.endsWith('.mjs') && !f.startsWith('_'))
      .map((f) => f.replace(/\.mjs$/, ''))
      .sort()
  : [];

const email = process.env.DEMO_PROVIDER_EMAIL;
const password = process.env.DEMO_PROVIDER_PASSWORD;
const localAccount = path.join(os.homedir(), '.structed-demo-local.json');

/**
 * What a scenario needs to reach the product, read from the scenario itself.
 *
 * `signIn` is already how a scenario says "these screens are behind the
 * login", so it is not restated here. `needs: 'interview'` is the other case:
 * a client-side screen that exists only inside some interview, which the run
 * is either handed or makes with --fixture.
 */
const demand = (def) => (def.signIn === true ? 'sign-in' : (def.needs ?? 'nothing'));

console.log('\nThe demos\n');

for (const name of names) {
  let def;
  try {
    def = (await import(pathToFileURL(path.resolve(dir, `${name}.mjs`)).href)).default;
  } catch (err) {
    blocking++;
    console.log(bad(`${name} — the scenario file does not load: ${err.message}`));
    continue;
  }

  const slot = def.output ?? name;
  const served = `public/demo/${slot}.mp4`;
  const where = fs.existsSync(served)
    ? `replaces ${served}`
    : `would write ${served}, which nothing on the site plays yet`;

  switch (demand(def)) {
    case 'sign-in':
      if (email && password) {
        console.log(ok(`${name} — ready. ${where}`));
      } else {
        blocking++;
        console.log(bad(`${name} — behind the login, and the demo account is not in this shell`));
        console.log(fix('export DEMO_PROVIDER_EMAIL=... DEMO_PROVIDER_PASSWORD=...'));
        console.log(fix('Ask Denys for the 1Password item. Never put it in a file in the repo.'));
      }
      break;
    case 'interview':
      // It makes its own interview, so what it needs is an account to make it
      // with — the same credentials as a sign-in, under the same host policy.
      if (email && password) {
        console.log(ok(`${name} — ready. ${where}`));
        console.log(fix('Makes a real project, client and interview thread on the host it records against.'));
      } else if (fs.existsSync(localAccount)) {
        console.log(ok(`${name} — ready against a local stack, with the app running. ${where}`));
        console.log(fix('For production it needs the environment pair instead; the file is local-only.'));
      } else {
        blocking++;
        console.log(bad(`${name} — makes its own interview, and there is no account here to make it with`));
        console.log(fix('For production: export DEMO_PROVIDER_EMAIL=... DEMO_PROVIDER_PASSWORD=...'));
        console.log(fix('For a local stack: pnpm demo:account --url http://127.0.0.1:4300 --backend-log <path>'));
      }
      break;
    default:
      console.log(ok(`${name} — ready, nothing to sign in to. ${where}`));
  }
}

console.log(
  blocking
    ? `\n${blocking} thing${blocking > 1 ? 's' : ''} to fix before recording.\n`
    : '\nEverything a recording needs is here.\n',
);

/**
 * Always zero. A report that found something to fix is a successful report,
 * and exiting non-zero makes pnpm print its own failure banner over the top of
 * it — which tells the one person this command exists for that the diagnostic
 * tool is broken, when what is broken is ffmpeg.
 */
process.exitCode = 0;
