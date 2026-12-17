/**
 * An interview to record against, made by the API, with nobody logging in.
 *
 * The demo that matters — a client answering — needs a live interview, and a
 * live interview needs a project, and a project needs a signed-in provider.
 * That used to mean `pnpm demo:login`: a browser opens, a human signs in by
 * magic link, and Playwright keeps the session. It is a bad foundation for
 * something that should be re-runnable. The token it saves is good for 24
 * hours, so the saved file and any CI secret made from it die on the clock,
 * and the one step nobody can automate is in the middle of the pipeline.
 *
 * Against a local stack none of that is necessary. The product has ordinary
 * password sign-in, the catalog is an API, creating a project is an API, and
 * claiming an interview as the client is an unauthenticated PATCH — the link
 * is the capability, which is the whole design of a client interview. So the
 * fixture is six calls and no browser.
 *
 *   sign in            POST /api/auth/sign-in
 *   domains            GET  /api/interview-setup/domains
 *   professions        GET  /api/interview-setup/professions
 *   services           GET  /api/interview-setup/services
 *   create project     POST /api/projects
 *   claim as client    PATCH /api/projects/:id/client-details  -> the token
 *
 * **It makes real rows wherever it is pointed**: a project, a client, a chat
 * and a live LangGraph thread, every run. On a local stack that is a few cents
 * of tokens and rows nobody will ever look at. On production it is a few cents
 * and a row in the customer database, which is why it was local-only at first.
 *
 * It is no longer, and the reason is the hero demo. A client answering is the
 * claim the homepage rests on, it can only be recorded inside a real
 * interview, and **the interview has to be a fresh one every time**: the
 * scenario's answer is written to fit the opening question, so a second
 * recording against a reused interview shows the agent asking about a budget
 * while the client talks about their company size. A pinned
 * `DEMO_INTERVIEW_PATH` cannot give that — one recording and the interview has
 * history — and it does not even give the first one, since the chat needs the
 * client token in `sessionStorage` and an interview reached without it lands
 * on the client sign-in screen instead.
 *
 * So the host policy is `providerCredentials`, the same one the sign-in path
 * uses, and it is stated in one place rather than two: the environment pair
 * reaches any host, the local file only a local one. What it creates on a
 * non-local host is named `Demo recording <timestamp>` with a client at
 * `@northwind.test`, so the rows it leaves are one query to find and to
 * remove, and it says so in the log as it goes.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

/** Where the local provider account lives. Outside the repository, as a credential should be. */
export const CREDENTIALS = path.join(os.homedir(), '.structed-demo-local.json');

const LOCAL = /^https?:\/\/(127\.0\.0\.1|localhost|\[::1\])(:\d+)?$/;

const json = async (res) => {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
};

