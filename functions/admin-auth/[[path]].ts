/**
 * Cloudflare Pages Function. The OAuth backend the editor at /admin needs.
 *
 * Sveltia CMS signs in by opening a popup at `base_url/<auth_endpoint>`, which
 * must redirect to GitHub, take the callback, exchange the code for a token
 * and hand it to the opener window through `postMessage`. Without it the
 * editor loads and the Sign in button does nothing — which is where /admin has
 * been since the repository was created.
 *
 * The usual answer is a separate Cloudflare Worker (`sveltia-cms-auth`). This
 * is the same protocol as a Pages Function instead, for two reasons: it ships
 * with the site rather than as a second thing to deploy and remember, and the
 * deploy token stays scoped to Pages and DNS — a Worker would have needed
 * `Workers Scripts: Edit` on top.
 *
 * Environment variables, set on the Pages project, never committed:
 *   GITHUB_CLIENT_ID      OAuth App client id
 *   GITHUB_CLIENT_SECRET  OAuth App client secret
 *   ALLOWED_DOMAINS       comma separated hostnames allowed to use this, `*` ok
 *
 * The message format, the handshake and the CSRF cookie are not ours to
 * invent: they are what the CMS listens for. They match sveltia-cms-auth.
 */
interface Env {
  GITHUB_CLIENT_ID?: string;
  GITHUB_CLIENT_SECRET?: string;
  ALLOWED_DOMAINS?: string;
}

const PROVIDER = 'github';
const CSRF_COOKIE = /\bcsrf-token=github_([0-9a-f]{32})\b/;
const SCOPES_ALLOWED = ['repo', 'public_repo', 'user', 'read:user', 'user:email'];
const SCOPE_DEFAULT = 'repo,user';

const ERRORS: Record<string, string> = {
  UNSUPPORTED_BACKEND: 'Your Git backend is not supported by the authenticator.',
  UNSUPPORTED_DOMAIN: 'Your domain is not allowed to use the authenticator.',
  MISCONFIGURED_CLIENT: 'GitHub App client ID or secret is not configured.',
  AUTH_CODE_REQUEST_FAILED: 'Failed to receive an authorization code. Please try again later.',
  CSRF_DETECTED: 'Potential CSRF attack detected. Authentication flow aborted.',
  TOKEN_REQUEST_FAILED: 'Failed to request an access token. Please try again later.',
  MALFORMED_RESPONSE: 'Server responded with malformed data. Please try again later.',
};

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** `ALLOWED_DOMAINS` as anchored regex sources. A `*` is the only wildcard. */
const domainPatterns = (allowed?: string): string[] =>
  (allowed ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => `^${escapeRe(s).replaceAll('\\*', '.+')}$`);

const hostAllowed = (hostname: string, patterns: string[]) =>
  patterns.some((p) => new RegExp(p).test(hostname));

/** JSON, safe to drop inside an inline <script>. */
const serialize = (value: unknown) => JSON.stringify(value ?? null).replaceAll('<', '\\u003c');

/**
 * The popup's reply. It waits for the opener to say hello, checks that the
 * opener's origin is one of ours, and only then posts the token.
 *
 * The origin of a message event is set by the browser and cannot be forged by
 * the sender, so it is the only trustworthy statement of who opened this
 * popup — `site_id` comes from the caller. An error carries no secret, so it
 * is passed through whatever the origin, otherwise a misconfigured domain
 * produces a popup that just sits there.
 */
function outputHTML(args: {
  env: Env;
  token?: string;
  refreshToken?: string;
  error?: string;
  errorCode?: string;
  provider?: string;
}): Response {
  const provider = args.provider ?? PROVIDER;
  const state = args.error ? 'error' : 'success';
  const content = args.error
    ? { provider, error: args.error, errorCode: args.errorCode }
    : { provider, token: args.token, refreshToken: args.refreshToken };

  const body = `<!doctype html><html><body><script>
  (() => {
    const trustedPatterns = ${serialize(domainPatterns(args.env.ALLOWED_DOMAINS))};
    const hasToken = ${serialize(!!args.token)};
    const handshake = ${serialize(`authorizing:${provider}`)};
    const message = ${serialize(`authorization:${provider}:${state}:${JSON.stringify(content)}`)};
    const isTrusted = (origin) => {
      try {
        const { hostname } = new URL(origin);
        return trustedPatterns.some((p) => new RegExp(p).test(hostname));
      } catch { return false; }
    };
    window.addEventListener('message', ({ data, origin }) => {
      if (data !== handshake) return;
      if (hasToken && trustedPatterns.length && !isTrusted(origin)) return;
      window.opener?.postMessage(message, origin);
    });
    window.opener?.postMessage(handshake, '*');
  })();
</script></body></html>`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/html;charset=UTF-8',
      // The page carries an access token.
      'Cache-Control': 'no-store',
      'Set-Cookie': 'csrf-token=deleted; HttpOnly; Max-Age=0; Path=/; SameSite=Lax; Secure',
    },
  });
}

