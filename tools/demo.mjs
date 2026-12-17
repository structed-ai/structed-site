#!/usr/bin/env node
/**
 * pnpm demo <scenario> [--url https://app.structed.ai] [--headed]
 *                      [--fixture] [--sign-in] [--pace 1.3] [--open]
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
import { sessionExpiry, relative } from './session-expiry.mjs';
import { provisionInterview, providerSession } from './demo-fixture.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const [, , scenario, ...rest] = process.argv;
const flag = (n, d) => (rest.indexOf(`--${n}`) === -1 ? d : rest[rest.indexOf(`--${n}`) + 1]);

if (!scenario) {
  const available = fs.existsSync('tools/demos')
    // `_name.mjs` is a helper shared by scenarios, not a scenario.
    ? fs.readdirSync('tools/demos').filter((f) => f.endsWith('.mjs') && !f.startsWith('_')).map((f) => f.replace(/\.mjs$/, ''))
    : [];
  console.error('usage: pnpm demo <scenario> [--url <base>] [--headed] [--pace <n>] [--open]');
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

/**
 * What the recording is called on disk, which is a slot on the site and not
 * the scenario's own name.
 *
 * Without this a re-recording lands beside the file the page actually serves
 * instead of replacing it: `client-interview` would write
 * public/demo/client-interview.mp4 while the homepage goes on playing
 * hero.mp4, and the run looks like it worked. The audit gate cannot catch it
 * either — both files exist and both are referenced by nothing and something
 * respectively.
 *
 * A scenario that fills a named slot declares it. One that does not is its
 * own slot, which is what every scenario did before.
 */
const slot = def.output ?? scenario;

const viewport = def.viewport ?? { width: 1440, height: 900 };
// A phone-shaped recording is not a narrow desktop one: the app renders its
// own mobile layout only when it is told it is on a phone, and that layout is
// the one worth recording for a phone, because a 1280px screen shown at 325px
// is 25% scale and nobody can read it.
const asPhone = def.mobile === true;
/**
 * A saved session, if one was supplied. Playwright takes a path or an object;
 * CI has the JSON in an environment variable rather than on disk, so both are
 * accepted and neither is written into the repository.
 */
