# structed.ai

The marketing site. Astro, deployed to Cloudflare Pages.

```bash
export NVM_DIR="$HOME/.nvm"; . "$NVM_DIR/nvm.sh" --no-use; nvm use 24
pnpm install
pnpm dev          # http://localhost:4321
```

## Updating staging through Claude

The short version: say what should change and where to look. A session reads
`CLAUDE.md`, works on `staging`, pushes, and the deploy runs itself.

> Change the Pro price to $39 on the pricing block. Push to staging and tell me
> when it is live.

> The headline on /for/freelancers is too long. Shorten it, keep the meaning,
> push to staging.

> Record the setup demo again, the category list changed. I logged in just now.

Demos are the exception to "a session needs nothing but the repository", and
only half of one now. The hero video — a client answering an interview — is
recorded against a local stack that builds its own interview, so it needs no
login and can be re-made on any day. The provider's own screens are still
behind the sign-in, and the token lasts 24 hours, so for those say that you
have just logged in or expect to be asked for it.

Worth saying in the request, because it saves a round trip:

- **where** — a URL or a section name beats a file path
- **push to staging**, if you want it live rather than just written
- **what you will check** — "and tell me the staging link" gets you one

A session needs nothing but the repository: no Cloudflare token, no `gh` with
the `workflow` scope, no browser. That is deliberate, and it is why a cloud
session can do this as well as a local one.

What a session cannot do, and will say so rather than improvise: create or
change Cloudflare resources, read or set repository secrets, publish to the
live domain, or repoint a DNS record that already exists.

## Updating staging by hand

`staging` is the trunk and `staging.structed.ai` is what it serves. There is no
pull request and no review: commit, push, look at it a minute later.

```bash
git checkout staging && git pull
```

```bash
git add -A && git commit -m "What changed" && git push
```

That is all. The push runs the tests and the audit gate, builds, and deploys.
Watch it, or just wait:

```bash
gh run watch --repo structed-ai/structed-site
```

If the gate fails, nothing deploys and the previous version stays up. Run the
same checks before pushing to find out sooner:

```bash
pnpm test && pnpm build && pnpm audit:artifact
```

Two things that catch people out:

- **Cloudflare caches.** The deploy is live before your browser agrees. Add
  `?v=2` to the URL, or use a private window, before concluding it did not
  work.
- **A Pages variable reaches a deployment, not a running site.** Adding one in
  the Cloudflare dashboard changes nothing until something deploys again. An
  empty commit is enough: `git commit --allow-empty -m "Redeploy" && git push`.

Copy can also be edited without a checkout at
[staging.structed.ai/admin](https://staging.structed.ai/admin) — it commits to
`staging`, so it goes through the same deploy.

## Publishing to production

Separate on purpose: a merge or a push never publishes. See `docs/CUTOVER.md`
for the first time, then it is one command.

```bash
gh workflow run publish.yml -f ref=staging -f confirm=www.structed.ai
```

## The rest

- `CLAUDE.md` — how the repo works and the rules that are not up for discussion
- `docs/CUTOVER.md` — moving the live domain off Framer
- `docs/SETUP.md` — the one-time Cloudflare, DNS and CMS setup
- `docs/WRITING.md` — the standard every page is held to
