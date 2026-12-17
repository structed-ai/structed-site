import site from '../../site.config.ts';

/**
 * The navigation, in one place, because it renders three times: the desktop
 * bar, its two dropdowns, and the mobile menu. On the Framer site those were
 * separate copies and drifted.
 */
export const useCases = [
  { label: 'Client discovery', blurb: 'Find the missing context before work starts.', href: '/use-cases/client-discovery' },
  { label: 'Marketing briefs', blurb: 'Turn messy client input into clear direction.', href: '/use-cases/marketing-briefs' },
  { label: 'Stakeholder alignment', blurb: 'Surface assumptions and contradictions early.', href: '/use-cases/stakeholder-alignment' },
  { label: 'Project kickoffs', blurb: 'Start with decisions, not another discovery call.', href: '/use-cases/project-kickoffs' },
  { label: 'Scope clarity', blurb: 'Catch vague scope before it becomes rework.', href: '/use-cases/scope-clarity' },
];

export const roles = [
  { label: 'For agencies', blurb: 'Let clients brief themselves before kickoff.', href: '/for/agencies' },
  { label: 'For consultants', blurb: 'Get context before the first working session.', href: '/for/consultants' },
  { label: 'For marketing teams', blurb: 'Align campaign context before the work begins.', href: '/for/marketing-teams' },
  { label: 'For founders', blurb: 'Turn scattered ideas into a usable project brief.', href: '/for/founders' },
  { label: 'For freelancers', blurb: 'Collect client context without unpaid chasing.', href: '/for/freelancers' },
];

export const primary = [
  { label: 'How it works', href: '/#how-it-works' },
  { label: 'Tools', href: '/pricing#tools' },
  { label: 'Use cases', menu: useCases },
  { label: 'Roles', menu: roles },
  { label: 'Price', href: '/pricing' },
];

export const signIn = { label: 'Sign in', href: site.app.signIn };
export const tryNow = { label: 'Try now', href: site.app.signUp };
