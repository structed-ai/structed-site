# structed.ai

The marketing site. The product is `structed-ai/structed-app`; the content
pipeline that feeds this repo is `structed-ai/structed-content`.

Moved off Framer in November 2026. Why it moved is worth knowing, because the
defects it moved away from are what the gate in this repo checks for: ten pages
shipped sharing one `<title>` and one meta description, eight pages from the
purchased template sat live for two months with the template's name in their
title, and no page had an `og:image`. None of that was visible to anyone, and
nothing reported it.

## Toolchain

Node 24 and pnpm 10, pinned in `.nvmrc` and `packageManager`. The machine's
default Node is older, so a session that skips this builds against the wrong
one:

```bash
export NVM_DIR="$HOME/.nvm"; . "$NVM_DIR/nvm.sh" --no-use; nvm use 24
```

## Commands

| What | Command |
|---|---|
| Dev server | `pnpm dev` (http://localhost:4321) |
| Build | `pnpm build` |
| Gate against the build | `pnpm audit:artifact` |
| Gate against a live origin | `pnpm audit:live https://staging.structed.ai` |
| Unit tests for the gate | `pnpm test` |
| New landing page | `pnpm new:landing <slug> --group use-cases\|for\|lp` |
| Record a product demo | `pnpm demo <scenario>` |
| Deploy a preview by hand | `pnpm ship` |
| Deploy production by hand | `pnpm ship --production` |

Deploying by hand is the break-glass path. The normal path is a pull request.

## How a change reaches the site

```
branch -> PR -> preview URL on the PR -> merge to main -> www.structed.ai
                                      \
                                       push to `staging` -> staging.structed.ai
```

- **Every PR gets its own URL**, `pr-<number>.structed-site.pages.dev`, posted
  as a comment and updated on every push. It needs no GitHub account, so it is
  the link to send to anyone reviewing.
- **`staging` is a long-lived branch** on `staging.structed.ai`, for when
  something has to sit somewhere stable while several people look at it.
- **`main` is production.** Nothing else is.

Deploys are Cloudflare Pages **direct upload**, not the Pages git integration.
Direct upload does not consume the Free plan's 500 builds/month; a git-connected
project does, and we deploy on every push to every PR. Someone will eventually
want to simplify this into the git integration. That trade is convenience for a
hard monthly ceiling.

## The gate

`tools/audit/` runs on every PR and every deploy. **Every check in it exists
because the defect was found on the live site**, not because it is good practice
in general. Failures block; warnings print and do not, because a gate that
blocks on taste gets switched off and then catches nothing.

The checks that are not obvious:

- `meta.title-unique` and `meta.description-unique` run across all pages at
  once. They are the reason the gate parses the whole `dist` rather than one
  page at a time.
- `content.placeholder` fails on wording from the purchased template
  (`Draftr`, `Lorem ipsum`, `webestica`). The list is `audit.forbiddenWords` in
  `site.config.ts`.
- `budget.js-bytes` counts inline scripts as well as `src` ones, because a
  bundler that inlines a small script moves a page off the budget without the
  number changing. The site-wide allowance is sized to one thing: the
  consent-gated analytics loader, which is on every page and is JavaScript. A
  second site-wide script trips it. A page that genuinely needs an island adds
  an entry to `audit.jsExceptions` with the reason in writing, and `/contact`
  is the only one today.

Adding a check means adding a test in `tools/audit/test/checks.test.mjs` that
asserts it catches the real defect.

## Where the words live

Every page's copy is a file, so a marketing change is a diff a reviewer can read
and a deploy that can be rolled back.

| Collection | Path | URL |
|---|---|---|
| Landings | `src/content/landings/*.mdx` | `/use-cases/<slug>`, `/for/<slug>`, `/lp/<slug>` |
| Blog | `src/content/blog/*.mdx` | `/blog/<slug>` |
| Legal | `src/content/legal/*.mdx` | `/legal-pages/<slug>` |

The frontmatter schemas in `src/content.config.ts` are not decoration. `seo` is
required and length-bounded, which is what stops the duplicate-title defect
coming back one page at a time.

## Who edits what

- **Engineers**: anything, through a PR.
- **Marina and anyone else on copy**: the CMS at `/admin`. It writes the same
  MDX, opens the same PR and gets the same preview URL. When a request is only a
  copy change, point them there rather than doing it for them — that is the
  whole reason the editor exists.
- **A remote Claude session**: everything here works from a clean checkout with
  no local state. There is no step that needs a machine Denys owns.

## Rules that are not up for discussion

1. **`main` is production.** No direct pushes; a branch and a PR, always.
2. **No page ships without a unique title, a unique description and an
   `og:image`.** The gate enforces it; do not add an exception.
3. **No page needs JavaScript to render.** The only site-wide script is the
   analytics loader. Anything more is an island with a written reason in
   `audit.jsExceptions`, and the form on `/contact` still works with scripts
   off, which is the standard an island is held to.
4. **Copy is never paraphrased when it is migrated.** The Framer site's exact
   wording is the record; improving a sentence during a move hides whether the
   move broke something.
5. **Secrets never enter the repo.** `CLOUDFLARE_API_TOKEN` scope is
   `Pages: Edit` plus `DNS: Edit` on the structed.ai zone only, and it lives on
   a GitHub environment, not in repo secrets. Never the Global API Key, which is
   account-root and cannot be scoped.
6. **The eight blog posts inherited from the Draftr template are not ours.**
   They are not migrated. If one is asked for by name, that is a
   misunderstanding worth correcting.

## Skills

`.claude/skills/` holds the routines: `new-landing`, `update-copy`,
`refresh-legal`, `update-deps`, `record-demo`, `publish-post`, `seo-check`.
Read the relevant one before starting that kind of work; each encodes the traps
that cost someone a wasted hour.

## The record of the old site

This repository is **public**, because that is what GitHub requires before it
will protect a branch on a free plan. So two things live in the private
`structed-ai/structed-content` instead:

- `research/site-migration/` — all 25 Framer pages captured verbatim, the
  navigation, the form, the measured design tokens, the font inventory
  (`src/styles/fonts.css` is generated from it) and the screenshots. It is
  also where the live site's own defects are listed, which is the reason it
  is not here.
- `brand/` — the product's design system and how far the marketing site sits
  from it.

The three logo SVGs stay in `public/brand/`, because the site renders them.

## What is deliberately not here

- **A CMS with its own database.** The editor writes git. There is one source of
  truth and no export step.
- **The product's design system.** `structed-ai/design-system` is the app's.
  This site copies values from it rather than importing it, so a change to the
  app's internals cannot break the marketing site at build time.
- **Prospect and client work.** `site-factory` is the separate factory for
  local-business client sites; its packages are built around phone numbers,
  opening hours and addresses, which is why they were not vendored here.