function storageState() {
  const inline = process.env.DEMO_STORAGE_STATE;
  if (inline) {
    try {
      return { value: JSON.parse(inline), from: 'the DEMO_STORAGE_STATE secret' };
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
  return { value: resolved, from: resolved };
}

/**
 * Signing in, rather than carrying a saved session around.
 *
 * **A scenario declares `signIn: true` itself**, because whether a screen sits
 * behind the login is a property of that screen and not of whoever started the
 * run. The flag it replaces had to be remembered by every caller, which in CI
 * meant the workflow needed its own list of which scenarios wanted it: a second
 * place to state the same fact, and the one that gets forgotten when a
 * scenario is added. `--sign-in` is still accepted for a one-off.
 *
 * It goes through the ordinary `saved` path below rather than around it, so the
 * expiry check still runs and still prints — the token it mints is a 24-hour
 * one like any other, it is simply minted thirty seconds ago.
 */
const wantsSignIn = def.signIn === true || rest.includes('--sign-in');
const saved = wantsSignIn
  // The same default as `baseURL` below, deliberately. Giving this one a local
  // default would mint a session for 127.0.0.1 while the scenario navigates to
  // production, and a storageState whose origin does not match is not applied
  // and does not complain: the run would record the sign-in page. With the
  // defaults equal, omitting --url hits providerSession's own refusal instead.
  ? { value: await providerSession({ baseURL: flag('url', 'https://app.structed.ai') }), from: 'a password sign-in' }
  : storageState();
const session = saved?.value;

/**
 * Refuse a dead session here, where it costs nothing, instead of letting the
 * browser launch and record the sign-in page. The token is a 24-hour one, so
 * this is the ordinary case on any day but the day of the login, and a
 * scenario behind the login has no other way to fail that reads correctly.
 */
if (saved) {
  const state =
    typeof session === 'string' ? JSON.parse(fs.readFileSync(session, 'utf8')) : session;
  const expiry = sessionExpiry(state);
  if (expiry?.expired) {
    console.error(`The saved session expired ${relative(expiry.exp)} (${expiry.exp.toISOString()}).`);
    console.error(`It came from ${saved.from}.`);
    console.error('Sign in again with `pnpm demo:login`, and update the');
    console.error('DEMO_STORAGE_STATE secret from the new file if this is going to run in CI.');
    process.exit(2);
  }
  console.log(
    expiry
      ? `· using a saved session, good ${relative(expiry.exp)}`
      : '· using a saved session (no expiry to read)',
  );
}

const baseURL = flag('url', 'https://app.structed.ai');

/**
 * The interview to record against, made rather than handed over: see
 * tools/demo-fixture.mjs for why it has to be a fresh one every time.
 *
 * **A scenario declares `needs: 'interview'`**, for the same reason `signIn`
 * is a declaration: it is a property of the screen being recorded, not of
 * whoever started the run. As a flag it had to be remembered by every caller,
 * and in CI that meant the workflow keeping its own list of which scenarios
 * wanted it — a second place to state the same fact, and the one that is
 * forgotten when a scenario is added. `--fixture` still works for a one-off.
 */
let fixture;
if (def.needs === 'interview' || rest.includes('--fixture')) {
  fixture = await provisionInterview({ baseURL });
  console.log(`· fixture interview ${fixture.path}`);
  console.log(`  ${Object.values(fixture.taxonomy).join(' / ')}`);
}

const browser = await chromium.launch({ headless: !rest.includes('--headed') });
const context = await browser.newContext({
  viewport,
  ...(asPhone ? { isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : {}),
  storageState: session,
  recordVideo: { dir: outDir, size: viewport },
  // A demo recorded with motion still running produces a file that is twice the
  // size and reads as frantic. The product's own transitions are the exception
  // the scenario can re-enable.
  reducedMotion: def.reducedMotion ?? 'reduce',
});
const page = await context.newPage();

/**
 * `--pace 1.3` holds every beat 30% longer, `--pace 0.8` shortens them.
 *
 * Pacing is the note a demo actually gets ("too fast to read", "the pause on
 * the empty form drags"), and until this existed acting on it meant editing
 * every `waitForTimeout` in the scenario by hand and in proportion — a dozen
 * numbers to change for one judgement, with the ratios between them being the
 * part that was easy to break. The ratios are the scenario's design; the
 * overall tempo is a dial, so it is a dial.
 *
 * It wraps the page's own timer rather than asking scenarios to multiply,
 * which is what makes it reach the pointer overlay's settle times too: those
 * are where most of the tempo lives, and a scenario cannot scale them from
 * outside.
 */
const pace = Number(flag('pace', 1));
if (!Number.isFinite(pace) || pace <= 0 || pace > 5) {
  console.error(`--pace ${flag('pace', 1)} is not a usable multiplier (try 0.5 to 2).`);
  process.exit(2);
}
if (pace !== 1) {
  const wait = page.waitForTimeout.bind(page);
  page.waitForTimeout = (ms) => wait(ms * pace);
  console.log(`· pacing every beat at ${pace}x`);
}

// The client's interview token lives in sessionStorage, which `storageState`
// does not carry. Put it there before the first navigation and the recording
// opens straight into the conversation — no landing page, no form, no sign-in.
if (fixture) {
  await page.addInitScript(
    ({ key, token }) => {
      sessionStorage.setItem(key, token);
    },
    { key: fixture.storageKey, token: fixture.token },
  );
}

let failed;
try {
  await def.steps(page, { baseURL, fixture });
} catch (err) {
  // Keep going to the finally block so the browser closes, but remember: a
  // recording of a scenario that threw is a video of the failure, and in CI
  // the next step would commit it to the site.
  failed = err;
} finally {
  await page.close();
  const video = await page.video()?.path();
  await context.close();
  await browser.close();
  if (video && failed) {
    fs.rmSync(video, { force: true });
    console.error(`\nthe scenario failed, so nothing was kept:\n${failed.message}`);
    process.exitCode = 1;
  } else if (video) {
    const webm = path.join(outDir, `${slot}.webm`);
    fs.renameSync(video, webm);
    console.log(`\nrecorded ${webm}`);

    // Printing two ffmpeg commands and trusting someone to run them is how a
    // site ends up serving a .webm with no poster: Safari will not play every
    // webm, and a video with no poster is a black rectangle until it buffers.
    // If ffmpeg is here, finish the job.
    const mp4 = path.join(outDir, `${slot}.mp4`);
    const poster = path.join(outDir, `${slot}-poster.jpg`);
    const ff = (args) => spawnSync('ffmpeg', ['-y', '-loglevel', 'error', ...args], { stdio: 'inherit' });

    if (spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' }).status === 0) {
      // Playwright starts recording when the context opens, so the first
      // second or two is the page before it has painted. Autoplay then shows
      // that blank frame to every visitor, every loop. `trimStart` cuts it.
      const trim = Number(def.trimStart) > 0 ? ['-ss', String(def.trimStart)] : [];
      // 30fps at crf 28 suits a demo where a cursor moves over a mostly still
      // screen. A page of text being scrolled is the opposite — every pixel
      // changes every frame, and the same settings produced a 1.5 MB file for
      // 15 seconds, fifteen times the rest of the homepage's media put
      // together. A scenario that scrolls says so here rather than being
      // re-encoded by hand afterwards.
      const fps = Number(def.fps) > 0 ? Number(def.fps) : 30;
      const crf = Number(def.crf) > 0 ? Number(def.crf) : 28;
      ff([...trim, '-i', webm, '-vf', `fps=${fps}`, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', String(crf), '-movflags', '+faststart', '-an', mp4]);
      // The poster must be a frame with something on it. Frame zero is the
      // page before it has rendered — the first run produced a poster that
      // was 1280x860 of white, which is exactly the black-rectangle problem
      // the poster exists to prevent, in a different colour. Four fifths of
      // the way in is the state the demo ends on.
      const probe = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', webm], { encoding: 'utf8' });
      const seconds = Number.parseFloat(probe.stdout) || 0;
      const at = seconds > 1 ? (seconds * 0.8).toFixed(2) : '0';
      ff(['-ss', at, '-i', webm, '-frames:v', '1', '-q:v', '4', poster]);
      fs.rmSync(webm);
      const kb = (f) => `${Math.round(fs.statSync(f).size / 1024)} KB`;
      console.log(`  ${mp4} (${kb(mp4)})`);
      console.log(`  ${poster} (${kb(poster)})`);

      // Looking at it is the next step every single time, and the file is
      // four directories down. The site's own layout is the real check —
      // `pnpm dev` and the page it plays on — but that answers a different
      // question than "did the scenario do what I meant".
      if (rest.includes('--open') && process.platform === 'darwin') {
        spawnSync('open', [mp4], { stdio: 'ignore' });
      }
    } else {
      console.log('  ffmpeg is not installed, so the .webm is all you get. To finish it:');
      console.log(`  ffmpeg -i ${webm} -vf "fps=30" -c:v libx264 -crf 28 ${mp4}`);
      console.log(`  ffmpeg -i ${webm} -frames:v 1 ${poster}`);
    }
  }
}