const call = async (baseURL, method, route, { body, token } = {}) => {
  const res = await fetch(`${baseURL}/api${route}`, {
    method,
    headers: {
      'content-type': 'application/json',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const payload = await json(res);
  if (res.status >= 300) {
    const detail = typeof payload === 'string' ? payload : JSON.stringify(payload);
    throw new Error(`${method} ${route} answered ${res.status}: ${detail.slice(0, 300)}`);
  }
  return payload;
};

/**
 * The interview the recording is made against.
 *
 * A **fresh** one, every time, and that is not laziness about cleaning up: the
 * scenario's answer is written to fit the opening question. Resume an
 * interview half way through and the agent asks about a budget while the
 * client answers with their company size, and the video shows the product
 * failing to listen.
 */
export async function provisionInterview({ baseURL, credentials = CREDENTIALS } = {}) {
  // Which account, and whether this host may be reached at all. One policy,
  // shared with the sign-in path, so there is a single answer to "may this run
  // touch production" rather than two that can disagree.
  const { email, password, from } = providerCredentials({ baseURL, credentials });
  const { accessToken } = await call(baseURL, 'POST', '/auth/sign-in', {
    body: { email, password },
  });

  const domains = await call(baseURL, 'GET', '/interview-setup/domains', { token: accessToken });
  const domainId = (domains.find((d) => d.isDefault) ?? domains[0])?.domainId;

  const professions = await call(
    baseURL,
    'GET',
    `/interview-setup/professions?domainId=${encodeURIComponent(domainId)}`,
    { token: accessToken },
  );
  // Writing and copy, because the brief it produces is the one the homepage
  // talks about. Falls back rather than throwing: a taxonomy edit should not
  // break a recording.
  const professionId =
    (professions.find((p) => /writing|copy|content/i.test(p.professionId)) ?? professions[0])
      ?.professionId;

  const services = await call(
    baseURL,
    'GET',
    `/interview-setup/services?professionId=${encodeURIComponent(professionId)}&domainId=${encodeURIComponent(domainId)}`,
    { token: accessToken },
  );
  const serviceId =
    (services.find((s) => /email/i.test(s.serviceId)) ?? services[0])?.serviceId;

  const project = await call(baseURL, 'POST', '/projects', {
    token: accessToken,
    body: {
      name: `Demo recording ${new Date().toISOString().slice(0, 16)}`,
      projectNicknameOrClientName: 'Northwind Studio',
      clientIndustryOrSector: 'B2B software',
      deliverableService: 'Email marketing',
      // What the provider wrote for us. Deliberately thin: the demo is about
      // the agent getting what is missing, so it must be missing.
      rawClientRequest:
        'The client wants a welcome sequence for new trial users. Nothing has been written yet.',
      domainId,
      professionId,
      serviceId,
    },
  });

  if (!LOCAL.test(baseURL)) {
    // Loud, and on a non-local host only. A recording that quietly left a
    // project in the customer database would be found by whoever next opened
    // the projects list, which is the wrong way to learn it.
    console.log(`· created ${project.id} on ${baseURL}, as ${email} (from ${from})`);
    console.log('  A real project, client and interview thread. Named "Demo recording ..." so it can be found again.');
  }

  // Unauthenticated on purpose — this is the client arriving at the link. It
  // can only happen once per project, which is the other reason the fixture is
  // a new project each time.
  const client = await call(baseURL, 'PATCH', `/projects/${project.id}/client-details`, {
    body: { name: 'Alex Mercer', email: 'alex@northwind.test' },
  });

  // **Start the interview here, not in the browser.**
  //
  // Left to the page, the chat component calls `initializeInterview` because
  // `started_at` is null, and its own auto-retry decides whether to call it
  // again by looking at how many messages are on screen rather than at what
  // the server is doing. On a fresh interview that check runs before the
  // first message has rendered, so it starts a second one: two greetings,
  // 543ms apart, both persisted — seen in `chat_messages` on two recordings
  // out of two, and in frame on both.
  //
  // Starting it over the API sets `started_at`, so the page takes its
  // load-the-transcript branch and the retry cannot fire. The recording then
  // opens on an interview already under way, which is what the hero caption
  // has always claimed it shows.
  //
  // The duplicate itself is the app's to fix; this only keeps it out of the
  // recording.
  await startInterview(baseURL, project.clientInterview.chatId, project.id, client.accessToken);

  return {
    projectId: project.id,
    path: `/interview/${project.id}/chat`,
    // Held in sessionStorage by the app, under this key, so a recording has to
    // put it there before the first navigation rather than sign in.
    token: client.accessToken,
    storageKey: `client_interview_token_${project.id}`,
    taxonomy: { domainId, professionId, serviceId },
  };
}

/**
 * Drives the opening turn to completion, server-side.
 *
 * The endpoint answers server-sent events, and the client's token goes in
 * `Structed-Client-Interview-API-Key` — not in `Authorization`, which is the
 * provider's. Draining the body is what waits for the turn: the agent writes
 * its greeting while the stream is open, and returning early would leave the
 * recording to open on an interview that has started but has nothing in it.
 */
async function startInterview(baseURL, chatId, projectId, clientToken) {
  const res = await fetch(`${baseURL}/api/client-interview-chat/${chatId}/initialize`, {
    method: 'POST',
    headers: {
      accept: 'text/event-stream',
      'Structed-Client-Interview-API-Key': clientToken,
    },
  });
  if (!res.ok) {
    throw new Error(`could not start the interview: ${res.status} ${await res.text()}`);
  }
  // Read to the end rather than parse: nothing here needs the events, only
  // the turn being over.
  const reader = res.body.getReader();
  for (;;) {
    const { done } = await reader.read();
    if (done) break;
  }
}

/**
 * Which account to sign in as, and which hosts that account may reach.
 *
 * **Where the credentials come from is the host policy.** There is no flag for
 * it and no allowlist of hostnames, because the two sources already differ in
 * exactly the way the policy needs:
 *
 *   DEMO_PROVIDER_EMAIL + DEMO_PROVIDER_PASSWORD   any host, CI included
 *   ~/.structed-demo-local.json                    local stacks only
 *
 * The environment pair is put there by a person, in a secret store, for one
 * particular product and for a demo account with no real clients in it. The
 * file is written by `pnpm demo:account`, which refuses to create an account
 * anywhere but a local stack — so a file credential is a local credential by
 * construction, and letting one reach production would mean a password
 * generated on a laptop opening the customer app.
 */
function providerCredentials({ baseURL, credentials }) {
  const email = process.env.DEMO_PROVIDER_EMAIL;
  const password = process.env.DEMO_PROVIDER_PASSWORD;
  if (email && password) {
    return { email, password, from: 'DEMO_PROVIDER_EMAIL / DEMO_PROVIDER_PASSWORD' };
  }
  // Half a pair is a misconfiguration, not a reason to fall back. Falling back
  // would sign in as the local account against the host the half-set pair was
  // meant for, or refuse a host it should have reached — and both read, from
  // the outside, as "the demo pipeline is broken".
  if (email || password) {
    throw new Error(
      'Only half of the provider credentials is set: DEMO_PROVIDER_EMAIL is ' +
        `${email ? 'set' : 'missing'} and DEMO_PROVIDER_PASSWORD is ` +
        `${password ? 'set' : 'missing'}.`,
    );
  }
  if (!LOCAL.test(baseURL)) {
    throw new Error(
      `refusing to sign in to ${baseURL} from ${credentials}: that file holds a ` +
        'local stack\'s account. For any other host set DEMO_PROVIDER_EMAIL and ' +
        'DEMO_PROVIDER_PASSWORD.',
    );
  }
  if (!fs.existsSync(credentials)) {
    throw new Error(
      `no local provider account at ${credentials}.\n` + 'Make one with: pnpm demo:account --url ' + baseURL,
    );
  }
  const file = JSON.parse(fs.readFileSync(credentials, 'utf8'));
  return { email: file.email, password: file.password, from: credentials };
}

/**
 * A signed-in provider, as a Playwright `storageState`, with nobody logging in.
 *
 * The scenarios that record the provider's own screens — the setup flow, the
 * documents that come back — are behind the app's login, and the product signs
 * in by magic link, which a scenario cannot click in an inbox. That is what
 * `pnpm demo:login` was for, and why those recordings were a same-day job: the
 * token it saved lived 24 hours, so a CI secret made from it was dead before
 * the second run and the one step nobody can automate sat in the middle of the
 * pipeline.
 *
 * The product also has ordinary password sign-in (`POST /auth/sign-in`, beside
 * the magic link), so this is one request and the token is minted fresh on
 * every run. The app keeps it in localStorage under `accessToken`
 * (`AuthService`), so the state returned here is the one the browser would
 * have built itself.
 */
export async function providerSession({ baseURL, credentials = CREDENTIALS } = {}) {
  const { email, password, from } = providerCredentials({ baseURL, credentials });
  const { accessToken } = await call(baseURL, 'POST', '/auth/sign-in', { body: { email, password } });
  // The account, never the token. A log says which identity recorded the demo;
  // a token in a log is a live session for as long as it lasts.
  console.log(`· signed in as ${email}, from ${from}`);
  return {
    cookies: [],
    origins: [
      {
        origin: baseURL,
        localStorage: [
          { name: 'accessToken', value: accessToken },
          // Onboarding gate. The account has been through it; saying so here
          // keeps the scenario off the survey screen it would otherwise land
          // on, which is not the screen anyone asked to record.
          { name: 'surveyPassed', value: 'true' },
        ],
      },
    ],
  };
}
