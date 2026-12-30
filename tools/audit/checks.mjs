/**
 * The gate. Every check here exists because the defect it catches was found on
 * the live Framer site in the 2026-09-22 audit, or because it is the kind of
 * defect that is invisible until a customer reports it.
 *
 * A check is { id, scope, run }. `page` checks see one page; `site` checks see
 * every page at once, which is the only way to catch duplicates.
 */

const LEN = { titleMax: 65, descMin: 50, descMax: 160 };

const text = (el) => (el?.textContent ?? '').trim();
/** linkedom throws on a document with no <html>, and a malformed page must not
 *  crash the gate for every other page in the run. */
const bodyOf = (doc) => {
  try {
    return doc.body ?? doc.documentElement;
  } catch {
    return doc.documentElement;
  }
};
const attr = (doc, sel, name) => doc.querySelector(sel)?.getAttribute(name)?.trim() ?? '';

export const pageChecks = [
  {
    id: 'meta.title',
    run: ({ doc, cfg }) => {
      const t = text(doc.querySelector('title'));
      if (!t) return fail('no <title>');
      if (t.length > LEN.titleMax) return warn(`title is ${t.length} chars, over ${LEN.titleMax}`);
      if (cfg.audit.forbiddenWords.some((w) => t.includes(w)))
        return fail(`template wording in title: "${t}"`);
    },
  },
  {
    id: 'meta.description',
    run: ({ doc }) => {
      const d = attr(doc, 'meta[name="description"]', 'content');
      if (!d) return fail('no meta description');
      if (d.length < LEN.descMin || d.length > LEN.descMax)
        return warn(`description is ${d.length} chars, outside ${LEN.descMin}-${LEN.descMax}`);
    },
  },
  {
    // Existing and absolute was all this asked, and for twelve days every page
    // passed it while pointing at `/pricing.html`, which Cloudflare redirects.
    // The canonical has to be the address the page is served at.
    id: 'meta.canonical',
    run: ({ doc, route, cfg }) => {
      const c = attr(doc, 'link[rel="canonical"]', 'href');
      if (!c) return fail('no canonical link');
      if (!c.startsWith('http')) return fail(`canonical is not absolute: ${c}`);
      const want = new URL(route, cfg.url).href;
      if (c !== want) return fail(`canonical is ${c}, the page is served at ${want}`);
    },
  },
  {
    // /pricing shipped with none: its heading came from a section component
    // that always renders an <h2>.
    id: 'content.h1',
    run: ({ doc }) => {
      const n = doc.querySelectorAll('h1').length;
      return n === 1 ? undefined : fail(`${n} <h1> on the page, expected 1`);
    },
  },
  {
    id: 'meta.viewport',
    run: ({ doc }) =>
      attr(doc, 'meta[name="viewport"]', 'content') ? undefined : fail('no viewport meta'),
  },
  {
    // A link shared into LinkedIn or Slack with no image is a link nobody clicks.
    // Ten pages on the Framer site had none.
    id: 'meta.og-image',
    run: ({ doc }) =>
      attr(doc, 'meta[property="og:image"]', 'content') ? undefined : fail('no og:image'),
  },
  {
    id: 'html.lang',
    run: ({ doc }) =>
      doc.documentElement?.getAttribute('lang') ? undefined : fail('<html> has no lang'),
  },
  {
    // The purchased template's name sat in eight live page titles for months.
    id: 'content.placeholder',
    run: ({ doc, cfg }) => {
      const body = text(bodyOf(doc));
      const hit = cfg.audit.forbiddenWords.find((w) => body.includes(w));
      return hit ? fail(`template leftover in copy: "${hit}"`) : undefined;
    },
  },
  {
    id: 'img.alt-missing',
    run: ({ doc }) => {
      const bad = [...doc.querySelectorAll('img')].filter((i) => i.getAttribute('alt') === null);
      return bad.length ? fail(`${bad.length} <img> without an alt attribute`) : undefined;
    },
  },
  {
    // Counts inline scripts as well as external ones. Counting only `src` was
    // the obvious version and the wrong one: a bundler that inlines a small
    // script under its threshold moves the page from zero to not-zero without
    // changing the number the gate reads.
    id: 'budget.js-bytes',
    run: ({ doc, bytesOf, cfg, route }) => {
      let total = 0;
      for (const s of doc.querySelectorAll('script')) {
        const src = s.getAttribute('src');
        if (src) total += bytesOf(src);
        else if ((s.getAttribute('type') ?? '').includes('json')) continue;
        else total += (s.textContent ?? '').length;
      }
      const exception = cfg.audit.jsExceptions.find((e) => e.route === route);
      const budget = exception ? exception.bytes : cfg.audit.budgets.jsBytes;
      if (total > budget) {
        return fail(
          exception
            ? `${total} bytes of JS, over this page's allowance of ${budget} (${exception.why})`
            : `${total} bytes of JS, budget is ${budget}. An island needs an entry in audit.jsExceptions saying why.`,
        );
      }
    },
  },
  {
    // The live site loaded the GTM container without pushing `gtm.js` first.
    // Everything looked connected and GA4 recorded nothing from the cutover on.
    id: 'analytics.gtm-start',
    run: ({ doc }) => {
      const loader = [...doc.querySelectorAll('script')].find((s) =>
        (s.textContent ?? '').includes('googletagmanager.com/gtm.js'),
      );
      if (!loader) return;
      return /['"]gtm\.start['"]/.test(loader.textContent) &&
        /event:\s*['"]gtm\.js['"]/.test(loader.textContent)
        ? undefined
        : fail('the GTM loader never pushes the gtm.js event, so GA4 will not record');
    },
  },
  {
    id: 'budget.page-bytes',
    run: ({ html, cfg }) =>
      html.length > cfg.audit.budgets.pageBytes
        ? warn(`${html.length} bytes of HTML, budget is ${cfg.audit.budgets.pageBytes}`)
        : undefined,
  },
  {
    /**
     * Every local file a page asks the browser for has to exist. The page
     * that made this necessary shipped with <link rel="icon" href=
     * "/favicon.png"> and no such file: a blank browser tab on all 19 pages,
     * for a week, past a green gate, because nothing here looked at whether
     * the files referenced were actually in the build.
     */
    id: 'asset.missing',
    run: ({ doc, assetExists, route, cfg }) => {
      if (!assetExists) return undefined;
      const refs = new Set();
      const take = (el, name) => {
        const v = el.getAttribute(name);
        // Local, and a file rather than a route: a page link has no extension.
        if (v && v.startsWith('/') && /\.[a-z0-9]{2,5}$/i.test(v)) refs.add(v.split('?')[0]);
      };
      for (const el of doc.querySelectorAll('img, video, video source, script, link')) {
        take(el, 'src');
        take(el, 'href');
        take(el, 'poster');
      }
      // A share image is referenced from a meta tag, as an absolute URL, and
      // the first version of this check looked at neither. Six pages pointed
      // at an og-default.png that had never existed: every link shared from
      // them produced a blank card, and nothing said so.
      for (const el of doc.querySelectorAll('meta[property^="og:image"], meta[name^="twitter:image"]')) {
        const v = el.getAttribute('content');
        if (!v) continue;
        if (v.startsWith('/')) take(el, 'content');
        else if (v.startsWith(cfg.url)) refs.add(v.slice(cfg.url.length).split('?')[0]);
      }
      const missing = [...refs].filter((r) => !assetExists(r));
      return missing.length
        ? fail(`${route} references ${missing.length} file(s) not in the build: ${missing.join(', ')}`)
        : undefined;
    },
  },
  {
    id: 'budget.media-bytes',
    run: ({ doc, bytesOf, cfg, route }) => {
      let total = 0;
      const seen = new Set();
      const add = (src) => {
        if (!src || seen.has(src)) return;
        seen.add(src);
        total += bytesOf(src);
      };
      for (const el of doc.querySelectorAll('video, video source, img')) {
        add(el.getAttribute('src'));
        add(el.getAttribute('poster'));
      }
      // bytesOf only resolves against a built artifact; in `live` mode it
      // returns 0, so this check is a no-op there rather than a false pass
      // dressed up as a real one.
      if (!total) return undefined;
      const budget = cfg.audit.budgets.mediaBytes;
      // A budget that is not in the config schema is stripped by zod, and
      // `total > undefined` is false — so the check passes forever and looks
      // like it is working. That is exactly how this one shipped the first
      // time. Say so instead.
      if (typeof budget !== 'number')
        return fail('audit.budgets.mediaBytes is missing from site.config.ts');
      return total > budget
        ? fail(
            `${route} pulls ${(total / 1e6).toFixed(1)} MB of media, budget is ${(budget / 1e6).toFixed(1)} MB`,
          )
        : undefined;
    },
  },
  {
    id: 'footer.stale-year',
    run: ({ doc }) => {
      const years = text(doc.querySelector('footer')).match(/\b20\d\d\b/g) ?? [];
      const now = new Date().getUTCFullYear();
      const stale = years.filter((y) => Number(y) < now);
      return stale.length ? warn(`footer says ${stale.join(', ')}, it is ${now}`) : undefined;
    },
  },
];

export const siteChecks = [
  {
    // The defect that made ten pages compete with each other in search.
    id: 'meta.title-unique',
    run: (pages) => duplicates(pages, (p) => text(p.doc.querySelector('title')), 'title'),
  },
  {
    id: 'meta.description-unique',
    run: (pages) =>
      duplicates(pages, (p) => attr(p.doc, 'meta[name="description"]', 'content'), 'description'),
  },
  {
    id: 'links.internal-resolve',
    run: (pages) => {
      const known = new Set(pages.map((p) => p.route));
      const broken = [];
      for (const p of pages) {
        for (const a of p.doc.querySelectorAll('a[href^="/"]')) {
          const href = a.getAttribute('href').split('#')[0].split('?')[0].replace(/\/$/, '') || '/';
          // `/_...` is a build artefact path. `/cdn-cgi/...` is Cloudflare's
          // own: its Email Obfuscation rewrites every mailto into
          // /cdn-cgi/l/email-protection, which is a real route on the edge and
          // never a page of ours.
          const platform = href.startsWith('/_') || href.startsWith('/cdn-cgi/');
          if (!known.has(href) && !platform) broken.push(`${p.route} -> ${href}`);
        }
      }
      return broken.length
        ? fail(`internal links that resolve to nothing:\n    ${broken.join('\n    ')}`)
        : undefined;
    },
  },
];

function duplicates(pages, get, label) {
  const by = new Map();
  for (const p of pages) {
    const v = get(p);
    if (!v) continue;
    by.set(v, [...(by.get(v) ?? []), p.route]);
  }
  const groups = [...by.entries()].filter(([, routes]) => routes.length > 1);
  if (!groups.length) return undefined;
  const lines = groups.map(([v, routes]) => `"${v.slice(0, 60)}" on ${routes.join(', ')}`);
  return fail(`pages sharing one ${label}:\n    ${lines.join('\n    ')}`);
}

const fail = (message) => ({ level: 'fail', message });
const warn = (message) => ({ level: 'warn', message });
