/**
 * When a saved browser session stops being one.
 *
 * The product's access token is a 24-hour JWT kept in localStorage, so a
 * `storageState` made from it is good for a day and no longer. Measured: a
 * login at 17:56 on 2 Dec 2026 was dead by 17:56 on 3 Dec, and the file on
 * disk and the DEMO_STORAGE_STATE secret made from it expired together.
 *
 * Worth checking before a browser is launched rather than after. A dead
 * session does not error — the app redirects to its sign-in page, so the run
 * either records a login form or waits out a locator timeout, and both read as
 * the scenario being broken.
 *
 * The token itself never leaves this module. Only its expiry does.
 */

/** @returns {{ exp: Date, expired: boolean } | null} null when there is nothing to read. */
export function sessionExpiry(state) {
  const token = (state?.origins ?? [])
    .flatMap((o) => o.localStorage ?? [])
    .find((i) => i.name === 'accessToken')?.value;
  if (!token) return null;

  const payload = token.split('.')[1];
  if (!payload) return null;
  let exp;
  try {
    exp = JSON.parse(Buffer.from(payload, 'base64url').toString()).exp;
  } catch {
    return null;
  }
  if (typeof exp !== 'number') return null;

  const at = new Date(exp * 1000);
  return { exp: at, expired: at.getTime() <= Date.now() };
}

/** "in 7 hours", "2 days ago" — the thing a reader actually wants. */
export function relative(when) {
  const mins = Math.round((when.getTime() - Date.now()) / 60_000);
  const ago = mins < 0;
  const n = Math.abs(mins);
  const unit = n < 90 ? [n, 'minute'] : n < 2160 ? [Math.round(n / 60), 'hour'] : [Math.round(n / 1440), 'day'];
  const text = `${unit[0]} ${unit[1]}${unit[0] === 1 ? '' : 's'}`;
  return ago ? `${text} ago` : `in ${text}`;
}
