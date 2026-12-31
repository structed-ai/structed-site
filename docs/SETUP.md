# One-time setup

What a person has to do by hand before the pipeline runs on its own. Everything
here is done once; after it, a change is a pull request and nothing else.

## 1. Cloudflare API token

Cloudflare dashboard, My Profile, API Tokens, Create Token, Custom token.

| Permission | Scope |
|---|---|
| Account, Cloudflare Pages, Edit | the account that holds structed.ai |
| Zone, DNS, Edit | **zone structed.ai only** |

**Never the Global API Key.** It is account-root, cannot be scoped, and cannot
be revoked without breaking everything else using it.

Also note the Account ID from the dashboard sidebar.

## 2. GitHub environments

`structed-ai/structed-site`, Settings, Environments. Create two:

| Environment | Secrets | Protection |
|---|---|---|
| `preview` | `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` | none; every PR needs it |
| `production` | the same two | add a required reviewer once the site is live |

They live on environments, not in repo secrets, so a workflow from any other
trigger cannot reach them.

## 3. Cloudflare Pages project

```bash
export CLOUDFLARE_API_TOKEN=... CLOUDFLARE_ACCOUNT_ID=...
pnpm build
npx wrangler@4 pages project create structed-site --production-branch main
pnpm ship --production
```

The first `ship --production` attaches `www.structed.ai` and `structed.ai`.
**Do not run it until the rebuild is at parity with the Framer site** — it
retargets the live domain.

## 4. DNS

Cloudflare DNS for structed.ai, after the Pages project exists:

| Record | Name | Value | Proxy |
|---|---|---|---|
| CNAME | `www` | `structed-site.pages.dev` | on |
| CNAME | `@` | `structed-site.pages.dev` | on |
| CNAME | `staging` | `staging.structed-site.pages.dev` | on |

`staging` points at the branch alias, which is how a preview branch gets a
stable hostname. It only resolves after the first push to the `staging` branch.

**Cutover order matters.** Deploy to Pages, confirm the preview renders, then
change DNS. The other way round serves a 404 to everyone for as long as it
takes to notice.

## 5. SPF for the domain

Found missing in the September audit, **added 2026-12-17**. Without it mail
from `@structed.ai` could be forged and landed in spam more often. The TXT
record on `structed.ai` is:

```
v=spf1 include:_spf.google.com include:spf.brevo.com ~all
```

DMARC already exists at `p=none`. Once SPF has been in place for a few weeks
with no legitimate mail failing, move it to `p=quarantine`.

## 6. The CMS at /admin

Sveltia CMS authenticates against GitHub and needs an OAuth app plus a small
auth worker, because GitHub's OAuth flow cannot complete in a static page.

1. GitHub, Settings, Developer settings, OAuth Apps, New OAuth App.
   Homepage `https://www.structed.ai`, callback
   `https://<your-auth-worker>.workers.dev/callback`.
2. Deploy Sveltia's auth worker to Cloudflare Workers
   (`github.com/sveltia/sveltia-cms-auth`), setting `GITHUB_CLIENT_ID`,
   `GITHUB_CLIENT_SECRET` and `ALLOWED_DOMAINS=www.structed.ai`.
3. Add the worker's URL as `base_url` in `public/admin/config.yml`.

Everyone who should edit copy needs write access to this repository; the CMS
grants nothing of its own.

## 7. Analytics

- **GTM** is already live on the Framer site as `GTM-PCZCB6JV` and is carried
  over in `site.config.ts`. The product app
  loads the same container, so a change to a tag there reaches both.
- **GA4** (`G-FSRX6HQ6LE`), **Amplitude** and the Meta Pixel are tags inside
  that container (read 2026-12-29, version 9); Google Ads loads through the
  GA4 tag. Do not also set `analytics.ga4`: it is ignored while `gtm` is set,
  and a second GA4 tag would count every visit twice.
- To check them, accept cookies and look for the `_ga` and `AMP_*` cookies.
- **Cloudflare Web Analytics**: free, sets no cookie, needs no consent. Enable
  it for the Pages project and put the token in `analytics.cloudflareToken`.
- Whatever is added must be named in the cookie policy, or the consent banner
  is claiming something untrue.

## 8. Redirects from the old site

Any Framer URL that is being retired needs a 301 to its replacement, in
`public/_redirects`. A 404 throws away whatever that URL had earned. The eight
Draftr template posts are the exception: they were never ours, and they go to
`/blog` with a 301 rather than being recreated.

## 9. Branch protection

On, as a repository ruleset, verified by a push that was refused:

```
remote: - Changes must be made through a pull request.
 ! [remote rejected] main -> main (push declined due to repository rule violations)
```

Three rules on `main`: a pull request is required, the branch cannot be
deleted, and it cannot be force-pushed. Zero approving reviews are required,
so a one-person change is still one click; what the rule removes is the
accidental push that skips CI entirely.

**This is why the repository is public.** GitHub refuses both branch
protection and rulesets on a private repository outside a paid plan. A
marketing site's source is not a secret, since every page it builds is
already served to anyone, and going public also removes the Actions-minutes
ceiling. What could not be public moved to the private
`structed-ai/structed-content`: the capture of the old site, which is an
inventory of our own live defects, and the brand comparison.

The consequence to remember: **a page with `draft: true` in this repository
is visible to anyone**, because the source is. A campaign landing that must
stay unannounced until its launch date is drafted in the content repository,
not here.

## 10. The Switzer licence

`public/fonts/switzer-*.woff2` are Fontshare's (Indian Type Foundry), not
Google's. Fontshare fonts are free for commercial use, and the files here are
the same ones Framer was already serving to every visitor. Self-hosting is a
different act from embedding, though, so read the Fontshare licence once and
record the answer here rather than leaving the question open:

https://www.fontshare.com/licenses/itf-ffl

If it does not permit self-hosting, Switzer carries the nav, the footer, the
pricing copy and the hover label inside the yellow buttons. Replacing it means
choosing a substitute for those, not dropping it.

Inter and Inter Display are SIL Open Font License, which permits this outright.

## 11. The contact form and Brevo

`/contact` posts to `functions/api/contact.ts`, which mails the message
through Brevo and saves the sender as a contact. In Brevo, on the account that
has `structed.ai` authenticated as a sending domain:

1. Settings, SMTP & API, API keys: create one for the site. It starts with
   `xkeysib-`. An SMTP key (`xsmtpsib-`) does not work here.
2. Security, Authorised IPs: "Block unknown IP addresses" has to be off for API
   keys. The request comes from Cloudflare, which has no fixed address to allow.
3. Contacts, Lists: create a list for site enquiries and note its ID.

In Cloudflare, Workers & Pages, **both** `structed-site` and
`structed-site-staging`, Settings, Variables and Secrets. On `structed-site`
set them for Production and for Preview, or the form on a PR's preview answers
"not configured":

| Name | Value |
|---|---|
| `BREVO_API_KEY` (secret) | the key from step 1 |
| `CONTACT_TO` | who gets the messages, comma separated |
| `CONTACT_FROM` | a sender on `structed.ai` that Brevo has verified |
| `BREVO_LIST_ID` | the list ID from step 3; without it contacts are saved with no list |

They reach the form on the next deploy, not on save. `ship.mjs --production`
stops when one of the first three is missing, so a publish cannot put up a form
that loses messages.
