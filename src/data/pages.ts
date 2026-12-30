/**
 * Titles and descriptions of the standalone pages, read by the page itself and
 * by /llms.txt. The landings and situations carry theirs in their own data;
 * these had theirs inline in the .astro file, where llms.txt could not see
 * them, so it left the pricing and comparison pages out.
 */
import { SPECIALISATIONS_TOTAL } from './specialisations.ts';

export const pages = {
  pricing: {
    path: '/pricing',
    title: 'Pricing: free to start, Pro from $29 | Structed',
    description:
      'Structed plans: Free with 3 AI client interviews a month, Pro for freelancers, and Agency for teams. See what each plan includes.',
  },
  compare: {
    path: '/compare',
    title: 'A discovery call, ChatGPT or Structed: an honest comparison',
    description:
      "Doing discovery yourself, handing it to someone, a form with ChatGPT or Structed: compared on your time, the client's time, depth and what you get.",
  },
  specialisations: {
    path: '/specialisations',
    title: `Requirements gathering for ${SPECIALISATIONS_TOTAL} specialisations | Structed`,
    description:
      'Every marketing specialisation Structed interviews clients for, from email copywriting to technical SEO, with when each one fits.',
  },
};
