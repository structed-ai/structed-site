/**
 * "Set up the interview in 60 seconds" — the first step on the homepage, and
 * the only one of the three whose video is still a re-encoded Framer original.
 *
 * Behind the login, so it needs a saved session:
 *
 *   pnpm demo:login
 *   DEMO_STORAGE_STATE_PATH=~/.structed-demo-session.json pnpm demo setup-interview
 *
 * The labels are the ones **production** shows, which is not the same as the
 * ones in the app repository: main has already renamed this question to
 * "Whose requirements do you need to gather?" as part of the organizations
 * work, and app.structed.ai still asks "What are you working on for your
 * client?". A demo records what is deployed, so it is written against what is
 * deployed, and it fails loudly rather than quietly when that changes.
 *
 * It stops after the services appear. Going further means Continue and a
 * project-details step, and a recording that walks to the end of the wizard
 * on every run leaves a trail of junk projects in production. The beat the
 * site needs is the one beat this has: an empty form, a choice, and the
 * product filling in the rest by itself.
 */
export default {
  name: 'Setting up an interview',
  viewport: { width: 1280, height: 860 },

  async steps(page, { baseURL }) {
    await page.goto(`${baseURL}/generate-interview`, { waitUntil: 'domcontentloaded' });

    // An expired session lands on sign-in, and the recording would be of a
    // login form. Say which it is instead of timing out on a missing label.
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

    // The services for that category are fetched and rendered: the moment the
    // form stops being empty is the one worth holding on.
    await page.getByText('Service', { exact: true }).first().waitFor({ timeout: 15_000 });
    await page.waitForTimeout(2600);
    await page.mouse.wheel(0, 320);
    await page.waitForTimeout(2600);
  },
};
