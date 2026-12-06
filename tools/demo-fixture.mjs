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
 * **Local only, and meant to stay that way.** It makes a project, a client
 * row, a chat and a real LangGraph thread every time it runs. On a local
 * stack that is a few cents of tokens and rows nobody will ever look at; on
 * production it would be a trail of junk projects in the customer database,
 * which is the reason the setup scenario deliberately stops before creating
 * one.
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
  if (!LOCAL.test(baseURL)) {
    throw new Error(
      `refusing to provision a fixture against ${baseURL}. ` +
        'It creates a project, a client and a live interview thread on every run, ' +
        'which belongs on a local stack and not in a customer database.',
    );
  }
  if (!fs.existsSync(credentials)) {
    throw new Error(
      `no local provider account at ${credentials}.\n` +
        'Make one with: pnpm demo:account --url ' + baseURL,
    );
  }

  const { email, password } = JSON.parse(fs.readFileSync(credentials, 'utf8'));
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
 * A signed-in provider, as a Playwright `storageState`, with nobody logging in.
 *
 * The scenarios that record the provider's own screens — the setup flow — are
 * behind the app's login, and the product signs in by magic link, which a
 * scenario cannot click in an inbox. That is what `pnpm demo:login` was for,
 * and why those recordings were a same-day job.
 *
 * Locally there is no inbox to wait on: the account made by `pnpm demo:account`
 * has an ordinary password, so this is one POST. The app keeps the token in
 * localStorage under `accessToken` (`AuthService`), so the state it returns is
 * the one the browser would have built itself.
 *
 * Local only, for the same reason as the rest of this file: signing in is
 * harmless, but these are credentials on disk, and a demo run should never be
 * holding a production one.
 */
export async function providerSession({ baseURL, credentials = CREDENTIALS } = {}) {
  if (!LOCAL.test(baseURL)) {
    throw new Error(
      `refusing to sign in to ${baseURL} from the credentials file. ` +
        'It is for a local stack; use DEMO_STORAGE_STATE_PATH for anything else.',
    );
  }
  if (!fs.existsSync(credentials)) {
    throw new Error(
      `no local provider account at ${credentials}.\n` + 'Make one with: pnpm demo:account --url ' + baseURL,
    );
  }
  const { email, password } = JSON.parse(fs.readFileSync(credentials, 'utf8'));
  const { accessToken } = await call(baseURL, 'POST', '/auth/sign-in', { body: { email, password } });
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
