#!/usr/bin/env node
/**
 * pnpm new:landing <slug> --group use-cases|for|lp --headline "..." 
 *
 * Writes one MDX file and nothing else. A landing is a page in this site, not a
 * site of its own: it inherits the header, the footer, the analytics and the
 * audit gate, so a campaign page cannot quietly ship without an og:image or
 * with a title that duplicates another page's.
 */
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const slug = args[0];
const flag = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? fallback : args[i + 1];
};

if (!slug || slug.startsWith('--')) {
  console.error('usage: pnpm new:landing <slug> [--group use-cases|for|lp] [--headline "..."]');
  process.exit(2);
}
if (!/^[a-z0-9-]+$/.test(slug)) {
  console.error(`slug must be lowercase letters, digits and hyphens: "${slug}"`);
  process.exit(2);
}

const group = flag('group', 'lp');
if (!['use-cases', 'for', 'lp'].includes(group)) {
  console.error(`--group must be use-cases, for or lp (got "${group}")`);
  process.exit(2);
}

const file = path.join('src/content/landings', `${slug}.mdx`);
if (fs.existsSync(file)) {
  console.error(`${file} already exists`);
  process.exit(2);
}

const headline = flag('headline', 'Headline that names the problem, not the product');
const today = new Date().toISOString().slice(0, 10);

// The title and description are deliberately left obviously unfinished rather
// than auto-filled: a plausible placeholder is the one that ships. The build
// fails on the length bounds until a person writes them.
fs.writeFileSync(
  file,
  `---
group: ${group}
draft: true
updated: ${today}
eyebrow: ""
headline: "${headline.replace(/"/g, '\\"')}"
subhead: "One sentence saying who this is for and what they get."
cta:
  label: "Set up first discovery interview in 1 min"
  href: "https://app.structed.ai/onboarding/impression"
seo:
  title: "TODO unique title, 10 to 65 characters"
  description: "TODO unique description, 50 to 160 characters. No other page on the site may have the same one."
---

## The problem this page is about

Write what the reader is living with today. Specifics, not adjectives.

## What Structed does about it

Three or four sentences. One concrete number if there is one.
`,
);

console.log(`wrote ${file}`);
console.log(`  URL will be /${group}/${slug}`);
console.log(`  it is draft: true, so it does not build until you flip that`);
console.log(`\n  pnpm dev   then open http://localhost:4321/${group}/${slug}`);
