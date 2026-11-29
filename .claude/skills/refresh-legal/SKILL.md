---
name: refresh-legal
description: Update the privacy policy, terms of service or cookie policy on structed.ai, including the dates and what changed. Use when the product starts collecting something new, a subprocessor changes, or someone asks to review the legal pages.
---

# Update a legal page

The three pages are `src/content/legal/{privacy-policy,terms-of-service,cookie-policy}.mdx`.

## Before writing anything, find out what actually changed

A legal page describes what the product does. So check the product, not the old
text:

- New data collected, or an existing field now stored longer? Check the backend
  entities and `docs/` in `structed-app`.
- New third party receiving data? The AI provider, the mail provider, analytics
  and payments are all subprocessors, and the list must name them.
- Anything about training on customer data? The homepage FAQ already says "We
  don't use your client's confidential information to train public AI models."
  If that stops being true, the FAQ changes in the same pull request.

## Then

1. Edit the MDX body.
2. **Set both dates.** `updated` is today. `effective` moves only when the terms
   themselves change, not when a typo is fixed. They are a legal claim, which is
   why nothing stamps them automatically.
3. Add a line to the "Changes to this policy" section saying what changed.
   A policy whose date moved with no stated change reads as a silent edit.
4. If a material term changed, existing users have to be told. Say so in the PR
   description; it is a product decision, not a site one.

## Traps

- **The three pages overlap.** Cookies are described in the cookie policy and
  referenced in the privacy policy. Change one and check the other says the same
  thing; they contradicted each other on the Framer site.
- **Analytics and consent.** If a new tag is added in `site.config.ts`, the
  cookie policy must list it by name and purpose, or the consent banner is
  claiming something untrue.
- Do not reword boilerplate for style. A legal page is the one place on the site
  where clarity loses to precision.