const outputError = (errorCode: keyof typeof ERRORS, env: Env, provider?: string) =>
  outputHTML({ env, provider, error: ERRORS[errorCode], errorCode });

const configured = (env: Env) => Boolean(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET);

/** Step one: hand the browser to GitHub, with a CSRF token in a cookie. */
async function handleAuth(request: Request, env: Env): Promise<Response> {
  const { searchParams } = new URL(request.url);
  const provider = searchParams.get('provider') ?? '';
  const siteId = searchParams.get('site_id') ?? '';

  if (provider !== PROVIDER) {
    // Echo a plausible backend name so the CMS shows the error instead of
    // waiting for a message it will never accept.
    return outputError('UNSUPPORTED_BACKEND', env, /^[a-z-]+$/.test(provider) ? provider : 'unknown');
  }

  const patterns = domainPatterns(env.ALLOWED_DOMAINS);
  if (patterns.length && !hostAllowed(siteId, patterns)) {
    return outputError('UNSUPPORTED_DOMAIN', env);
  }
  if (!configured(env)) return outputError('MISCONFIGURED_CLIENT', env);

  const requested = (searchParams.get('scope') ?? '').split(/[\s,]+/).filter(Boolean);
  const scope = requested.length && requested.every((s) => SCOPES_ALLOWED.includes(s))
    ? requested.join(',')
    : SCOPE_DEFAULT;

  const csrf = crypto.randomUUID().replaceAll('-', '');
  const params = new URLSearchParams({ client_id: env.GITHUB_CLIENT_ID!, scope, state: csrf });

  return new Response('', {
    status: 302,
    headers: {
      Location: `https://github.com/login/oauth/authorize?${params}`,
      // SameSite=Lax so it survives GitHub's redirect back.
      'Set-Cookie': `csrf-token=github_${csrf}; HttpOnly; Path=/; Max-Age=600; SameSite=Lax; Secure`,
    },
  });
}

/** Step two: GitHub comes back with a code; swap it for a token. */
async function handleCallback(request: Request, env: Env): Promise<Response> {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const csrf = request.headers.get('Cookie')?.match(CSRF_COOKIE)?.[1];

  if (!code || !state) return outputError('AUTH_CODE_REQUEST_FAILED', env);
  if (!csrf || state !== csrf) return outputError('CSRF_DETECTED', env);
  if (!configured(env)) return outputError('MISCONFIGURED_CLIENT', env);

  let response: Response;
  try {
    response = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code,
        client_id: env.GITHUB_CLIENT_ID,
        client_secret: env.GITHUB_CLIENT_SECRET,
      }),
    });
  } catch {
    return outputError('TOKEN_REQUEST_FAILED', env);
  }

  // Read the body once, as text. Parsing straight to JSON loses the body on a
  // failure, which is how "malformed data" became a dead end: the message said
  // the response was wrong without saying what arrived.
  const raw = await response.text().catch(() => '');
  let result: Record<string, string> | undefined;
  try {
    result = JSON.parse(raw);
  } catch {
    /* handled below */
  }

  const token = result?.access_token;
  const refreshToken = result?.refresh_token;
  const error = result?.error;

  if (!token && !error) {
    // Nothing here is secret: the client secret is sent, never returned. A
    // snippet of what GitHub actually said beats a generic apology, and this
    // is an admin tool, not a public page.
    const snippet = raw.replace(/\s+/g, ' ').slice(0, 160);
    console.error(`admin-auth: token exchange HTTP ${response.status}: ${snippet}`);
    return outputHTML({
      env,
      error: `GitHub answered ${response.status} with: ${snippet || '(empty body)'}`,
      errorCode: 'MALFORMED_RESPONSE',
    });
  }

  // `error` carries GitHub's own code, e.g. `redirect_uri_mismatch`. Pass the
  // description too, which is the half that says how to fix it.
  if (!token) {
    return outputHTML({
      env,
      error: result?.error_description ? `${error}: ${result.error_description}` : error,
      errorCode: 'TOKEN_REQUEST_FAILED',
    });
  }

  return outputHTML({ env, token, refreshToken });
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env, params }) => {
  const segments = (params.path as string[] | undefined) ?? [];
  const step = segments[segments.length - 1] ?? '';

  if (step === 'auth') return handleAuth(request, env);
  if (step === 'callback') return handleCallback(request, env);
  return new Response('Not found', { status: 404 });
};

/**
 * The CMS posts here to refresh an expired token. An OAuth App's tokens do not
 * expire, so there is nothing to refresh; answering 405 rather than 404 says
 * the endpoint exists and this is not the way to use it.
 */
export const onRequestPost: PagesFunction<Env> = async () =>
  new Response('Token refresh is not supported: OAuth App tokens do not expire.', { status: 405 });
