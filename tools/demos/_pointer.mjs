/**
 * What a recording is missing without this: the viewer cannot see where the
 * clicks are happening. Playwright records the page, not the pointer, so a
 * menu opens and a field fills with nothing to connect the two, and it reads
 * as the interface doing things by itself rather than someone using it.
 *
 * Desktop gets a cursor that travels to the target and a ring that pulses on
 * the press. A phone gets neither: there is no cursor on a phone, and drawing
 * one is a lie about the product. It gets the touch ripple a phone draws.
 *
 * Everything is injected into the page and removed from no-one, because the
 * page is thrown away after the recording. It is `addInitScript`, so it
 * survives navigation.
 */

const OVERLAY = `
(() => {
  if (window.__demoPointer) return;
  const css = document.createElement('style');
  css.textContent = \`
    .__demo-cursor {
      position: fixed; z-index: 2147483647; top: 0; left: 0;
      width: 22px; height: 22px; margin: -2px 0 0 -2px;
      pointer-events: none; opacity: 0;
      transition: transform 520ms cubic-bezier(.33,.9,.3,1), opacity 180ms linear;
      will-change: transform;
    }
    .__demo-ring {
      position: fixed; z-index: 2147483646; top: 0; left: 0;
      width: 44px; height: 44px; margin: -22px 0 0 -22px; border-radius: 50%;
      pointer-events: none; opacity: 0;
      border: 2px solid rgba(82,53,239,.95);
      background: rgba(82,53,239,.14);
    }
    .__demo-ring.is-press { animation: __demo-press 520ms ease-out; }
    @keyframes __demo-press {
      0%   { opacity: 0;   transform: scale(.35); }
      22%  { opacity: 1;   transform: scale(.72); }
      100% { opacity: 0;   transform: scale(1.5); }
    }
  \`;
  document.documentElement.append(css);

  const cursor = document.createElement('div');
  cursor.className = '__demo-cursor';
  // A plain arrow, drawn rather than an emoji: an emoji renders differently on
  // every machine, and this has to look the same in every recording.
  cursor.innerHTML =
    '<svg viewBox="0 0 22 22" width="22" height="22">' +
    '<path d="M3 1.6 18.2 10 11 11.3 7.9 18.1Z" fill="#11101a" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/>' +
    '</svg>';
  const ring = document.createElement('div');
  ring.className = '__demo-ring';
  document.documentElement.append(ring, cursor);

  window.__demoPointer = {
    show(x, y) {
      cursor.style.transform = \`translate(\${x}px, \${y}px)\`;
      cursor.style.opacity = '1';
    },
    moveTo(x, y) {
      cursor.style.transform = \`translate(\${x}px, \${y}px)\`;
      cursor.style.opacity = '1';
    },
    press(x, y) {
      ring.style.transform = \`translate(\${x}px, \${y}px)\`;
      ring.classList.remove('is-press');
      void ring.offsetWidth;
      ring.classList.add('is-press');
    },
    hide() {
      cursor.style.opacity = '0';
    },
  };
})();
`;

/** Call once, before the first navigation. */
export async function installPointer(page, { mobile = false } = {}) {
  await page.addInitScript({ content: OVERLAY });
  page.__demoMobile = mobile;
}

const centre = async (locator) => {
  await locator.scrollIntoViewIfNeeded();
  const box = await locator.boundingBox();
  if (!box) throw new Error('the element the pointer was sent to has no box on screen');
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};

/**
 * Move, pause, press, click. The pauses are the point: a click that lands in
 * the same frame as the move reads as a jump cut.
 */
export async function pointerClick(page, locator, { settle = 650 } = {}) {
  const { x, y } = await centre(locator);
  if (!page.__demoMobile) {
    await page.evaluate(([px, py]) => window.__demoPointer?.moveTo(px, py), [x, y]);
    await page.waitForTimeout(560);
  }
  await page.evaluate(([px, py]) => window.__demoPointer?.press(px, py), [x, y]);
  await page.waitForTimeout(170);
  await locator.click();
  await page.waitForTimeout(settle);
}

/** Scroll in small steps. One big jump is unreadable at 30fps. */
export async function pointerScroll(page, distance, { steps = 10, pause = 60 } = {}) {
  const step = Math.round(distance / steps);
  for (let i = 0; i < steps; i++) {
    await page.mouse.wheel(0, step);
    await page.waitForTimeout(pause);
  }
}

/**
 * Wait for the page the scenario wants, or for the sign-in screen, whichever
 * the app decides on — and say which.
 *
 * Checking `page.url()` straight after `goto` does not work: the app is a
 * single page, it decides to redirect after its own bootstrap, and at that
 * moment the URL is still the one that was asked for. The scenario then waits
 * for a label that will never come and fails on a timeout that says nothing
 * about the real cause, which is a session that has expired.
 */
export async function requireSignedIn(page, marker, { timeout = 25_000 } = {}) {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    if (page.url().includes('/sign-in')) {
      throw new Error(
        'The saved session has expired: the app redirected to sign-in. ' +
          'Run `pnpm demo:login` again, and update the DEMO_STORAGE_STATE secret if CI uses it.',
      );
    }
    if (await marker.isVisible().catch(() => false)) return;
    await page.waitForTimeout(250);
  }
  throw new Error(
    `Neither the expected screen nor the sign-in page appeared within ${timeout}ms. ` +
      `The app is at ${page.url()}.`,
  );
}
