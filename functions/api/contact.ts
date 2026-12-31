/**
 * Cloudflare Pages Function. The contact form's backend: mails the message to
 * us through Brevo, then saves the sender as a Brevo contact.
 *
 * On Framer this form posted into Framer's own hosted endpoint, which means
 * leaving Framer stops the submissions arriving and nothing says so. This is
 * the replacement, and it has to exist before the DNS cutover.
 *
 * Environment variables, set on the Pages project and never committed:
 *   BREVO_API_KEY    a v3 API key (`xkeysib-`), not an SMTP key (`xsmtpsib-`)
 *   CONTACT_TO       where submissions go, comma separated
 *   CONTACT_FROM     a verified sender on the domain
 *   BREVO_LIST_ID    optional: the list a sender is added to
 *
 * `tools/ship.mjs` refuses to publish while any of the first three is missing.
 */
interface Env {
  BREVO_API_KEY: string;
  CONTACT_TO: string;
  CONTACT_FROM: string;
  BREVO_LIST_ID?: string;
}

const MAX = { name: 120, email: 200, company: 160, phone: 60, message: 5000 };

export const onRequestPost: PagesFunction<Env> = async ({ request, env, waitUntil }) => {
  // With scripts off the browser posts the form itself and shows whatever comes
  // back, so that visitor gets a page rather than a line of JSON.
  const json = (body: Reply, status: number) =>
    (request.headers.get('accept') ?? '').includes('text/html')
      ? page(body, status)
      : new Response(JSON.stringify(body), {
          status,
          headers: { 'content-type': 'application/json' },
        });

  if (!env.BREVO_API_KEY || !env.CONTACT_TO || !env.CONTACT_FROM) {
    // Loud rather than silent: a form that accepts a submission and drops it is
    // worse than one that is plainly broken, because nobody finds out.
    console.error('contact: BREVO_API_KEY, CONTACT_TO or CONTACT_FROM is not set');
    return json({ error: 'The contact form is not configured yet.' }, 503);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json({ error: 'Could not read the form.' }, 400);
  }

  const field = (n: string) => String(form.get(n) ?? '').trim();

  // A hidden field a person never sees and a bot fills in. Answering 200 keeps
  // the bot from retrying with a different shape.
  if (field('website')) return json({ ok: true }, 200);

  const data = {
    name: field('name'),
    email: field('email'),
    company: field('company'),
    phone: field('phone'),
    message: field('message'),
  };

  const errors: Record<string, string> = {};
  if (!data.name) errors.name = 'Required';
  if (!data.email) errors.email = 'Required';
  else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.email)) errors.email = 'That does not look like an email address';
  if (!data.message) errors.message = 'Required';
  for (const [k, limit] of Object.entries(MAX)) {
    if (data[k as keyof typeof data].length > limit) errors[k] = `Too long, ${limit} characters maximum`;
  }
  if (Object.keys(errors).length) return json({ errors }, 422);

  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': env.BREVO_API_KEY, 'content-type': 'application/json' },
    body: JSON.stringify({
      // The visitor is the reply-to, not the sender: sending as them would fail
      // SPF for their domain and land the notification in spam.
      sender: { email: env.CONTACT_FROM, name: 'structed.ai contact form' },
      replyTo: { email: data.email, name: data.name },
      to: env.CONTACT_TO.split(',').map((email) => ({ email: email.trim() })),
      subject: `Contact form: ${data.name}${data.company ? ` (${data.company})` : ''}`,
      textContent: [
        `Name: ${data.name}`,
        `Email: ${data.email}`,
        data.company && `Company: ${data.company}`,
        data.phone && `Phone: ${data.phone}`,
        '',
        data.message,
        '',
        `Sent from ${request.headers.get('referer') ?? 'structed.ai'}`,
      ]
        .filter(Boolean)
        .join('\n'),
    }),
  });

  if (!res.ok) {
    console.error('contact: brevo returned', res.status, await res.text().catch(() => ''));
    return json({ error: 'We could not send that just now. Please email support@structed.ai.' }, 502);
  }

  // After the mail, and never in its way: the message has reached a person, so
  // a contact that fails to save is ours to notice and not the sender's to retry.
  waitUntil(saveContact(env, data));

  return json({ ok: true }, 200);
};

/**
 * The phone and the message stay in the email. Brevo rejects the whole contact
 * over a phone number it cannot parse, or one another contact already has.
 *
 * Nothing here is marketing consent. The form does not ask for it, so this list
 * is people to answer, not people to send a newsletter to.
 */
async function saveContact(env: Env, data: { name: string; email: string }) {
  const [first, ...rest] = data.name.split(/\s+/);
  const listId = Number(env.BREVO_LIST_ID);
  try {
    const res = await fetch('https://api.brevo.com/v3/contacts', {
      method: 'POST',
      headers: { 'api-key': env.BREVO_API_KEY, 'content-type': 'application/json' },
      body: JSON.stringify({
        email: data.email,
        attributes: { FIRSTNAME: first, ...(rest.length && { LASTNAME: rest.join(' ') }) },
        ...(listId && { listIds: [listId] }),
        updateEnabled: true,
      }),
    });
    if (!res.ok) console.error('contact: brevo did not save the contact', res.status, await res.text());
  } catch (e) {
    console.error('contact: brevo did not save the contact', e);
  }
}

interface Reply {
  ok?: true;
  error?: string;
  errors?: Record<string, string>;
}

/** Only our own strings reach this page, never what the visitor typed. */
function page(body: Reply, status: number) {
  const heading = body.ok ? 'Message sent' : 'Your message was not sent';
  const text = body.ok
    ? 'Thank you. We will reply by email.'
    : (body.error ??
      Object.entries(body.errors ?? {})
        .map(([field, why]) => `${field}: ${why}`)
        .join('. '));
  return new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>${heading} | Structed</title></head><body style="font:18px/1.5 system-ui;max-width:36rem;margin:4rem auto;padding:0 1rem"><h1>${heading}</h1><p>${text}</p><p><a href="/contact">Back to the contact page</a></p></body></html>`,
    { status, headers: { 'content-type': 'text/html; charset=utf-8' } },
  );
}
