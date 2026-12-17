#!/usr/bin/env node
/**
 * node tools/audit/cli.mjs artifact dist
 * node tools/audit/cli.mjs live https://staging.structed.ai
 *
 * Exit 1 on any fail. Warnings print and do not block: a gate that blocks on
 * taste gets switched off, and then it catches nothing at all.
 */
import fs from 'node:fs';
import path from 'node:path';
import { parseHTML } from 'linkedom';
import { pageChecks, siteChecks } from './checks.mjs';

const [, , mode, target] = process.argv;
if (!['artifact', 'live'].includes(mode) || !target) {
  console.error('usage: cli.mjs artifact <dist-dir> | cli.mjs live <origin-url>');
  process.exit(2);
}

const cfg = (await import(path.resolve('site.config.ts'))).default;

const all = mode === 'artifact' ? readArtifact(target) : await readLive(target);
// A route that is not a public page is not held to the page checks, and its
// links are not a promise to anyone. Excluding it here rather than in each
// check keeps the reason in one place.
const ignored = (route) => cfg.audit.ignore.some((p) => route === p || route.startsWith(p + '/'));
const pages = all.filter((p) => !ignored(p.route));
if (!pages.length) {
  console.error(`no pages found at ${target}`);
  process.exit(2);
}

let failed = 0;
let warned = 0;

for (const page of pages) {
  const results = pageChecks
    .map((c) => ({ id: c.id, r: c.run(page) }))
    .filter((x) => x.r);
  if (!results.length) continue;
  console.log(`\n${page.route}`);
  for (const { id, r } of results) {
    console.log(`  ${r.level === 'fail' ? 'FAIL' : 'warn'}  ${id}: ${r.message}`);
    r.level === 'fail' ? failed++ : warned++;
  }
}

const siteResults = siteChecks.map((c) => ({ id: c.id, r: c.run(pages) })).filter((x) => x.r);
if (siteResults.length) {
  console.log('\nacross the whole site');
  for (const { id, r } of siteResults) {
    console.log(`  ${r.level === 'fail' ? 'FAIL' : 'warn'}  ${id}: ${r.message}`);
    r.level === 'fail' ? failed++ : warned++;
  }
}

console.log(`\n${pages.length} pages, ${failed} failures, ${warned} warnings`);
process.exit(failed ? 1 : 0);

function readArtifact(dir) {
  const out = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith('.html')) out.push(p);
    }
  };
  walk(dir);
  return out.map((file) => {
    const html = fs.readFileSync(file, 'utf8');
    const route = '/' + path.relative(dir, file).replace(/\.html$/, '').replace(/\/?index$/, '');
    return makePage(
      route === '/' ? '/' : route.replace(/\/$/, ''),
      html,
      (src) => {
        if (!src.startsWith('/')) return 0;
        const f = path.join(dir, src);
        return fs.existsSync(f) ? fs.statSync(f).size : 0;
      },
      // Only a built artifact can answer "is this file here"; over HTTP a
      // missing file is a 404 the crawl would have to fetch. Passing null
      // makes the asset check a no-op in live mode rather than a page of
      // false failures.
      (src) => fs.existsSync(path.join(dir, src)),
    );
  });
}

async function readLive(origin) {
  const { request } = await import('undici');
  const base = new URL(origin);
  // A sitemap carries canonical URLs, which on a staging copy point at the
  // production domain — and that domain is not this site. Following them
  // literally fetched the old Framer site, found no sitemap there, crawled one
  // page, and then reported every internal link on it as resolving to nothing.
  // Keep the path, use the origin that was asked for.
  const here = (loc) => {
    try {
      return new URL(new URL(loc).pathname + new URL(loc).search, base).href;
    } catch {
      return null;
    }
  };
  const res = await request(new URL('/sitemap-index.xml', base).href).catch(() => null);
  let urls = [];
  if (res?.statusCode === 200) {
    const xml = await res.body.text();
    const maps = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => here(m[1])).filter(Boolean);
    for (const m of maps) {
      const r = await request(m);
      const inner = await r.body.text();
      urls.push(
        ...[...inner.matchAll(/<loc>([^<]+)<\/loc>/g)].map((x) => here(x[1])).filter(Boolean),
      );
    }
  }
  if (!urls.length) urls = [base.href];
  const out = [];
  for (const u of urls) {
    const r = await request(u);
    const html = await r.body.text();
    if (r.statusCode !== 200) {
      console.log(`\n${u}\n  FAIL  http.status: ${r.statusCode}`);
      process.exitCode = 1;
      continue;
    }
    out.push(makePage(new URL(u).pathname.replace(/\/$/, '') || '/', html, () => 0, null));
  }
  return out;
}

function makePage(route, html, bytesOf, assetExists) {
  const { document } = parseHTML(html);
  return { route, html, doc: document, bytesOf, assetExists, cfg };
}
