---
name: record-demo
description: Record a product demo of Structed against the real app and put it on the site as a video with a poster frame. Use when someone asks for a demo video, a product GIF, a screen recording, or to refresh an existing demo after a UI change.
---

# Record a product demo

A demo here is a Playwright scenario, not a screen capture. The reason is that
the UI changes: a scenario is re-run in a minute, a hand-made recording has to
be booked, re-shot and re-edited.

## When the person asking is not an engineer

Marina owns the marketing site and re-records these herself. She is asking for
a video, not for a scenario, so the request arrives as a judgement — "too
fast", "show the result longer", "make it a phone" — and the work is to turn
that into the smallest edit that produces it. She may well be writing in
Russian; answer in her language, and keep everything in the repository in
English, scenario comments included.

**Run `pnpm demo:doctor` before promising anything.** It says what this machine
is missing and, per scenario, whether it can be recorded right now. Recording
needs Chromium and ffmpeg, which a laptop may not have, and a way into the
product that differs per demo — and each of those fails differently and late.
A missing ffmpeg is the nastiest: the run succeeds and leaves a `.webm` the
site cannot serve.

What the usual requests map to:

| What she says | What to change |
|---|---|
| Too fast / too slow | `--pace 1.3` on the run. It scales every beat, the pointer's own settle times included, and keeps the ratios the scenario was designed with. Only edit individual waits once the dial has found the tempo. |
| Hold on the result longer | The last `waitForTimeout` in `steps()`. It is deliberately the longest, so the loop restarts on a still frame. |
| It starts on a blank screen | `trimStart`, in seconds. Playwright records from before the page paints. |
| Make it a phone / a desktop | `viewport` **and** `mobile: true`. Both: a narrow desktop window is not the app's mobile layout, and the site picks its own layout from the file's aspect ratio. |
| Show something else on screen | The scenario's `steps()`. This is the one that is real work, and for a screen no scenario visits yet it is a new file. |
| It's too long | Cut a beat, not every beat. Under 20 seconds. |

Iterate with `--headed --open`: watch it drive, then look at the file. Nothing
is committed by recording, so a bad take costs the time of the take. The video
only counts as right once it is seen in the page's own layout — `pnpm dev`,
then the page it plays on — because the site scales and crops it there.

She can also re-record without a local setup at all, from the repository's
Actions tab: **Record a demo**, pick the scenario, and the branch to record
from and commit to. That machine has Chromium, ffmpeg and the credentials, so
nothing has to be installed and no password has to be shared. Push a scenario
edit to a branch, run it against that branch, look at what lands there.

It is minutes per take rather than seconds, so it is the loop for refreshing a
demo and for one or two deliberate tries, not for hunting a tempo.

**Which scenarios it can actually record depends on which credentials that
environment has**, and that is a fact to check rather than assume — `gh secret
list --env preview` and `gh variable list`, both, because the email is a
variable and reads as missing from the secret list. The workflow's own guard
only checks that *some* way in exists, so a scenario whose particular one is
missing gets as far as launching a browser before it refuses.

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
pnpm demo:doctor                       # what is missing, and what each demo needs
npx playwright install chromium        # first time on a machine
pnpm demo <name> --url https://app.structed.ai --headed --open
```

`--pace <n>` stretches or compresses every beat, `--headed` shows the browser
doing it, `--open` opens the finished file.

Playwright is a devDependency; only the browser has to be fetched per machine.

Output lands in `public/demo/<name>.mp4` with `<name>-poster.jpg` beside it.
The tool does the conversion itself and deletes the webm — printing two ffmpeg
commands and trusting someone to run them is how a site ends up serving a webm
with no poster, which Safari may not play and which shows a black rectangle
until it buffers. Without ffmpeg on the machine you get the webm and the two
commands.

## Record against what

A scenario that drives the product needs a way in, and says which one it
needs itself — `signIn: true` for a screen behind the provider's login,
`needs: 'interview'` for the client's side. Neither is a flag a caller has to
remember.

- **An interview the run makes for itself**, which is what `needs: 'interview'`
  gets you and the only arrangement that is re-runnable on any day:

  ```
  DEMO_PROVIDER_EMAIL=... DEMO_PROVIDER_PASSWORD=... pnpm demo client-interview
  pnpm demo client-interview --url http://127.0.0.1:4300    # a local stack
  ```

  `tools/demo-fixture.mjs` signs in, creates a project, claims it as the client
  and drives the opening turn, all over HTTP, then hands the scenario the
  interview path and the client token to put in `sessionStorage`. Six calls, no
  browser, nobody logging in. For a local stack the one-time account comes from
  `pnpm demo:account --url http://127.0.0.1:4300 --backend-log <path>`, which
  writes it to `~/.structed-demo-local.json` with owner-only permissions and
  never prints the password.

  **It makes real rows wherever it is pointed** — a project, a client, a chat
  and a live LangGraph thread, every run. It was local-only for that reason and
  is not any more, because the hero demo needs a fresh interview every time and
  has to be recorded against the screen a visitor can actually reach. Which
  hosts it may touch is `providerCredentials` and nothing else: the environment
  pair reaches any host, the local file only a local one. On production it
  leaves a project named `Demo recording <timestamp>` with a client at
  `@northwind.test`, and says so in the log — one query to find, one to remove.

- **Not a link to an interview that already exists.** This was offered as
  `DEMO_INTERVIEW_PATH` and removed, because it does not work and cannot:
  `clientInterviewGuard` sends an in-progress interview reached without the
  client token in `sessionStorage` to `/interview/:id/sign-in`, and only the
  fixture holds that token — so a pinned link records the client sign-in
  screen. Even with a token it is good for one recording, since the client
  scenario's answer is written for the opening question and sending it gives
  the interview a history.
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

The client interview is the one screen confirmed to be the same in both. That
used to be the reason the hero was recorded locally; it is now recorded against
production like everything else, and the check still matters for the next
scenario someone writes.

So the three are not equivalent, and the order above is the order of how long
they keep working: an interview the run makes for itself forever, the account
for as long as it exists, a saved session until tomorrow. A session that is
asked to re-record a demo should check which one the scenario needs before
promising anything.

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
