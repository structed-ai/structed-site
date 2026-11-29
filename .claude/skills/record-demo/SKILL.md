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
pnpm add -D playwright && npx playwright install chromium   # first time only
pnpm demo <name> --url https://app.structed.ai
```

Output lands in `public/demo/<name>.webm`, plus the two ffmpeg commands to make
an `.mp4` and a poster frame. Run both: Safari does not play every webm, and a
video with no poster shows a black rectangle until it buffers.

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

## Rules

- **Never record against a real customer's data.** Use a persona interview or a
  test project. A demo frame showing a real client's brief is a data incident
  that is already published by the time anyone notices.
- Keep a demo under 20 seconds. Past that nobody watches to the end, and the
  file gets large enough to matter.
- Re-record after any UI change that is visible in the frame. A demo showing an
  interface the product no longer has is worse than no demo.
