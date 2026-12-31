/** The contact form's Function, against a stand-in for Brevo. */
import assert from 'node:assert/strict';
import { onRequestPost } from '../../functions/api/contact.ts';

const env = { BREVO_API_KEY: 'k', CONTACT_TO: 'a@x.co, b@x.co', CONTACT_FROM: 'from@x.co', BREVO_LIST_ID: '7' };
const good = { name: 'Ada King Lovelace', email: 'ada@y.co', phone: '12', message: 'Hello' };

console.error = () => {};

async function send(fields, { vars = env, accept = 'application/json', reply = {} } = {}) {
  const calls = [];
  globalThis.fetch = async (url, init) => {
    const path = new URL(url).pathname;
    calls.push({ path, body: JSON.parse(init.body) });
    return new Response('{}', { status: reply[path] ?? 201 });
  };
  const form = new FormData();
  for (const [k, v] of Object.entries(fields)) form.set(k, v);
  const pending = [];
  const res = await onRequestPost({
    request: new Request('https://x.co/api/contact', { method: 'POST', body: form, headers: { accept } }),
    env: vars,
    waitUntil: (p) => pending.push(p),
  });
  await Promise.all(pending);
  return { status: res.status, type: res.headers.get('content-type'), text: await res.text(), calls };
}

// The defect it was removed for: no key, and nobody finds out.
assert.equal((await send(good, { vars: {} })).status, 503);

const ok = await send(good);
assert.equal(ok.status, 200);
assert.deepEqual(ok.calls.map((c) => c.path), ['/v3/smtp/email', '/v3/contacts']);
assert.deepEqual(ok.calls[0].body.to, [{ email: 'a@x.co' }, { email: 'b@x.co' }]);
assert.equal(ok.calls[0].body.replyTo.email, 'ada@y.co');
assert.deepEqual(ok.calls[1].body, {
  email: 'ada@y.co',
  attributes: { FIRSTNAME: 'Ada', LASTNAME: 'King Lovelace' },
  listIds: [7],
  updateEnabled: true,
});

// A list is optional.
const noList = await send(good, { vars: { ...env, BREVO_LIST_ID: undefined } });
assert.equal('listIds' in noList.calls[1].body, false);

// The message arrived, so a contact that did not save is not the sender's error.
assert.equal((await send(good, { reply: { '/v3/contacts': 400 } })).status, 200);

// The message did not arrive: say so, and save nobody.
const lost = await send(good, { reply: { '/v3/smtp/email': 401 } });
assert.equal(lost.status, 502);
assert.equal(lost.calls.length, 1);

// Bots and bad input never reach Brevo.
assert.equal((await send({ ...good, website: 'spam' })).calls.length, 0);
const bad = await send({ ...good, email: 'nope' });
assert.equal(bad.status, 422);
assert.equal(bad.calls.length, 0);

// Scripts off: a page, not JSON.
const page = await send(good, { accept: 'text/html,*/*' });
assert.match(page.type, /text\/html/);
assert.match(page.text, /Message sent/);

console.log('contact form: ok');
