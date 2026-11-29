---
name: update-copy
description: Change the words on an existing structed.ai page — headline, subhead, FAQ, button labels, pricing copy — safely, with a preview link for review. Use when someone asks to reword, fix, shorten or correct anything on the site.
---

# Change copy on a page

## Find the words first

Never guess which file holds a string. Search for it:

```bash
grep -rn "the exact words you were given" src/ --include=*.mdx --include=*.astro
```

If the string appears twice, there are two renderings of the same copy — a
desktop and a mobile wording, which the Framer site had throughout. Change both
or neither; a half-change shows one wording on a phone and another on a laptop.

## Then

1. Edit the MDX or the Astro component.
2. If you touched `seo.title` or `seo.description`, re-check uniqueness:
   ```bash
   pnpm build && pnpm audit:artifact
   ```
   `meta.title-unique` is a failing check, not a warning.
3. Open a PR. CI comments a preview URL. Send that to whoever asked.

## Rules that are not style preferences

- `docs/WRITING.md` is the standard. Read it before rewriting a sentence.
- A number is better than an adjective. "3 hours back per person" survives
  review; "dramatically faster" does not.
- The FAQ answers a question a real person asked. If nobody asked it, it is
  copy pretending to be an FAQ, and it makes the page longer and worse.
- Claims about security, data handling or AI training are legal claims. Changing
  one means changing the privacy policy too, which is the `refresh-legal` skill.

## Who can do this without an engineer

Marina edits through the CMS at `/admin` rather than in files. That writes the
same MDX, opens the same PR and gets the same preview URL. If someone asks for a
copy change that is only a copy change, point them there instead of doing it for
them — that is the whole reason the editor exists.
