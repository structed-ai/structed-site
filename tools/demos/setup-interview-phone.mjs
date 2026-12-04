import { installPointer, pointerClick, pointerScroll, requireSignedIn } from './_pointer.mjs';

/**
 * "Set up the interview in 60 seconds", recorded as a phone.
 *
 * A phone on purpose, not the desktop capture shown smaller: that one is
 * 1280px wide and the frame on a 375px screen gives it about 325px — a
 * quarter scale, at which the app's 14px labels render at under four pixels.
 * The app has a real mobile layout, and at 83% it reads.
 *
 *   DEMO_STORAGE_STATE_PATH=~/.structed-demo-session.json pnpm demo setup-interview-phone
 *
 * The beats are deliberate. A demo is watched, not operated, so it holds
 * still long enough to be read: a pause on the empty form, a ripple where the
 * tap lands, a pause on the result, a slow scroll rather than a jump, and a
 * held last frame so the loop does not cut mid-motion.
 */
export default {
  name: 'Setting up an interview, on a phone',
  mobile: true,
  /** The page is blank for about this long while it loads. */
  trimStart: 2.5,
  viewport: { width: 390, height: 844 },

  async steps(page, { baseURL }) {
    await installPointer(page, { mobile: true });

    await page.goto(`${baseURL}/generate-interview`, { waitUntil: 'domcontentloaded' });

    await requireSignedIn(page, page.getByText('What are you working on for your client?'));

    // Hold on the empty form: the viewer needs to see what is being filled in
    // before anything fills it.
    await page.waitForTimeout(1700);

    await pointerClick(page, page.getByText('Select a category'), { settle: 900 });

    const category = page.getByRole('option', { name: 'Writing & copy', exact: false }).first();
    await category.waitFor({ state: 'visible', timeout: 10_000 });
    await pointerClick(page, category, { settle: 1200 });

    await page.getByText('Service', { exact: true }).first().waitFor({ timeout: 15_000 });
    await page.waitForTimeout(1500);

    await pointerScroll(page, 420);

    // A held last frame, so the loop restarts on a still rather than a scroll.
    await page.waitForTimeout(2200);
  },
};
