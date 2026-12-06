import { installPointer, pointerClick } from './_pointer.mjs';

/**
 * What the client sees: the agent asks, the client answers in their own words,
 * the agent asks the next thing. This is the claim the whole homepage rests
 * on — it is the hero video — and the file serving it today is a re-encode of
 * a Framer original that nobody can re-make.
 *
 * It needs an interview link, and the link is not in this repository on
 * purpose: a client-interview URL carries a token that opens that interview to
 * whoever holds it. Pass it in the environment:
 *
 *   DEMO_INTERVIEW_PATH=/interview/<projectId>/chat pnpm demo client-interview
 *
 * Use a disposable interview. Never a real customer's: a frame showing a real
 * client's answers is a data incident that is already published by the time
 * anyone notices. A local stack is the cheapest way to have one — the product
 * is the same product and the data is yours. `--url http://localhost:4200`.
 *
 * **The fixture must be a fresh interview, nobody's first answer given yet.**
 * The answer below is scripted and the agent is not: it is written to fit the
 * opening question, which asks what prompted the work. Resume an interview
 * half way through and the agent will be asking about a budget or a deadline
 * while the client answers with their company size, and the video shows the
 * product failing to listen.
 */

/**
 * One exchange, not two. Two fit in the file but not in the twenty seconds
 * anyone watches: the reply alone takes six or seven, so a second pass runs
 * past twenty-five and the loop cuts mid-sentence.
 *
 * One is also enough to carry the claim. A question, an answer in the client's
 * own words, and then a *different* question that follows from the answer —
 * that last beat is the whole argument for the product over a form, and it is
 * on screen by second fourteen.
 */
const ANSWER =
  "We're a 12-person agency and most briefs arrive as a paragraph in an email.";

/** The agent's turns. The client's carry `--user`. */
const AGENT_TURNS = '.client-chat__message:not(.client-chat__message--user)';

export default {
  name: 'A client answers an interview',
  /**
   * The homepage hero, replaced in place. Recording this to
   * `client-interview.mp4` would leave a new file next to the `hero.mp4` the
   * page actually plays, and the run would report success while the site
   * carried on showing the Framer original.
   *
   * One follow-up the first real recording needs, and only the first:
   * `hero.video` in src/data/home.ts still declares 848×624, the size of the
   * file being replaced. The aspect is the same so nothing moves, but the
   * numbers should become 1024×754 in the commit that lands the recording.
   */
  output: 'hero',
  /**
   * Measured against the app's own stylesheet, not chosen.
   *
   * 1024 is a floor, not a preference: `client-interview-chat.component.scss`
   * turns the composer into a single row at `min-width: 1024px` and lets it
   * wrap below that. A 900px capture records the tablet composer — input on
   * one row, the mic and send buttons full-width underneath — which is not
   * the screen a desktop visitor is being shown.
   *
   * It is also a ceiling. The messages cap at `max-width: 860px` and the
   * bubbles at 36rem, so every pixel past about 1024 is empty margin that
   * shrinks the 15px message text once the video is scaled into the hero
   * frame. 1024 is the one width that is both.
   *
   * The height matches the aspect of the file this replaces (848×624, 1.359)
   * so the hero block on the homepage keeps its exact height and nothing
   * below it moves.
   */
  viewport: { width: 1024, height: 754 },

  async steps(page, { baseURL }) {
    await installPointer(page);

    const path = process.env.DEMO_INTERVIEW_PATH;
    if (!path) {
      throw new Error(
        'DEMO_INTERVIEW_PATH is not set. Point it at a disposable interview, ' +
          'e.g. /interview/<projectId>/chat — never a real client.',
      );
    }

    await page.goto(`${baseURL}${path}`, { waitUntil: 'domcontentloaded' });

    const box = page.getByPlaceholder('Type your message here...');
    const agent = page.locator(AGENT_TURNS);

    // The opening question is the first thing worth seeing, and it arrives
    // from a live agent, so wait for the text rather than for the element:
    // an empty bubble is on the page for about a second before it fills, and
    // a fixed delay here records a blank panel.
    await box.waitFor({ state: 'visible', timeout: 40_000 });
    await agent.first().waitFor({ state: 'visible', timeout: 60_000 });
    await page.waitForFunction(
      (sel) => (document.querySelector(sel)?.textContent ?? '').trim().length > 40,
      AGENT_TURNS,
      { timeout: 60_000 },
    );

    const asked = await agent.count();

    // Long enough to read the question. A viewer who has not read it has no
    // reason to care what the answer is.
    await page.waitForTimeout(2200);

    await pointerClick(page, box, { settle: 500 });

    // Typed, not filled. The keystrokes are the point: this is a person
    // talking, and `fill` makes a wall of text appear at once.
    await box.pressSequentially(ANSWER, { delay: 34 });
    await page.waitForTimeout(500);

    // The send button, not Enter. A keypress is invisible on a silent video,
    // and the click is what tells the viewer a person did that.
    await pointerClick(page, page.getByRole('button', { name: 'Send', exact: true }), {
      settle: 400,
    });

    // Wait for the next question, not for a duration: the reply is a live LLM
    // turn and takes anywhere from three seconds to thirty.
    await agent.nth(asked).waitFor({ state: 'visible', timeout: 90_000 });
    await page.waitForFunction(
      ([sel, n]) => {
        const el = document.querySelectorAll(sel)[n];
        return (el?.textContent ?? '').trim().length > 40;
      },
      [AGENT_TURNS, asked],
      { timeout: 90_000 },
    );

    // Held on the follow-up, so the loop restarts on the beat that matters
    // rather than mid-animation.
    await page.waitForTimeout(3000);
  },
};
