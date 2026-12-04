# Switching structed.ai off Framer

The order matters. Deploy first, confirm, then move DNS. The other way round
serves a 404 to everyone for as long as it takes someone to notice.

## Before the day

- [ ] Every page marked `keep` in the migration inventory exists in the
      rebuild and reads the same. The inventory is in the private content
      repository, `research/site-migration/inventory.csv`. The eight
      `template-leftover` rows do not get rebuilt; they get 301s, already in
      `public/_redirects`.
- [ ] `pnpm build && pnpm audit:artifact` passes with no failures.
- [ ] `staging.structed.ai` has been up for long enough that someone other than
      the person who built it has clicked through every page on a phone and on a
      laptop.
- [x] **The contact form.** Resolved by not having one. Framer's form posted
      into Framer, so it dies at the cutover either way; the replacement needed
      `BREVO_API_KEY`, `CONTACT_TO` and `CONTACT_FROM`, which were never set, so
      it answered 503 and accepted messages that went nowhere. `/contact` now
      gives the two addresses. `functions/api/contact.ts` is still here for
      whenever the form is worth the three variables.
- [ ] Analytics confirmed firing on staging: GTM container `GTM-PCZCB6JV` loads
      and reports. Note that Amplitude is **already broken in production** on
      the Framer site, blocked by an SRI hash mismatch that then throws inside
      GTM, so "it works the same as before" is not the bar here.
- [ ] Someone has decided which hero headline ships. Framer renders different
      copy at desktop and phone width and the rebuild has one.

## The switch

1. `pnpm ship --production`, or merge to `main` and let the deploy run. This
   attaches `www.structed.ai` and `structed.ai` to the Pages project.
2. Open both. The certificate on a freshly attached custom domain can take a
   few minutes; until it provisions the domain serves a TLS error, which is
   expected and resolves itself.
3. In Cloudflare DNS, point `www` and the apex at the Pages project. Proxy on.
4. Watch `pnpm audit:live https://www.structed.ai` until it is clean.
5. Send a message to the address on `/contact` and confirm it arrives. The
   mailbox is the contact path now; nothing on the site queues anything.

## After

- [ ] Point `health.yml` back at `https://www.structed.ai`. It checks staging
      while the live domain is still Framer, which does not pass our own gate.
- [ ] Re-submit the sitemap in Google Search Console. The new one is at
      `/sitemap-index.xml`, not `/sitemap.xml`.
- [ ] Check Search Console's Coverage a week later. A 301 that was missed shows
      up there as a 404 and nowhere else.
- [ ] **Do not cancel Framer for at least a month.** It is the only remaining
      copy of anything the migration capture missed, and the only way to
      compare the old rendering against the new one.
- [ ] Add SPF. It is still missing, so mail from `@structed.ai` can be forged
      and lands in spam more often. The record is in `docs/SETUP.md`.

## Rolling back

Point DNS back at Framer. Nothing in this repository has to change, and the
Framer site is untouched by any of this as long as nobody has edited it in the
meantime. That is the whole reason the cutover is a DNS change rather than an
export.
