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

A scenario that drives the product needs a way in, and there are only two:

- **A disposable interview link.** A client interview is reachable by its URL,
  so `DEMO_INTERVIEW_PATH=/interview/<projectId>/chat` is enough with no
  sign-in. Use an interview created for this; never a real client's.
- **A saved session**, for anything behind the login — the setup flow, the
  brief. `pnpm demo:login`, which saves Playwright's `storageState` to a file
  **outside this repository**. The file is a live session: it never gets
  committed.

The link itself is a credential too: whoever has it can read that interview.
Keep it in the environment, not in a scenario file.

**A saved session lasts a day.** The access token is a 24-hour JWT, so the
file and any `DEMO_STORAGE_STATE` secret made from it die together, on the
clock, whether or not anyone is watching. A recording behind the login is
therefore a same-day job: log in, record, done. `pnpm demo` reads the expiry
before it launches anything and refuses with the date, because the alternative
is a run that drives itself to the sign-in page and records that.

This is why the two credentials are not equivalent, and why the interview link
is the one worth having: it needs no sign-in, so it keeps working. A session
that is asked to re-record a demo should check which kind the scenario needs
before promising anything.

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
