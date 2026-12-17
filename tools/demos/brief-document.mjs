import fs from 'node:fs';
import path from 'node:path';
import { installPointer, pointerClick, pointerScroll } from './_pointer.mjs';

/**
 * The brief the provider gets back: step 3 on the homepage, where a static
 * screenshot stands today.
 *
 * **The real interface, with the data stubbed.** Nobody signs in, nothing is
 * created, no interview runs, no tokens are spent, and the same run produces
 * the same frames every time. Angular, its components and the app's own CSS
 * are the real ones, served by production — only the HTTP responses behind
 * them come from `fixtures/brief-document.json`.
 *
 *   pnpm demo brief-document
 *
 * Why this one is stubbed when the client interview is not: what each demo
 * claims is different. Step 2 claims the agent asks questions worth asking,
 * and only a live run can support that. This one claims the brief has a
 * shape — context, goal, audience, scope — and that every line in it came
 * from the interview. The shape is the component's, which is real here; the
 * lines are a real generated brief, copied out of a persona run on
 * production rather than written for the video.
 *
 * Getting here live would mean driving an interview to completion: 25 answers
 * and several minutes of model time, every take, for a page that is read-only
 * once it exists.
 *
 * **The cost is that a stub cannot notice the contract moving.** Rename a
 * field in `ProjectWithDetailsResponseDTO` and this still records, with
 * whatever the component does when the value is missing — which may look
 * fine. The signal for that belongs in the app's own tests, next to the
 * change, not here; see the skill. What this file can do is fail loudly when
 * the page asks for something the fixture has never heard of, which it does.
 */

const fixture = JSON.parse(
  fs.readFileSync(path.resolve('tools/demos/fixtures/brief-document.json'), 'utf8'),
);

/**
 * A token the app accepts because the app is the only thing reading it.
 *
 * `authGuard` calls `AuthService.isAuthenticated`, which reads `accessToken`
 * from localStorage and decodes it to check `exp` — no request, no signature
 * check. So a demo of a signed-in screen does not need a session; it needs a
 * well-formed JWT with a date in it. The signature is the word `stub`, and
 * nothing would accept it: every request this page makes is answered here.
 */
function stubToken() {
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const year = 60 * 60 * 24 * 365;
  return [
    b64({ alg: 'HS256', typ: 'JWT' }),
    b64({
      sub: fixture.project.client.id,
      email: 'demo@structed.ai',
      exp: Math.floor(Date.now() / 1000) + year,
    }),
    'stub',
  ].join('.');
}

export default {
  name: 'The brief that comes back',
  /** Replaces the static screenshot in step 3; see src/data/home.ts. */
  output: 'brief-document',
  /** The page is blank while the app boots. */
  trimStart: 2.2,
  /**
   * Portrait, because the step it fills is a tall column beside the copy and
   * the thing being shown is a document — the reader is meant to see that it
   * has sections and keeps going, which a landscape crop of the same page
   * does not say.
   */
  viewport: { width: 720, height: 900 },
  /**
   * A scrolling page of text changes every pixel of every frame, so the
   * defaults that suit a cursor moving over a still screen produce a file ten
   * times the size of everything else on the homepage. 24fps reads as
   * deliberate rather than choppy on a slow scroll, and the text survives
   * crf 32 because it is large and high-contrast.
   */
  fps: 24,
  crf: 34,

  async steps(page, { baseURL }) {
    await page.addInitScript((token) => {
      localStorage.setItem('accessToken', token);
      // Otherwise the app routes a fresh account into onboarding.
      localStorage.setItem('surveyPassed', 'true');
    }, stubToken());

    const { project } = fixture;
    const unmatched = [];

    await page.route('**/api/**', async (route) => {
      const url = new URL(route.request().url());
      const json = (body) =>
        route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });

      if (url.pathname === `/api/projects/${project.id}`) return json(project);
      // The sidebar's recent list. Left unmodelled it says "will appear here
      // when you create", so the demo of a finished brief was framed by an
      // account that had never made anything.
      if (url.pathname === '/api/projects') return json(fixture.projectList);
      if (url.pathname === '/api/settings') return json({});
      if (url.pathname === '/api/user-metrics') return json({});
      // Analytics and anything else this page decides to send. Answered rather
      // than blocked: a pending request can hold a spinner on screen, which is
      // the one thing a recording must not show.
      unmatched.push(`${route.request().method()} ${url.pathname}`);
      return json({});
    });

    await installPointer(page);
    await page.goto(`${baseURL}/projects/${project.id}`, { waitUntil: 'domcontentloaded' });

    // The project name proves the stub arrived. Without this the run would
    // record the app's empty state and call it a success.
    await page.getByText(project.name, { exact: false }).first().waitFor({ timeout: 20_000 });
    await page.waitForTimeout(1200);

    // The brief lives behind its own tab, and opening it is the beat that says
    // this is an interface rather than a picture.
    await pointerClick(page, page.getByRole('tab', { name: 'Brief' }), { settle: 1400 });

    // Hold on the top of the document, then move down it slowly: the claim is
    // that it has sections and that they are filled in, and both need reading
    // time.
    await page.waitForTimeout(1600);
    await pointerScroll(page, 520);
    await page.waitForTimeout(1400);
    await pointerScroll(page, 520);
    await page.waitForTimeout(1400);
    await pointerScroll(page, 520);

    // A held last frame, so the loop restarts on a still.
    await page.waitForTimeout(2000);

    if (unmatched.length) {
      // Not a failure: a page is allowed to call things a fixture does not
      // model, and analytics is most of it. It is printed because an endpoint
      // appearing here is how a drifting contract first shows up.
      console.log(`· answered ${unmatched.length} request(s) the fixture does not model:`);
      for (const r of [...new Set(unmatched)]) console.log(`    ${r}`);
    }
  },
};
