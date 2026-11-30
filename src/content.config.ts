import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/**
 * Every piece of copy on this site is a file in one of these collections, so a
 * marketing change is a diff a reviewer can read and a deploy that can be
 * rolled back. The schemas are not decoration: `seo` is required because ten
 * pages on the Framer site shipped sharing one title, and nothing noticed.
 */
const seo = z.object({
  title: z.string().min(10).max(65),
  description: z.string().min(50).max(160),
  ogImage: z.string().optional(),
  noindex: z.boolean().default(false),
});

/** A campaign or audience page. `pnpm new:landing <slug>` writes one of these. */
const landings = defineCollection({
  loader: glob({ base: './src/content/landings', pattern: '**/*.mdx' }),
  schema: z.object({
    seo,
    /** Appears above the h1. Keep it to three or four words. */
    eyebrow: z.string().optional(),
    headline: z.string(),
    subhead: z.string(),
    cta: z.object({ label: z.string(), href: z.string() }),
    /** Shown beside the hero copy. Local files only: the point of the move was
     *  to stop depending on framerusercontent.com being up. */
    heroVideo: z
      .object({
        src: z.string().startsWith('/'),
        poster: z.string().startsWith('/'),
        width: z.number(),
        height: z.number(),
        label: z.string().min(20),
      })
      .optional(),
    /** The hero photograph on /use-cases and /for. Local file; `alt` is
     *  required rather than optional because the original shipped real alt
     *  text for every one of these and dropping it would be a regression. */
    heroImage: z
      .object({
        src: z.string().startsWith('/'),
        width: z.number(),
        height: z.number(),
        alt: z.string().min(10),
      })
      .optional(),
    /** Drives the URL: /use-cases/x, /for/x, /lp/x. */
    group: z.enum(['use-cases', 'for', 'lp']),
    draft: z.boolean().default(false),
    updated: z.date(),
  }),
});

const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '**/*.mdx' }),
  schema: z.object({
    seo,
    title: z.string(),
    excerpt: z.string(),
    published: z.date(),
    updated: z.date().optional(),
    author: z.string().default('Structed'),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    /** Set by the content machine so a post can be traced to what produced it. */
    source: z.string().optional(),
  }),
});

/** Privacy, terms, cookies. Dated, because "last updated" is a legal claim. */
const legal = defineCollection({
  loader: glob({ base: './src/content/legal', pattern: '**/*.mdx' }),
  schema: z.object({
    seo,
    title: z.string(),
    effective: z.date(),
    updated: z.date(),
  }),
});

export const collections = { landings, blog, legal };
