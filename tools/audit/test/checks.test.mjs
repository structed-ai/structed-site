/** Asserts the gate actually catches the defects it was written for. */
import assert from 'node:assert/strict';
import { parseHTML } from 'linkedom';
import { pageChecks, siteChecks } from '../checks.mjs';

const cfg = {
  audit: {
    budgets: { jsBytes: 0, pageBytes: 600_000 },
    forbiddenWords: ['Draftr'],
  },
};
/** Wrapped the way a built page really arrives: linkedom has no <body> without
 *  an <html>, so a bare fragment would test something the gate never sees. */
const page = (route, inner) => {
  const html = inner.includes('<html')
    ? inner
    : `<html lang="en"><head></head><body>${inner}</body></html>`;
  const { document } = parseHTML(html);
  return { route, html, doc: document, bytesOf: () => 0, cfg };
};
const run = (id, p) => pageChecks.find((c) => c.id === id).run(p);
const runSite = (id, ps) => siteChecks.find((c) => c.id === id).run(ps);

// The exact defect found live: the template's name in eight page titles.
assert.equal(
  run('meta.title', page('/a', '<title>Post - Draftr - Website Template</title>')).level,
  'fail',
);
assert.equal(run('meta.title', page('/a', '<title>Structed for agencies</title>')), undefined);
assert.equal(run('meta.title', page('/a', '<title></title>')).level, 'fail');

// Ten pages shared one title and competed with each other in search.
const dup = [
  page('/a', '<title>Same</title>'),
  page('/b', '<title>Same</title>'),
  page('/c', '<title>Other</title>'),
];
const d = runSite('meta.title-unique', dup);
assert.equal(d.level, 'fail');
assert.match(d.message, /\/a, \/b/);
assert.equal(runSite('meta.title-unique', [dup[2]]), undefined);

// Shared links with no preview image.
assert.equal(run('meta.og-image', page('/a', '<html></html>')).level, 'fail');
assert.equal(
  run('meta.og-image', page('/a', '<meta property="og:image" content="/og.png">')),
  undefined,
);

assert.equal(
  run('content.placeholder', page('/a', '<body>Built with Draftr</body>')).level,
  'fail',
);
assert.equal(run('img.alt-missing', page('/a', '<body><img src="a.png"></body>')).level, 'fail');
assert.equal(
  run('img.alt-missing', page('/a', '<body><img src="a.png" alt=""></body>')),
  undefined,
);

const broken = runSite('links.internal-resolve', [page('/a', '<a href="/gone">x</a>')]);
assert.equal(broken.level, 'fail');
assert.match(broken.message, /\/a -> \/gone/);

console.log('audit checks: ok');

// Inline JS counts. Counting only script[src] let a bundler that inlines small
// scripts move a page off the zero budget without the number changing.
const jsCfg = {
  audit: {
    budgets: { jsBytes: 0, pageBytes: 600_000 },
    forbiddenWords: [],
    ignore: [],
    jsExceptions: [{ route: '/contact', bytes: 50, why: 'form' }],
  },
};
const jsPage = (route, inner) => {
  const { document } = parseHTML(`<html><head></head><body>${inner}</body></html>`);
  return { route, html: inner, doc: document, bytesOf: () => 0, cfg: jsCfg };
};
assert.equal(run('budget.js-bytes', jsPage('/a', '<script>alert(1)</script>')).level, 'fail');
assert.equal(
  run('budget.js-bytes', jsPage('/a', '<script type="application/ld+json">{"a":1}</script>')),
  undefined,
);
assert.equal(run('budget.js-bytes', jsPage('/contact', '<script>ok()</script>')), undefined);
// Over its own stated allowance, a listed exception still fails.
assert.equal(
  run('budget.js-bytes', jsPage('/contact', `<script>${'x'.repeat(80)}</script>`)).level,
  'fail',
);

console.log('js budget: ok');

// Media weight. The Framer homepage shipped a 37.6 MB video at preload="auto"
// and nothing noticed for months, so the gate now adds up what a page pulls.
const mediaCfg = (mediaBytes) => ({
  audit: {
    budgets: { jsBytes: 0, pageBytes: 600_000, mediaBytes },
    forbiddenWords: [],
    ignore: [],
    jsExceptions: [],
  },
});
const sizes = {
  '/demo/big.mp4': 37_600_000,
  '/demo/small.mp4': 630_000,
  '/demo/poster.jpg': 56_000,
};
const mediaPage = (inner, mediaBytes) => {
  const { document } = parseHTML(`<html><head></head><body>${inner}</body></html>`);
  return {
    route: '/',
    html: inner,
    doc: document,
    bytesOf: (s) => sizes[s] ?? 0,
    cfg: mediaCfg(mediaBytes),
  };
};
assert.equal(
  run(
    'budget.media-bytes',
    mediaPage('<video src="/demo/big.mp4" poster="/demo/poster.jpg"></video>', 3_500_000),
  ).level,
  'fail',
);
assert.equal(
  run(
    'budget.media-bytes',
    mediaPage('<video src="/demo/small.mp4" poster="/demo/poster.jpg"></video>', 3_500_000),
  ),
  undefined,
);
// The same file twice on one page is one download.
assert.equal(
  run(
    'budget.media-bytes',
    mediaPage('<img src="/demo/small.mp4"><img src="/demo/small.mp4">', 700_000),
  ),
  undefined,
);
// In `live` mode bytesOf resolves nothing, so the check steps aside rather
// than reporting a pass it did not establish.
assert.equal(run('budget.media-bytes', mediaPage('<video src="/x.mp4"></video>', 1)), undefined);
// A budget zod stripped out of the config is the failure mode this check
// shipped with: undefined compares false, so it passed forever.
const noBudget = mediaPage('<video src="/demo/small.mp4"></video>', undefined);
assert.equal(run('budget.media-bytes', noBudget).level, 'fail');
assert.match(run('budget.media-bytes', noBudget).message, /mediaBytes/);

console.log('media budget: ok');
