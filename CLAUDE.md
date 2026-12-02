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
| Deploy staging by hand | `pnpm ship --staging` |
| Deploy production by hand | `pnpm ship --production` |

Deploying by hand is the break-glass path, and it needs `CLOUDFLARE_API_TOKEN`
and `CLOUDFLARE_ACCOUNT_ID` in your environment. The normal paths are below.

## How a change reaches the site

```
push to `staging`  ->  staging.structed.ai          (every commit, no review)
publish            ->  www.structed.ai              (a decision, started by hand)
branch -> PR       ->  pr-<n>.structed-site.pages.dev
push to `main`     ->  main.structed-site.pages.dev (reviewed lane, nothing live)
```

**`staging` is the trunk.** Commit, push, look at it. No pull request: a
staging deploy is not a decision anyone needs to approve, and the branch is
deliberately not protected so a session with nothing but `git` can use it.

**Publishing is its own act, never a merge.** It used to be that a push to
`main` ran `ship.mjs --production`, which attaches the live domains — so
merging a pull request *was* the cutover. That shape is gone. Production is
`.github/workflows/publish.yml` and two ways to start it:

```bash
gh workflow run publish.yml -f ref=staging -f confirm=www.structed.ai
```

```bash
git tag publish-$(date +%Y-%m-%d-%H%M) && git push origin --tags
```

The second exists because `workflow_dispatch` needs the `workflow` scope and a
remote session is only guaranteed to have `git`. Both publish the **same
commit staging is serving**, so what goes live is the artifact that was looked
at, not a rebuild of a different branch.

After a successful publish the workflow force-moves a `live` tag, so what is in
production is answerable from a clone: `git rev-parse live`.

**`main` is the reviewed lane, not production.** It gets its own preview URL
and touches nothing live. Use it for work that wants a second pair of eyes; the
ruleset requires a pull request to reach it.

**Every PR gets its own URL**, `pr-<number>.structed-site.pages.dev`, updated
on every push. It needs no GitHub account, so it is the link to send to anyone
reviewing.

**Staging is closed to crawlers.** A public copy of the marketing site is a
duplicate of the real one as far as a search engine is concerned.
`ship.mjs --staging` writes `X-Robots-Tag: noindex, nofollow` and a
disallow-all `robots.txt` into `dist` *after* the gate has passed, so only that
upload carries them. Note the zone also serves Cloudflare's managed
`robots.txt` block ahead of ours, whose `Allow: /` wins a same-specificity
conflict — the header is what actually does the work.

**Staging is a separate Pages project** (`structed-site-staging`), because a
Pages custom domain serves the project's *production* deployment and not a
branch. On one project, `staging.structed.ai` would answer with production.

Deploys are Cloudflare Pages **direct upload**, not the Pages git integration.
Direct upload does not consume the Free plan's 500 builds/month; a git-connected
project does, and we deploy on every push to every PR. Someone will eventually
want to simplify this into the git integration. That trade is convenience for a
hard monthly ceiling.

## A Pages variable is bound to a deployment

Adding `GITHUB_CLIENT_ID` or any other variable to the Pages project does not
reach the Functions already running: Cloudflare binds the variables a
deployment has at the moment it is created. The endpoint keeps reporting the
old value — in our case `MISCONFIGURED_CLIENT` from a sign-in endpoint whose
credentials had just been set — until something redeploys. Push to `staging`,
or push an empty commit; there is nothing to rebuild, the deploy is the point.

The same applies to the contact form's `BREVO_API_KEY` and to anything else
added later.

## Working from a remote session

A cloud session has `git` and the repository, and nothing else is assumed:
no Cloudflare token, no `gh` with the `workflow` scope, no browser. That is
deliberate, and it is why publishing is a tag push rather than a dashboard
click.

| Want to | Do |
|---|---|
| Show work to someone | commit, push `staging`, send staging.structed.ai |
| Publish | `git tag publish-$(date +%Y-%m-%d-%H%M) && git push origin --tags` |
| Get a review | branch, open a PR, send its `pr-<n>` URL |

What a remote session **cannot** do, by design: create or change Cloudflare
resources, read or set repository secrets, and repoint a DNS record that
already exists. Those need credentials a session does not carry. If one of
them is genuinely required, say so and stop — do not improvise a path around
it.

Setting it up once, on the account side: connect GitHub to Claude Code, install
the Claude GitHub App on the `structed-ai` organisation and grant it
`structed-site`. After that a cloud session can clone, branch, push and tag.
Nothing in this repository needs to change for it.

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
