---
name: seo-check
description: Audit structed.ai for SEO and page-quality defects — duplicate titles, missing descriptions or share images, broken internal links, template leftovers — against the built site or the live one, and fix what it finds. Use for a site health check or before a launch.
---

# Check the site

```bash
pnpm build && pnpm audit:artifact        # the built output, before deploying
pnpm audit:live https://www.structed.ai  # what is actually serving
pnpm audit:live https://staging.structed.ai
```

Failures block a deploy. Warnings print and do not, because a gate that blocks
on taste gets switched off and then catches nothing.

## What each failure means

| Check | Why it is a failure |
|---|---|
| `meta.title-unique` | Pages sharing a title compete with each other in search. Ten pages on the old site shared one. |
| `meta.description-unique` | Same, and Google rewrites the snippet itself, so the page gets a description nobody chose. |
| `meta.og-image` | A link shared into LinkedIn or Slack with no image is a link nobody clicks. |
| `content.placeholder` | Wording from the purchased template is still on the page. Eight live pages carried the template's name in their title for two months. |
| `links.internal-resolve` | A link to a page that does not exist. Usually a page that was deleted while something still linked to it. |
| `meta.canonical` | Without it, the www and apex versions of a page are two pages. |

## Beyond the gate

The gate reads HTML. These need a person:

- **Does the title describe the page?** Unique and wrong still ranks for nothing.
- **Search Console.** Coverage and Security Issues, which no local check sees.
- **The old sitemap.** If a page was removed, a 301 to the page that replaced it
  keeps whatever it had earned. A 404 throws it away.

## Adding a check

`tools/audit/checks.mjs`, with a test in `tools/audit/test/checks.test.mjs`
asserting it catches the real defect. Every check in there exists because the
defect was found on the live site, not because it is good practice in general.
