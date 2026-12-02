/**
 * "Set up the interview in 60 seconds" — the first step on the homepage, and
 * the only one of the three whose video is still a re-encoded Framer original.
 *
 * Behind the login, so it needs a saved session:
 *
 *   pnpm demo:login
 *   DEMO_STORAGE_STATE_PATH=~/.structed-demo-session.json pnpm demo setup-interview
 *
 * It fills the form and stops before Continue. Recording the creation of a
 * real project on every run would leave a trail of junk in production, and the
 * frame the site needs is the form being filled, not what happens after.
 *
 * The labels below are the app's own, from
 * frontend/src/app/components/generate-interview/generate-interview.component.html.
 * When that screen changes this scenario breaks loudly, which is the point: a
 * demo of an interface the product no longer has is worse than no demo.
 */
export default {
  name: 'Setting up an interview',
  viewport: { width: 1280, height: 860 },

  async steps(page, { baseURL }) {
    await page.goto(`${baseURL}/generate-interview`, { waitUntil: 'networkidle' });

    // A saved session that has expired lands on the sign-in screen, and the
    // recording would be of a login form. Say so instead.
    if (page.url().includes('/sign-in')) {
      throw new Error(
        'The saved session has expired: the app redirected to sign-in. Run `pnpm demo:login` again.',
      );
    }

    await page.getByText('Whose requirements do you need to gather?').waitFor({ timeout: 20_000 });
    await page.waitForTimeout(1200);

    const pick = async (placeholder, option) => {
      await page.getByPlaceholder(placeholder).click();
      await page.waitForTimeout(700);
      await page.getByRole('option', { name: option, exact: false }).first().click();
      await page.waitForTimeout(900);
    };

    await pick('Select a category', 'Marketing');
    await page.waitForTimeout(600);

    const name = page.getByPlaceholder('e.g. Ferrari');
    await name.click();
    // Typed, because the keystrokes are what make it read as somebody working.
    await name.pressSequentially('Autumn campaign', { delay: 45 });

    await page.waitForTimeout(2000);
  },
};
