/**
 * The same step as `setup-interview`, recorded as a phone.
 *
 * It is a separate recording rather than the desktop one shown smaller,
 * because they are not the same picture. The desktop capture is 1280px wide
 * and the frame on a 375px screen gives it about 325px — a quarter scale, at
 * which the app's 14px labels render at under four pixels. The app has a real
 * mobile layout; told it is on a phone, it draws that, and at 83% it reads.
 *
 *   DEMO_STORAGE_STATE_PATH=~/.structed-demo-session.json pnpm demo setup-interview-phone
 */
export default {
  name: 'Setting up an interview, on a phone',
  mobile: true,
  /** The page is blank for about this long while it loads. */
  trimStart: 2.5,
  viewport: { width: 390, height: 844 },

  async steps(page, { baseURL }) {
    await page.goto(`${baseURL}/generate-interview`, { waitUntil: 'domcontentloaded' });

    if (page.url().includes('/sign-in')) {
      throw new Error(
        'The saved session has expired: the app redirected to sign-in. Run `pnpm demo:login` again.',
      );
    }

    await page
      .getByText('What are you working on for your client?')
      .waitFor({ state: 'visible', timeout: 25_000 });
    await page.waitForTimeout(1600);

    await page.getByText('Select a category').click();
    await page.waitForTimeout(1400);

    const category = page.getByRole('option', { name: 'Writing & copy', exact: false }).first();
    await category.waitFor({ state: 'visible', timeout: 10_000 });
    await category.click();

    await page.getByText('Service', { exact: true }).first().waitFor({ timeout: 15_000 });
    await page.waitForTimeout(2200);
    // The services run past the fold on a phone, and the point of the shot is
    // that the form fills itself, so show some of them.
    await page.mouse.wheel(0, 420);
    await page.waitForTimeout(2400);
  },
};
