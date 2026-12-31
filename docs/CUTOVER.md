# Switching structed.ai off Framer

**Done: 2026-12-17, 15:05 UTC.** `www.structed.ai` and `structed.ai` serve this
repository. What follows is the record of how, kept because the rollback at the
bottom is still live and because the next domain goes the same way.

The order matters. Deploy first, confirm, then move DNS. The other way round
serves a 404 to everyone for as long as it takes someone to notice.

## Before the day

- [x] Every page marked `keep` in the migration inventory exists in the
      rebuild and reads the same. The inventory is in the private content
      repository, `research/site-migration/inventory.csv`. The eight
      `template-leftover` rows do not get rebuilt; they get 301s, already in
      `public/_redirects`.
- [x] `pnpm build && pnpm audit:artifact` passes with no failures.
- [x] `staging.structed.ai` has been up for long enough that someone other than
      the person who built it has clicked through every page on a phone and on a
      laptop.
- [x] **The contact form.** Resolved by not having one. Framer's form posted
      into Framer, so it dies at the cutover either way; the replacement needed
      `BREVO_API_KEY`, `CONTACT_TO` and `CONTACT_FROM`, which were never set, so
      it answered 503 and accepted messages that went nowhere. `/contact` now
      gives the two addresses. `functions/api/contact.ts` is still here for
      whenever the form is worth the three variables.
      **Later:** the form is back, and a publish now stops while they are
      missing. Setup is the last section of `docs/SETUP.md`.
- [x] Analytics confirmed firing on staging: GTM container `GTM-PCZCB6JV` loads
      and reports. Note that Amplitude is **already broken in production** on
      the Framer site, blocked by an SRI hash mismatch that then throws inside
      GTM, so "it works the same as before" is not the bar here.
      **Shipped unresolved, deliberately.** On staging the container loads,
      `gtm.load` fires, consent gating works, and `_fbp` and `AMP_*` are set —
      but GA4 `G-FSRX6HQ6LE` pulls its script and sets no `_ga` cookie, and
      pushing a granted `consent update` by hand does not produce one. So it is
      not consent, and the diagnosis stops at the container, which lives in
      somebody's Google account and needs GTM Preview to go further. Holding
      the cutover for it would have traded a working site for a broken
      measurement of a site that was already measuring nothing.
      **Resolved 2026-12-29, and it was ours, not the container's.** The loader
      in `Analytics.astro` never pushed the `gtm.js` event. With it, GA4 sends
      `page_view` and sets `_ga`. Amplitude was already sending from the live
      site: the SRI error belongs to an older, second Amplitude tag in the same
      container, which never loads and should be paused there.
- [x] Someone has decided which hero headline ships. The staging one ships. Framer renders different
      copy at desktop and phone width and the rebuild has one.

## The switch

1. Run **publish.yml** — the button, or a `publish-*` tag. A merge publishes
   nothing: `main` only gets its own preview URL. This builds, deploys to the
   production Pages project, and attaches `www.structed.ai` and `structed.ai`.
   Expect the run to report both domains as left alone at the DNS step; that is
   the script refusing to repoint a live record, and step 3 is where you do it.
2. Open both. The certificate on a freshly attached custom domain can take a
   few minutes; until it provisions the domain serves a TLS error, which is
   expected and resolves itself.
3. In Cloudflare DNS, point `www` and the apex at the Pages project. Proxy on.
4. The attached domains sit at `Verifying` until Cloudflare rechecks: Pages →
   the project → Custom domains → **Complete DNS setup** → **Check DNS
   records**, per domain. Until that clears, the domain answers **522**, which
   is this stage and not a broken deploy.
5. Watch `node tools/audit/cli.mjs live https://www.structed.ai` until it is
   clean. (`pnpm audit:live` with no origin exits 2 with a usage line.)
6. Send a message to the address on `/contact` and confirm it arrives. The
   mailbox is the contact path now; nothing on the site queues anything.

### What it looked like on the day

`audit:live` against the live domain: 27 pages, 0 failures, 1 warning (the
long `/compare` title, which predates this). Both campaign redirects resolve:
`/make-perfect-brief` and `/briefing-is-eating-your-margin` 301 into
`/lp/...`, which answer 200. The apex 308s to `www`. `app.structed.ai` was
never touched and still answers, and so did the mail records — MX stayed
`smtp.google.com`.

