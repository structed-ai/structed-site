---
name: update-deps
description: Update the npm dependencies of the structed.ai site, including Astro majors, and prove the site still renders identically before merging. Use for routine maintenance, a security advisory, or when someone asks to upgrade a package.
---

# Update the site's dependencies

The site is static, so a dependency break shows up as a page that renders wrong,
not as an error. The screenshots are the test.

## Routine update

```bash
export NVM_DIR="$HOME/.nvm"; . "$NVM_DIR/nvm.sh" --no-use; nvm use 24
pnpm outdated
pnpm update --latest --recursive
pnpm install
pnpm test && pnpm build && pnpm audit:artifact
```

A clean gate is necessary and not sufficient: it proves the HTML is valid and
unique, not that the page still looks right.

## Prove the pages did not change

Before the update, capture the built HTML; after, diff it.

```bash
pnpm build && cp -r dist /tmp/dist-before
# ...update...
pnpm build && diff -rq /tmp/dist-before dist | head -40
```

Hashed asset filenames always differ. What matters is whether any page's text or
structure moved. For a Tailwind or Astro major, also compare the rendered page
visually at 1440px and 375px.

## Majors that need care

| Package | What breaks |
|---|---|
| `astro` | Content collection APIs have moved between majors. Read the upgrade guide; `src/content.config.ts` is the file that changes. |
| `tailwindcss` | v4 moved configuration into CSS (`@theme`). A v5 that moves it again silently drops every custom colour, and the page still builds. |
| `@tailwindcss/vite` | Must match the `tailwindcss` major exactly. |
| `linkedom` | Only the audit gate uses it. If it breaks, `pnpm test` fails loudly, which is the point. |

## Node

`.nvmrc` pins 24 and CI reads it. Moving it means checking Cloudflare Pages
still supports that major for the build image, even though we upload a built
directory rather than building there.

## When not to update

Do not update dependencies in a pull request that also changes copy or layout.
When something renders wrong afterwards, nobody can tell which half did it.
