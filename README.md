# structed.ai

The marketing site. Astro, deployed to Cloudflare Pages.

```bash
export NVM_DIR="$HOME/.nvm"; . "$NVM_DIR/nvm.sh" --no-use; nvm use 24
pnpm install
pnpm dev          # http://localhost:4321
```

## Updating staging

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
