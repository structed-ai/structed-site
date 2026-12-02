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
    gtm: z
      .string()
      .regex(/^GTM-[A-Z0-9]+$/)
      .optional(),
    ga4: z
      .string()
      .regex(/^G-[A-Z0-9]+$/)
      .optional(),
    amplitude: z.string().optional(),
    cloudflareToken: z.string().optional(),
  }),
  deploy: z.object({
    project: z.string(),
    domains: z.array(z.string()).nonempty(),
    /** A Pages custom domain serves the project's PRODUCTION deployment, not a
     *  branch, so staging cannot be a branch of the live project: it would
     *  answer with whatever production is. It is its own project whose
     *  production branch is `staging`. */
    stagingProject: z.string(),
    staging: z.string(),
  }),
  sitemap: z.object({ exclude: z.array(z.string()) }),
  audit: z.object({
    budgets: z.object({
      jsBytes: z.number(),
      pageBytes: z.number(),
      mediaBytes: z.number(),
    }),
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
    stagingProject: 'structed-site-staging',
    staging: 'staging.structed.ai',
  },
  sitemap: { exclude: ['/admin', '/404', '/og-card'] },
  audit: {
    // No page needs JavaScript to render. The allowance is not zero because
    // three things on every page are JavaScript and have to be: the analytics
    // loader, the consent banner that decides whether it may run, and the
    // nav. The number is sized to those three and nothing else, so a fourth
    // site-wide script trips the gate and has to argue for itself here.
    //
    // The nav is the one that argued. `name="hdr-menu"` makes the two
    // dropdowns exclusive for free, but nothing closes the last open one
    // without a script, and a menu that stays open while you read the page
    // under it is what a visitor reports as broken. 230 bytes: a click
    // listener and an Escape listener, no framework, no island.
    budgets: {
      jsBytes: 2_900,
      pageBytes: 600_000,
      /**
       * Everything a page pulls in as <video> or <img>, added up. The number
       * is not an aspiration: the homepage carries two product videos and
       * lands near 2.9 MB. It exists because the Framer original shipped a
       * 37.6 MB video with preload="auto" on this same page and nothing
       * noticed for months. Re-encoding brought the pair from 39.6 MB to
       * 2.8 MB; this stops the next upload putting it back.
       */
      mediaBytes: 3_500_000,
    },
    // The CMS is an application shell, not a page. It has no title worth
    // checking and must never be indexed, which `_headers` enforces.
    ignore: ['/admin', '/og-card'],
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
