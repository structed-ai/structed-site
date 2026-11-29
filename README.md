# structed.ai

The marketing site. Astro, deployed to Cloudflare Pages.

```bash
export NVM_DIR="$HOME/.nvm"; . "$NVM_DIR/nvm.sh" --no-use; nvm use 24
pnpm install
pnpm dev          # http://localhost:4321
```

A change goes: branch, pull request, preview URL posted on the PR, merge to
`main`, live. Copy can be edited without a checkout at
[/admin](https://www.structed.ai/admin).

- `CLAUDE.md` — how the repo works and the rules that are not up for discussion
- `docs/SETUP.md` — the one-time Cloudflare, DNS and CMS setup
- `docs/WRITING.md` — the standard every page is held to
