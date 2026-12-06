#!/usr/bin/env node
/**
 * The one-time local provider account the fixture signs in as.
 *
 *   pnpm demo:account --url http://127.0.0.1:4300 \
 *     --backend-log /path/to/backend.log
 *
 * Sign-up, then verification, then sign-in — all over HTTP, no browser. The
 * only part that is not an API call is the verification token, which the
 * product emails. A local backend runs with `MAIL_ADAPTER=log`, so the email
 * is in its output: point `--backend-log` at wherever the backend is writing
 * and this reads it from there.
 *
 * Without the log the account is made but unverified, and this says so rather
 * than pretending. Verifying it by hand is a single PATCH away, or run the
 * backend with its output to a file and try again.
 *
 * The password is generated here and written to ~/.structed-demo-local.json
 * with owner-only permissions. It is never printed: a credential that goes to
 * a terminal ends up in a scrollback, a screenshot or a chat.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import { CREDENTIALS } from './demo-fixture.mjs';

const args = process.argv.slice(2);
const flag = (n, d) => (args.indexOf(`--${n}`) === -1 ? d : args[args.indexOf(`--${n}`) + 1]);

const baseURL = flag('url', 'http://127.0.0.1:4300');
const logPath = flag('backend-log');

if (!/^https?:\/\/(127\.0\.0\.1|localhost|\[::1\])(:\d+)?$/.test(baseURL)) {
  console.error(`refusing to create an account on ${baseURL}: this is for a local stack.`);
  process.exit(2);
}

const post = async (route, body) => {
  const res = await fetch(`${baseURL}/api${route}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  let payload;
  try {
    payload = JSON.parse(text);
  } catch {
    payload = text;
  }
  return { status: res.status, payload };
};

const email = `demo+${Date.now()}@local.test`;
// 16 random bytes, plus the character classes the validator wants.
const password = `${crypto.randomBytes(16).toString('base64url')}Aa1!`;

const signUp = await post('/auth/sign-up', { fullName: 'Demo Recorder', email, password });
if (signUp.status >= 300) {
  console.error('sign-up failed:', signUp.status, JSON.stringify(signUp.payload).slice(0, 300));
  process.exit(1);
}
console.log(`· signed up ${email}`);

if (logPath && fs.existsSync(logPath)) {
  const log = fs.readFileSync(logPath, 'utf8');
  const token = [...log.matchAll(/verify-email\?token=([A-Za-z0-9._-]+)/g)].pop()?.[1];
  if (token) {
    const verified = await post('/auth/verify-email', { token });
    console.log(
      verified.status < 300
        ? '· verified from the backend log'
        : `· verification failed: ${verified.status}`,
    );
  } else {
    console.log('· no verification link in the log yet');
  }
} else if (logPath) {
  console.log(`· no backend log at ${logPath}`);
}

const signIn = await post('/auth/sign-in', { email, password });
if (signIn.status >= 300) {
  console.error(
    '\nThe account exists but cannot sign in yet — almost always an unverified email.',
  );
  console.error('Point --backend-log at the local backend output and run this again.');
  process.exit(1);
}

fs.writeFileSync(CREDENTIALS, JSON.stringify({ email, baseURL, password }, null, 2));
fs.chmodSync(CREDENTIALS, 0o600);
console.log(`\nReady. Credentials in ${CREDENTIALS} (owner-only, not printed here).`);
console.log('Record against it with:');
console.log(`  pnpm demo client-interview --url ${baseURL} --fixture`);