One new side effect of proxying, not a fault: Cloudflare's email obfuscation
now rewrites the `/contact` addresses to `[email protected]` in the raw HTML.
They render normally in a browser.

## After

- [x] Point `health.yml` back at `https://www.structed.ai`. Done in the same
      change as this record.
- [x] Re-submit the sitemap in Google Search Console. Done 2026-12-17:
      `https://www.structed.ai/sitemap-index.xml`, read the same day, status
      Success. `/sitemap.xml` is a 404 now, so a property still pointing at it
      reports a fetch error rather than nothing.

      **The property already existed; `denys@premavision.net` simply was not
      on it.** The old `google-site-verification` TXT on the apex is
      `marina@structed.ai`, a verified owner since long before the cutover.
      A Domain property is one resource per domain, so verifying a second
      owner with a second TXT joins that same property rather than creating a
      rival one: same data, same sitemaps, both owners independent. Removing
      either TXT un-verifies that owner alone, so leave both.

      Access now: `denys@premavision.net` and `marina@structed.ai` as verified
      owners, `structedai@gmail.com` as a **Full** user — all the data, no
      user management. Make it an owner from this screen if that is wanted.

      A Domain property covers every subdomain, `app.structed.ai` included,
      which is why the numbers there will not match a www-only property.
- [ ] Check Search Console's Coverage a week later (from 2026-12-24). A 301 that was missed shows
      up there as a 404 and nowhere else.
- [ ] **Do not cancel Framer for at least a month.** It is the only remaining
      copy of anything the migration capture missed, and the only way to
      compare the old rendering against the new one.
- [x] Add SPF. Added 2026-12-17: `v=spf1 include:_spf.google.com
      include:spf.brevo.com ~all` as a TXT record on the apex. Google because
      the mail itself is there (MX `smtp.google.com`), Brevo because that is
      what sends the product's mail. `~all` rather than `-all` to start:
      a hard fail on a sender nobody remembered configuring bounces real mail,
      and the point of the first few weeks is to find out whether there is one.
      DMARC is at `p=none`; move it to `p=quarantine` once nothing legitimate
      is failing.

## AI crawlers: open, on purpose

Proxying the site turned on Cloudflare's defaults, and they were the opposite
of what this site is for. Decided 2026-12-17: we want to be read, trained on
and cited by AI systems, so everything is allowed.

Three things were in the way, and only the first was visible in `robots.txt`:

| What | Was | Now |
|---|---|---|
| Bot Preference Sync | On: prepended a Managed Content block to `robots.txt` disallowing GPTBot, ClaudeBot, Google-Extended, CCBot, Bytespider and a dozen more | Off. `robots.txt` is ours again: `Allow: /`, `Disallow: /admin`, sitemap |
| Training policy | `Disallow` | Allow |
| Agents policy | Block on pages with ads | Allow |

**The one that was actually costing us was invisible in `robots.txt`.**
`Claude-User` — the agent that fetches a page when somebody asks Claude about
us — was being blocked outright by the AI bot controls, 268 refused requests
against 0 allowed. A `robots.txt` line is a request a crawler may honour; that
was a 403.

Where these live: **Security → Settings → AI Crawler and Agent access
policies**, and the robots.txt switch is **AI Crawl Control → Preferences**.
The per-crawler toggles under AI Crawl Control → Security only report what
those policies decided; changing one there sends you back to the policies.

Verified from outside afterwards: GPTBot, ClaudeBot, PerplexityBot and
Googlebot all get 200.

Two deliberate non-changes. **AI Labyrinth stays off** — it feeds invented
content to crawlers it dislikes, which on this site would mean feeding it to
the readers we are trying to reach. And the training policy is a licence
decision, not a technical one: it says a model may learn from our marketing
copy. That is the point here, but it is reversible in one dropdown if the
view changes.

## Rolling back

Point DNS back at Framer. The records this cutover replaced, so nobody has to
go looking for them:

| Name | Was | Now |
|---|---|---|
| `www.structed.ai` | `CNAME sites.framer.app`, DNS only | `CNAME structed-site.pages.dev`, proxied |
| `structed.ai` | `A 31.43.160.6` **and** `A 31.43.161.6`, DNS only, TTL 5 min | `CNAME structed-site.pages.dev`, proxied |

Two A records, not one, and both have to come back. Nothing in this repository has to change, and the
Framer site is untouched by any of this as long as nobody has edited it in the
meantime. That is the whole reason the cutover is a DNS change rather than an
export.
