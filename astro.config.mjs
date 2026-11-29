// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import site from './site.config.ts';

export default defineConfig({
  site: site.url,
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [
    mdx(),
    // Template leftovers are excluded at the source: a page that should not be
    // indexed must not be in the sitemap either. The September audit found eight
    // Draftr template posts sitting in the live sitemap for two months.
    sitemap({ filter: (page) => !site.sitemap.exclude.some((re) => new RegExp(re).test(page)) }),
  ],
  vite: { plugins: [tailwindcss()] },
});
