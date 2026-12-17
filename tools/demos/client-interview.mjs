import { installPointer, pointerClick } from './_pointer.mjs';

/**
 * What the client sees: the agent asks, the client answers in their own words,
 * the agent asks the next thing. This is the claim the whole homepage rests
 * on — it is the hero video — and the file serving it today is a re-encode of
 * a Framer original that nobody can re-make.
 *
 * It needs an interview, and it makes one: `needs: 'interview'` below, so the
 * run provisions it through the API and nobody signs in anywhere. All it wants
 * is the provider account.
 *
 *   DEMO_PROVIDER_EMAIL=... DEMO_PROVIDER_PASSWORD=... pnpm demo client-interview
 *   pnpm demo client-interview --url http://127.0.0.1:4300   # a local stack
 *
 * It is never pointed at an interview that already exists. A real customer's
 * is a data incident that is published before anyone notices it, and anybody
 * else's cannot be reached anyway: see the note in steps() on the guard.
 *
 * **The interview must be a fresh one, nobody's first answer given yet.**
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

/**
 * Resolves once the agent has actually finished its turn.
 *
 * Three conditions, and each one is here because the two before it were not
 * enough. Measured on a local stack, the second after a client message sends:
 *
 *   0.0s  len=275  streaming=0  thinking=3     <- the agent is thinking
 *   2.9s  len=270  streaming=1  thinking=0     <- the reply starts arriving
 *   4.9s  len=380  streaming=0  thinking=0     <- done
 *
 * Quiescence alone returns at 1.5s, in the middle of the first line: nothing
 * had changed, because nothing had started. The streaming flag alone has the
 * same hole, being 0 both before and after. And waiting for the new turn to
 * appear does not help either, since the thinking indicator is itself inside
 * a message element.
 *
 * So: the text has to have moved off what it was before the send, nothing may
 * be thinking or streaming, and it all has to hold still. The recording ended
 * mid-sentence three times before this.
 */
async function settle(page, locator, { quiet = 1500, timeout = 90_000, from = null } = {}) {
  const busy = page.locator('.client-chat__message--streaming, [class*="thinking"]');
  const deadline = Date.now() + timeout;
  let last = null;
  let since = Date.now();
  while (Date.now() < deadline) {
    const now = (await locator.allInnerTexts()).join('\u0000');
    if (now !== last) {
      last = now;
      since = Date.now();
    } else if (
      now.trim().length > 40 &&
      (from === null || now !== from) &&
      Date.now() - since >= quiet &&
      (await busy.count()) === 0
    ) {
      return now;
    }
    await page.waitForTimeout(200);
  }
  throw new Error(`the agent was still talking after ${timeout}ms, or never started`);
}

/** The agent's turns. The client's carry `--user`. */
const AGENT_TURNS = '.client-chat__message:not(.client-chat__message--user)';

export default {
  name: 'A client answers an interview',
  /**
   * Not `signIn`, even though it ends up signing in: what this records is the
   * client's side, and what it needs is an interview to record, which the run
   * provisions for it. Saying so here is what lets `pnpm demo` provision
   * without a flag, and `pnpm demo:doctor` answer "can I record this right
   * now" without running it.
   */
  needs: 'interview',
  /**
   * The homepage hero, replaced in place. Recording this to
   * `client-interview.mp4` would leave a new file next to the `hero.mp4` the
   * page actually plays, and the run would report success while the site
   * carried on showing the Framer original.
   */
  output: 'hero',
  /** The page is blank for about this long while the app boots. */
  trimStart: 0.6,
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

  async steps(page, { baseURL, fixture }) {
    await installPointer(page);

    // The fixture made one, which is now the only way in.
    //
    // `DEMO_INTERVIEW_PATH` used to be the other, and it never worked:
    // `clientInterviewGuard` sends an in-progress interview reached without
    // the client token in `sessionStorage` to `/interview/:id/sign-in`, and
    // only the fixture has that token. A pinned link would have recorded the
    // client sign-in screen — and even with a token it is good for exactly one
    // recording, because this scenario's answer is written for the opening
    // question and sending it gives the interview a history.
    const path = fixture?.path;
    if (!path) {
      throw new Error(
        'No interview to record. This scenario declares `needs: \'interview\'`, ' +
          'so `pnpm demo` provisions one — which means it needs the provider ' +
          'credentials: DEMO_PROVIDER_EMAIL and DEMO_PROVIDER_PASSWORD for a ' +
          'remote host, ~/.structed-demo-local.json for a local stack.',
      );
    }

    await page.goto(`${baseURL}${path}`, { waitUntil: 'domcontentloaded' });

    const box = page.getByPlaceholder('Type your message here...');
    const agent = page.locator(AGENT_TURNS);

    await box.waitFor({ state: 'visible', timeout: 40_000 });

    // No scroll fix here, deliberately. The violet header looks cut off at the
    // top of the frame and it is not: `client-interview-layout.component.scss`
    // gives it `border-radius: 0 0 18px 18px`, square on top by design, and
    // the messages area below it is its own `overflow-y: auto` box sized to
    // `100dvh - header`. The window itself never scrolls, so a
    // `window.scrollTo(0, 0)` here is a no-op dressed up as a fix.

    // Wait for the agent to stop talking, not for it to start.
    //
    // The first version waited for one turn to hold more than forty
    // characters, which is true a second into a stream that runs for ten, and
    // true again while a second opening turn is still arriving. Both produced
    // a recording that types over the agent mid-sentence. `settle` watches the
    // text of every agent turn and returns once it has not changed for a
    // while, which is the only definition of "it has finished" that does not
    // assume how many turns there are or how long they take.
    const opening = await settle(page, agent, { quiet: 2000, timeout: 90_000 });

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

    // The follow-up, in full. A live turn takes anywhere from three seconds to
    // thirty, and `from` is what stops this returning during the pause before
    // it starts.
    await settle(page, agent, { quiet: 1800, timeout: 120_000, from: opening });

    // Held on the follow-up, so the loop restarts on the beat that matters
    // rather than mid-animation.
    await page.waitForTimeout(2200);
  },
};
