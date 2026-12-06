import { installPointer, pointerClick, pointerScroll, requireSignedIn } from './_pointer.mjs';

/**
 * "Set up the interview in 60 seconds", recorded as a phone.
 *
 * A phone on purpose, not the desktop capture shown smaller: that one is
 * 1280px wide and the frame on a 375px screen gives it about 325px — a
 * quarter scale, at which the app's 14px labels render at under four pixels.
 * The app has a real mobile layout, and at 83% it reads.
 *
 *   pnpm demo setup-interview-phone --url http://127.0.0.1:4300 --local-session
 *
 * `--local-session` signs in to a local stack over HTTP with the account
 * `pnpm demo:account` made, so this needs no magic link and no same-day
 * session. Against production it still takes a saved one:
 *
 *   DEMO_STORAGE_STATE_PATH=~/.structed-demo-session.json pnpm demo setup-interview-phone
 *
 * **It stops before "Create interview link".** Pressing it makes a real
 * project, and against production that is a junk row in the customer
 * database. The claim the video makes is that the form is short and the
 * choices are picked for you, and the form is where that is visible.
 *
 * The beats are deliberate. A demo is watched, not operated, so it holds
 * still long enough to be read: a pause on the empty form, a ripple where the
 * tap lands, a pause on the result, a slow scroll rather than a jump, and a
 * held last frame so the loop does not cut mid-motion.
 */

/** The two choices, and they are not arbitrary — they match the hero video's interview. */
const CATEGORY = 'Writing & copy';
const SERVICE = 'Email & newsletters';

/** A PrimeNG option in whichever overlay is open. */
const option = (page, name) =>
  page.locator('[role="option"]').filter({ hasText: name }).first();

/**
 * The three free-text fields, filled with the same project the hero video's
 * interview runs on, so the two demos describe one piece of work rather than
 * two unrelated ones.
 *
 * They are filled because of the last frame. Left empty, "Create interview
 * link" stays disabled and the clip ends on a greyed-out button under a form
 * of placeholders — an accurate picture of a form nobody finished, which is
 * not the claim. Filled, the button turns violet, and that is the beat the
 * loop restarts on.
 */
const FIELDS = [
  ['e.g. Ferrari', 'Northwind Studio'],
  ['e.g. Luxury car brand', 'B2B software'],
  ['e.g. 5-email welcome sequence', '5-email welcome sequence'],
  // The last one is what actually enables the button. Measured: with the two
  // dropdowns and the three one-liners above all answered it is still
  // disabled, and it is this field that flips it. Dropping it to save two
  // seconds would put the greyed-out button back on the last frame.
  ['Paste their original request or add what you already know.',
   'They want a welcome sequence for new trial users. Nothing written yet.'],
];

export default {
  name: 'Setting up an interview, on a phone',
  mobile: true,
  /** The page is blank for about this long while it loads. */
  trimStart: 1.6,
  viewport: { width: 390, height: 844 },

  async steps(page, { baseURL }) {
    await installPointer(page, { mobile: true });

    await page.goto(`${baseURL}/generate-interview`, { waitUntil: 'domcontentloaded' });

    // The heading, not a field label. Every label on this form has been
    // rewritten at least once — the previous version of this scenario waited
    // for "What are you working on for your client?", which no longer exists
    // anywhere in the app, and the run died on a 25s timeout that said
    // nothing about why.
    await requireSignedIn(page, page.getByRole('heading', { name: 'Create new interview' }));

    // The trial banner takes the top sixth of a phone screen and carries a
    // Subscribe button, which is both a distraction and a fact about this
    // throwaway account rather than about the product. It is dismissible, so
    // dismiss it — before the hold, so the viewer never sees it.
    //
    // By its exact aria-label. A `/close|dismiss/i` guess matched nothing and,
    // being behind an `isVisible()` check, said nothing either: the run passed
    // and the banner was in every frame.
    //
    // `TrialBannerComponent` refuses to be dismissed inside its urgent window,
    // so on an account with days rather than weeks left this is a no-op and
    // the banner stays. That is the component being right, not this failing.
    const dismiss = page.getByRole('button', { name: 'Hide trial reminder' });
    if (await dismiss.isVisible().catch(() => false)) {
      await dismiss.click();
      await page.waitForTimeout(400);
    }

    // Hold on the empty form: the viewer needs to see what is being filled in
    // before anything fills it.
    await page.waitForTimeout(1700);

    // "2. What kind of work is this?" — the first thing the provider chooses.
    await pointerClick(page, page.getByText('Choose a category', { exact: true }).first(), {
      settle: 900,
    });

    const category = option(page, CATEGORY);
    await category.waitFor({ state: 'visible', timeout: 10_000 });
    await pointerClick(page, category, { settle: 1300 });

    // "3. What kind, specifically?" reads "Choose a category first" until the
    // one above is answered, and becomes "Choose one". That transition is the
    // demo's actual argument — the second question narrows because of the
    // first — so wait for the new text rather than for a fixed delay.
    const service = page.getByText('Choose one', { exact: true }).first();
    await service.waitFor({ state: 'visible', timeout: 15_000 });
    await page.waitForTimeout(900);

    await pointerClick(page, service, { settle: 900 });

    const chosen = option(page, SERVICE);
    await chosen.waitFor({ state: 'visible', timeout: 10_000 });
    await pointerClick(page, chosen, { settle: 1400 });

    // The rest of the form, down to the button this scenario does not press.
    await pointerScroll(page, 560);
    await page.waitForTimeout(600);

    // Typed, not filled, for the reason the client's answer is: this is a
    // person at a keyboard, and three fields appearing at once is not.
    for (const [placeholder, value] of FIELDS) {
      const field = page.getByPlaceholder(placeholder);
      await pointerClick(page, field, { settle: 250 });
      await field.pressSequentially(value, { delay: 22 });
      await page.waitForTimeout(350);
    }

    // A held last frame on the now-enabled button, so the loop restarts on a
    // still rather than mid-keystroke.
    await page.waitForTimeout(2400);
  },
};
