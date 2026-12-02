/**
 * What the client sees: the agent asks, the client answers in their own words,
 * the agent follows up. This is the claim the whole homepage rests on, and
 * until now the site showed a video of it produced on Framer that nobody can
 * re-make.
 *
 * It needs an interview link, and the link is not in this repository on
 * purpose: a client-interview URL carries a token that opens that interview to
 * whoever holds it. Pass it in the environment:
 *
 *   DEMO_INTERVIEW_PATH=/interview/<projectId>/chat pnpm demo client-interview
 *
 * Use a disposable interview. The skill's rule is the one that matters here:
 * never record against a real customer's data, because by the time anyone
 * notices the frame it is already published.
 */
const ANSWERS = [
  "We're a 12-person agency and most briefs arrive as a paragraph in an email.",
  'Usually two or three rounds before anyone knows what we are actually building.',
];

export default {
  name: 'A client answers an interview',
  viewport: { width: 1280, height: 860 },

  async steps(page, { baseURL }) {
    const path = process.env.DEMO_INTERVIEW_PATH;
    if (!path) {
      throw new Error(
        'DEMO_INTERVIEW_PATH is not set. Point it at a disposable interview, ' +
          'e.g. /interview/<projectId>/chat — never a real client.',
      );
    }

    await page.goto(`${baseURL}${path}`, { waitUntil: 'domcontentloaded' });

    // The agent's opening question is the first thing worth seeing, so wait for
    // it rather than for a fixed delay: a timeout here records a blank panel.
    const box = page.getByRole('textbox').first();
    await box.waitFor({ state: 'visible', timeout: 30_000 });
    await page.waitForTimeout(1200);

    for (const answer of ANSWERS) {
      await box.click();
      // Typed, not filled. The keystrokes are the point: this is a person
      // talking, and `fill` makes a wall of text appear at once.
      await box.pressSequentially(answer, { delay: 38 });
      await page.waitForTimeout(400);
      await page.keyboard.press('Enter');
      // Long enough for the reply to arrive and be read, short enough that the
      // whole thing stays under the twenty seconds the skill asks for.
      await page.waitForTimeout(6500);
    }

    await page.waitForTimeout(1500);
  },
};
