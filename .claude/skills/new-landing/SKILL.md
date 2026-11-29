---
name: new-landing
description: Create a new landing page on structed.ai — a campaign page, a use-case page or an audience page — from a brief, through to a preview URL a colleague can open. Use when someone asks for a new page, a campaign landing, a /for/<audience> or /use-cases/<topic> page.
---

# New landing page

A landing is a page in this site, not a site of its own. It inherits the header,
the footer, the analytics and the audit gate, which is why a campaign page here
cannot ship without an og:image or with a title that duplicates another page's.

## Steps

1. **Ask what the page is for if the brief does not say it**: who the reader is,
   what they are living with today, and what one action the page asks for. A
   landing with no named reader becomes a second homepage.

2. **Check the title will be unique.** Every existing title:
   ```bash
   grep -rh '    title:' src/content/landings src/content/blog | sort | uniq -c | sort -rn
   ```
   The build fails on a duplicate, and finding it now is cheaper than in CI.

3. **Generate the file:**
   ```bash
   pnpm new:landing <slug> --group use-cases|for|lp --headline "..."
   ```
   `use-cases` and `for` are the two SEO groups that already exist. `lp` is for
   a campaign page that is not part of either set.

4. **Write the copy into the MDX.** The repo's writing rules are in
   `docs/WRITING.md`; read it before writing a word. The short version: open
   with the reader's problem, numbers over adjectives, no em dashes, no
   buzzwords, and never a greeting.

5. **Compose the body from the section components** rather than writing
   bespoke markup. Import them at the top of the MDX body (after the
   frontmatter) and pass data; `src/content/landings/make-perfect-brief.mdx` is
   the worked example to copy the shape from.

   | Component | What it draws |
   |---|---|
   | `sections/Section.astro` | A section: badge, title, lede, slot. `tone="wash"` alternates the background. |
   | `sections/Steps.astro` | Numbered steps, each with body copy, short claims and an optional video. |
   | `sections/CostLadder.astro` | The "30+ min / 60+ min / 90+ min" ladder, with a total and its footnote. |
   | `sections/PainList.astro` | "Built for marketers tired of:" — short, blunt cards. |
   | `sections/Payoff.astro` | What changes, with a number alongside it. |
   | `sections/TagCloud.astro` | The areas the interview covers, as a list. |
   | `sections/Quote.astro` | One attributed testimonial. |
   | `sections/Plans.astro` | Pricing. Pass `pricing` from `src/data/home.ts`, never a hand-written copy: the two campaign pages used to sell a 7-day and a 30-day trial while the homepage sold a free tier. |
   | `sections/Faq.astro` | A `<details>` accordion, plus the FAQPage structured data. No JavaScript. |
   | `Video.astro` | A local `/demo/*.mp4` with a poster. Nothing from framerusercontent.com. |

   A new video goes through `ffmpeg` first. The gate fails a page over
   `audit.budgets.mediaBytes`, which exists because the old homepage shipped a
   37.6 MB clip at `preload="auto"`.

6. **Fill `seo.title` and `seo.description` properly.** The generator leaves
   both as `TODO` on purpose, because a plausible placeholder is the one that
   ships. 10 to 65 characters, and 50 to 160.

7. **Flip `draft: false`** when the copy is real. A draft does not build.

8. **Preview locally**, then open a PR:
   ```bash
   pnpm dev          # http://localhost:4321/<group>/<slug>
   pnpm build && pnpm audit:artifact
   ```

9. **Open the PR.** CI posts a preview URL on it. That link is what you send to
   whoever asked for the page: it needs no GitHub account and it updates on
   every push.

## Traps

- **An `lp` page still appears in the sitemap.** If the campaign page should not
  be indexed, set `seo.noindex: true` as well, and add the route to
  `sitemap.exclude` in `site.config.ts`. One without the other does nothing.
- **Do not copy a whole page from an existing one to "start faster".** That is
  how the two pages end up with one description between them, which is the
  defect this site already had on ten pages at once.
