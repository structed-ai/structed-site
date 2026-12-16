---
name: record-demo
description: Record a product demo of Structed against the real app and put it on the site as a video with a poster frame. Use when someone asks for a demo video, a product GIF, a screen recording, or to refresh an existing demo after a UI change.
---

# Record a product demo

A demo here is a Playwright scenario, not a screen capture. The reason is that
the UI changes: a scenario is re-run in a minute, a hand-made recording has to
be booked, re-shot and re-edited.

## Write the scenario

`tools/demos/<name>.mjs`, default-exporting `{ name, viewport, steps(page, { baseURL }) }`.

```js
export default {
  name: 'Client answers an interview',
  viewport: { width: 1440, height: 900 },
  async steps(page, { baseURL }) {
    await page.goto(`${baseURL}/interview/<id>/chat`);
    await page.getByRole('textbox').fill('We run a 12-person agency...');
    // Typing is what makes a demo read as real, so type rather than fill when
    // the keystrokes are the thing being shown.
    await page.keyboard.press('Enter');
    await page.waitForTimeout(2500);
  },
};
```

## Record it

```bash
npx playwright install chromium        # first time on a machine
pnpm demo <name> --url https://app.structed.ai
```

Playwright is a devDependency; only the browser has to be fetched per machine.

Output lands in `public/demo/<name>.mp4` with `<name>-poster.jpg` beside it.
The tool does the conversion itself and deletes the webm — printing two ffmpeg
commands and trusting someone to run them is how a site ends up serving a webm
with no poster, which Safari may not play and which shows a black rectangle
until it buffers. Without ffmpeg on the machine you get the webm and the two
commands.

## Record against what

A scenario that drives the product needs a way in. Three, in the order you
should want them:

- **A local stack and `--fixture`**, which needs no credential at all and is
  the only one of the three that is re-runnable on any day:

  ```
  pnpm demo client-interview --url http://127.0.0.1:4300 --fixture
  ```

  `tools/demo-fixture.mjs` signs in as a local account, creates a project,
  claims it as the client and drives the opening turn, all over HTTP, then
  hands the scenario the interview path and the client token to put in
  `sessionStorage`. Six calls, no browser, nobody logging in. The one-time
  account comes from `pnpm demo:account --url http://127.0.0.1:4300
  --backend-log <path>`, which writes it to `~/.structed-demo-local.json`
  with owner-only permissions and never prints the password.

  It **refuses any host that is not local**, and that is the point: it makes a
  project, a client row, a chat and a live LangGraph thread on every run, which
  is a few cents of tokens locally and a trail of junk projects in the customer
  database anywhere else.

- **A disposable interview link.** A client interview is reachable by its URL,
  so `DEMO_INTERVIEW_PATH=/interview/<projectId>/chat` is enough with no
  sign-in. Use an interview created for this; never a real client's.
- **The demo provider account**, for anything behind the login — the setup
  flow, the documents that come back. A scenario declares `signIn: true` and
  the run signs in for itself, over HTTP, minting a fresh token each time:

  ```
  DEMO_PROVIDER_EMAIL=... DEMO_PROVIDER_PASSWORD=... pnpm demo setup-interview
  ```

  In CI the password is a `preview` secret and the email a repository
  variable. Where the credentials come from decides which hosts may be
  reached, and there is no flag for it: the environment pair reaches any host,
  `~/.structed-demo-local.json` only a local one. See `providerCredentials`.

- **A saved session**, `pnpm demo:login`, for a scenario pinned to some other
  identity. Superseded by the account above, and kept only for that: it is a
  24-hour token, so a `DEMO_STORAGE_STATE` secret made from one is dead before
  the second run. The file is a live session and never gets committed.

The link itself is a credential too: whoever has it can read that interview.
Keep it in the environment, not in a scenario file.

**A saved session lasts a day, which is why the account exists.** The access
token is a 24-hour JWT, so a saved file and any `DEMO_STORAGE_STATE` secret
made from it die together, on the clock, whether or not anyone is watching.
That put the one step nobody can automate in the middle of the pipeline: a
recording behind the login was a same-day job, and an unattended re-recording
was impossible. Signing in per run removes the clock. `pnpm demo` still reads
the expiry before it launches anything and still refuses with the date,
because a token minted thirty seconds ago passes that check and a stale secret
does not.

**Record against what the visitor can reach.** The fixture, and signing in to
a local stack, make the local one the easy option, and for the provider's
screens it is the wrong one: a checkout can be dozens of commits from what is
deployed, and the setup form is one of the screens that has diverged. A video
of a screen nobody can reach is a false claim on a marketing page, and nothing
here catches it — the run is green and the frames look right. Checking costs
one request, because the labels ship in the app's own bundle:

```
curl -s https://app.structed.ai/ | grep -o 'main-[A-Za-z0-9]*\.js'
# then grep the chunk-*.js files it loads for the label the scenario waits on
```

The client interview is the one screen confirmed to be the same in both, which
is why the hero video is recorded locally and the setup video is not.

So the four are not equivalent, and the order above is the order of how long
they keep working: the fixture forever, the account for as long as it exists,
a link until someone deletes the interview, a saved session until tomorrow. A
session that is asked to re-record a demo should check which one the scenario
needs before promising anything.

Signing in hands Playwright the `storageState` a browser would have built, and
goes through the same expiry check as a saved session rather than around it,
so nothing special happens when it is the one in use. Its `--url` default is
production's, deliberately: a local default would mint a session for 127.0.0.1
while the scenario navigated to production, and a `storageState` whose origin
does not match is not applied and does not complain.

## Put it on the site

```astro
<video
  src="/demo/<name>.mp4"
  poster="/demo/<name>-poster.jpg"
  muted loop playsinline
  preload="none"
/>
```

`preload="none"` matters. The page budget in `site.config.ts` does not count the
video, and a demo that autoloads turns a fast page into a slow one on a phone.

## Show the clicks

`tools/demos/_pointer.mjs` draws a cursor that travels to each target and a
ring that pulses on the press. Without it the viewer sees a menu open and a
field fill with nothing connecting the two, and it reads as the interface
doing things by itself. Use `pointerClick` rather than `locator.click()`, and
`installPointer(page)` before the first navigation.

Two traps, both of which shipped once and were invisible in the run:

- **The overlay is installed by `addInitScript`, which runs before the
  document exists.** Building DOM nodes at that moment throws on
  `document.documentElement` being null, the error goes to the page rather
  than to the run, and every recording came out with no pointer while
  reporting success. The nodes are now built on first use. `pointerClick`
  throws if the overlay is missing, so this fails loudly now instead of
  quietly.
- **A CSS animation beats an inline style.** The press ring is positioned with
  `left`/`top` because its keyframes animate `transform`; positioning it with
  `translate(x, y)` put every pulse in the top-left corner of the page while
  the click happened somewhere else.

## Rules

- **Never record against a real customer's data.** Use a persona interview or a
  test project. A demo frame showing a real client's brief is a data incident
  that is already published by the time anyone notices.
- Keep a demo under 20 seconds. Past that nobody watches to the end, and the
  file gets large enough to matter.
- Re-record after any UI change that is visible in the frame. A demo showing an
  interface the product no longer has is worse than no demo.
