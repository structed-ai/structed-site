import { z } from 'zod';

/**
 * The site's contract. Everything the pages, the SEO tags, the audit gate and
 * the deploy script read comes from here, so a value lives in exactly one place
 * and CI can assert the rendered page still matches it.
 */
const schema = z.object({
  name: z.string(),
  url: z.string().url(),
  description: z.string().min(50).max(160),
  app: z.object({ signIn: z.string().url(), signUp: z.string().url() }),
  social: z.record(z.string(), z.string().url()),
  contact: z.object({ support: z.string().email(), sales: z.string().email() }),
  analytics: z.object({
    gtm: z.string().regex(/^GTM-[A-Z0-9]+$/).optional(),
    ga4: z.string().regex(/^G-[A-Z0-9]+$/).optional(),
    amplitude: z.string().optional(),
    cloudflareToken: z.string().optional(),
  }),
  deploy: z.object({
    project: z.string(),
    domains: z.array(z.string()).nonempty(),
    staging: z.string(),
  }),
  sitemap: z.object({ exclude: z.array(z.string()) }),
  audit: z.object({
    budgets: z.object({ jsBytes: z.number(), pageBytes: z.number() }),
    /** Routes that are not public pages, so the SEO checks do not apply. */
    ignore: z.array(z.string()),
    /** Pages allowed past the zero-JS budget, each with the reason in writing. */
    jsExceptions: z.array(z.object({ route: z.string(), bytes: z.number(), why: z.string() })),
    /** Words that prove the purchased template was never cleaned out of a page. */
    forbiddenWords: z.array(z.string()),
  }),
});

export default schema.parse({
  name: 'Structed',
  url: 'https://www.structed.ai',
  description:
    'Structed runs in-depth AI interviews with customers, users, stakeholders and teams, so anyone can get research-quality answers without a research background.',
  app: {
    signIn: 'https://app.structed.ai/sign-in',
    signUp: 'https://app.structed.ai/sign-up',
  },
  social: {
    linkedin: 'https://www.linkedin.com/company/structed-ai',
    instagram: 'https://www.instagram.com/structed.ai',
  },
  contact: { support: 'support@structed.ai', sales: 'marina@structed.ai' },
  analytics: { gtm: 'GTM-PCZCB6JV' },
  deploy: {
    project: 'structed-site',
    domains: ['www.structed.ai', 'structed.ai'],
    staging: 'staging.structed.ai',
  },
  sitemap: { exclude: ['/admin', '/404'] },
  audit: {
    // No page needs JavaScript to render. The allowance is not zero because
    // the consent-gated analytics loader is on every page and is JavaScript;
    // pretending otherwise would mean a budget nobody can meet, which gets
    // raised silently the first time it blocks someone. It is sized to that
    // loader and nothing else, so a second site-wide script trips it.
    budgets: { jsBytes: 1_200, pageBytes: 600_000 },
    // The CMS is an application shell, not a page. It has no title worth
    // checking and must never be indexed, which `_headers` enforces.
    ignore: ['/admin'],
    jsExceptions: [
      {
        route: '/contact',
        bytes: 4_500,
        why: 'Submits the form without navigating away. The form posts and works with scripts off; this only upgrades it.',
      },
    ],
    forbiddenWords: ['Draftr', 'Lorem ipsum', 'lorem ipsum', 'Your Company', 'webestica'],
  },
});
