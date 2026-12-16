/**
 * Every word on the homepage, in one file, so a copy change is a one-file diff
 * that a non-engineer can read in a pull request.
 *
 * Three editorial decisions are baked in here, each of which the Framer site
 * left ambiguous because it shipped a separate DOM per breakpoint and the copy
 * differed between them (see design-notes.md §1 in the private record):
 *
 * 1. Where desktop and mobile said different things, the DESKTOP wording wins.
 *    A responsive page has one copy, and the desktop strings are the fuller
 *    ones: "1. Set up interview in 60 seconds", not "1. Set up in 1 min".
 * 2. The page has exactly one h1. Below 810px the Framer page had none at all.
 * 3. The offer is the free tier plus Pro at $29. Two FAQ answers used to
 *    contradict the pricing block sitting a screen above them; they are
 *    corrected here, and the correction is marked.
 */

export const hero = {
  h1: 'Get the scope, the estimate and the plan from one client interview',
  /** Underlined in the original with an absolutely-positioned div pinned to
   *  hard-coded pixel offsets. Here the span is wrapped around the words, so
   *  it still lines up when the copy or the font changes. */
  h1Underline: 'from one client interview',
  /** Two separate blocks on the original, not one paragraph: a 30px/800 line
   *  with the word "Structed" in violet, then a 15px grey line under it. The
   *  first rebuild merged them and lost the hierarchy. */
  subheadBrand: '',
  subheadLead: "Even if your client can't explain what they want. Structed talks to them while you get on with your work.",
  subheadNote:
    'No questionnaires, no discovery calls, no notes to turn into a brief. Try it on your next client.',
  cta: {
    label: 'Get Structed for free',
    href: 'https://app.structed.ai/sign-up',
  },
  note: 'Free to start. No credit card.',
  video: {
    // Recorded against the real product by
    // `pnpm demo client-interview --url http://127.0.0.1:4300 --fixture`,
    // which builds its own interview and signs nobody in. 1024x754 keeps the
    // aspect of the 2.0 MB Framer original it replaces, so this block's height
    // on the page is unchanged.
    src: '/demo/hero.mp4',
    poster: '/demo/hero-poster.jpg',
    width: 1024,
    height: 754,
    label:
      'A Structed interview in progress: the agent asks a question and the client answers in their own words.',
  },
};

/**
 * The black full-bleed band between the hero video and the steps. The first
 * clause of the lede is yellow on the original and the rest is white; it is
 * one sentence, so it is carried as two halves rather than as two strings a
 * translator would read as separate.
 */
/**
 * How it works, the loop (agreed with Marina 2026-12-13). Photos are
 * Midjourney portraits Marina generated for this block. Steps read top to
 * bottom; no full stops, as elsewhere on the page.
 */
export const howLoop = {
  badge: 'How it works',
  title: 'Send Structed. Get the whole picture back.',
  you: { label: 'You', image: '/images/home/how-you.jpg', alt: 'A freelance marketer working on a laptop at her kitchen table' },
  client: { label: 'Your client', image: '/images/home/how-client.jpg', alt: 'A garage owner reading his phone in his workshop' },
  steps: [
    'You send an interview link',
    'Structed talks to your client',
    'You get a brief, an estimate and a plan',
  ] as [string, string, string],
  marks: [['interview link'], ['your client'], []] as [string[], string[], string[]],
  docs: ['Brief', 'Estimate', 'Plan'],
};

/**
 * Your client's side, after the steps (agreed with Marina 2026-12-16). From
 * interviews with 15 clients of service providers, all daily AI users, in
 * December 2026. The source line stays with the block.
 */
export const clientSide = {
  badge: "Your client's side",
  title: 'Your client pays for your hour. They want it spent on their problem.',
  mark: 'their problem',
  lede: "We asked 15 clients how they'd feel talking to their provider's AI first. They all use AI every day, can't stand chatbots and hate wasting time. But an hour with a specialist costs money, and every minute spent explaining their situation is a minute not spent solving it. So they're glad to talk to an AI first, on three conditions.",
  conditionsLabel: "They'll talk to it when",
  conditions: [
    { title: "They see what's in it for them", body: 'A more accurate price, plan or proposal.' },
    { title: 'It helps you understand them', body: 'They expect you to get their situation better than from a call.' },
    { title: "It's smart, not a chatbot", body: 'Questions about their problem, not a form to fill in.' },
  ],
  examples: [
    { label: 'Renovation', body: 'A homeowner will describe the house in detail if it helps the builder understand the job and price it properly.' },
    { label: 'Career coaching', body: 'Someone will spend time with the AI first if they expect it to be useful to them too.' },
  ],
  source: 'Interviews with 15 clients of service providers, December 2026.',
};

/** Heading of the three-steps screen, under the loop. Agreed with Marina 2026-12-16. */
export const stepsIntro = {
  badge: 'Step by step',
  title: 'What happens at each step',
};

/**
 * Three alternating rows. Each carries its own full-bleed wash, which is the
 * section's identity on the original: violet above step 1, nothing behind
 * step 2, amber above step 3.
 *
 * The media was wrong in the first rebuild. The 22-second screen recording is
 * the SETUP demo and belongs to step 1; step 2 and step 3 are the two product
 * screenshots. Putting the video on step 2 left step 1 with nothing beside a
 * heading that promises to show you a 60-second setup.
 */
export const steps = [
  {
    title: 'Set up in 2 minutes',
    mark: '2 minutes',
    // 70 is counted from src/data/specialisations.ts. 314 is counted from the
    // product's deliverables library (agreed 2026-12-16); recount it there
    // when the library grows. The list itself stays off the site.
    body: "Structed already knows what to ask your client, with built-in expertise across 70 specialisations and 314 deliverables. Just select what you're working on.",
    points: [
      // The topics named for Email campaign are a product claim: keep them to
      // what the interview always covers for that deliverable.
      // Each point answers one objection: do I have to teach the AI, do I
      // have to understand the project first, is this a questionnaire.
      { text: 'No prompts or questionnaires to create', example: 'Pick "Email campaign" and Structed knows to ask about the offer, the audience and the deadline.' },
      { text: 'No detailed brief needed', example: 'Even a client message like "need an email to sell off stock asap" is enough to get started.' },
      { text: 'No fixed list of questions', example: "Structed adapts the interview to your client's answers." },
    ],
    tone: 'violet' as const,
    mediaSide: 'start' as const,
    media: {
      type: 'video' as const,
      // Recorded against the live product by
      // `pnpm demo setup-interview-phone`. Shot as a phone on purpose: see
      // Video.astro. 85 KB against the Framer original's 2.1 MB.
      //
      // Worth re-recording: this file was made while the demo pointer overlay
      // was silently failing to install, so the tap that opens the category
      // list happens with nothing on screen to show a finger did it. The
      // overlay is fixed; the recording predates the fix.
      //
      // It needs a session against **production**, which is the part that has
      // held it up. Recording it locally was tried and reverted: the local
      // checkout's setup screen is a different form from the one production
      // serves, so the video showed a screen no visitor can reach. See the
      // scenario's own header for the one-request way to check.
      src: '/demo/setup-interview-phone.mp4',
      poster: '/demo/setup-interview-phone-poster.jpg',
      width: 390,
      height: 844,
      label:
        'The setup screen: choosing a category, and the services for it appearing — long-form B2B content, email copywriting, landing pages and the rest.',
    },
  },
  {
    title: 'Your client, interviewed by Structed',
    mark: 'interviewed',
    body: 'While you get on with your day, Structed talks to your client the way a senior specialist would. It finds out why they need the work, not only what they asked for.',
    // No interview length here: it depends on the client. Long spoken
    // answers have finished in 8 minutes; some clients took two days to think.
    points: [
      { text: "Finds what your client didn't say", example: "A store closing down asked for a clearance email. Structed asked if they also wanted to thank the customers who'd stayed with them for years." },
      { text: 'Questions worth thinking about', example: 'Some clients are done in 8 minutes. Others ask for two days to think, because no one had asked them that before.' },
      { text: 'Your client needs no instructions', example: 'Voice or text, in their own language, whenever suits them. They can stop and come back later.' },
    ],
    tone: 'plain' as const,
    mediaSide: 'end' as const,
    media: {
      type: 'image' as const,
      src: '/images/product-chat-ui.png',
      width: 598,
      height: 803,
      label:
        'The interview in progress: the agent asks about tone of voice for a car-dealership campaign and the client answers in their own words.',
    },
  },
  {
    title: 'Scope, estimate, plan. Ready.',
    mark: 'Ready.',
    body: 'Structed turns the interview into the documents you work from. Every line comes from what your client said.',
    points: [
      { text: 'Nothing made up', example: "What your client didn't answer is flagged as an open question, not guessed." },
      { text: 'Structured, not a wall of text', example: 'Requirements and scope by section, the estimate by deliverable, the plan on a timeline. Export to PDF, Markdown or HTML.' },
      // The product says the same of itself: hours are a starting point, not a quote.
      { text: 'A starting point you control', example: 'Hours at your rate. Change any line before you send it to your client.' },
    ],
    tone: 'amber' as const,
    mediaSide: 'start' as const,
    media: {
      type: 'image' as const,
      src: '/images/product-brief-document.png',
      width: 593,
      height: 870,
      label:
        'A finished brief: campaign objective, audience, product, key message and call to action, each filled in from the interview.',
    },
  },
];

/**
 * Three white cards on a full-bleed violet band. The images are the original's
 * own mock-ups of a Reddit post, a WhatsApp thread and a Slack channel. They
 * are not decoration: each carries the copy that makes the point, which is why
 * they have real alt text rather than an empty attribute.
 */
export const pains = {
  title: 'If you work in marketing, you know…',
  items: [
    {
      title: 'GPT-generated briefs. Pages of fluff, zero insight',
      image: '/images/pain-reddit.png',
      width: 620,
      height: 375,
      alt: 'A forum post asking whether ChatGPT-written briefs drive you crazy too, saying a 22-page brief took two hours to read and scope and the client had not read it either.',
    },
    {
      title: 'Doing the same work twice. Getting paid once.',
      image: '/images/pain-whatsapp.png',
      width: 620,
      height: 540,
      alt: 'A group chat where a salon client said the work was not what they wanted, and the freelancer redid 40% of it for free.',
    },
    {
      title: 'Endless calls, emails, and questions. Then they disappear',
      image: '/images/pain-slack.png',
      width: 622,
      height: 595,
      alt: 'A team channel where a client took two calls and a long email thread to scope the work, then stopped replying.',
    },
  ],
};


/**
 * BLOCK 2. The pains, written as moments people recognise rather than as a
 * list of complaints (the Segmentable pattern, agreed with Marina 2026-12-09).
 * These are the site's words, not the product's archetypes: the archetypes are
 * internal and are never shown to a visitor.
 *
 * DRAFT COPY. Written from the customer portrait on the Miro board, not yet
 * checked against real interviews.
 *
 * `href` points at the closest existing page. A situation without its own
 * page yet carries none, rather than a link to something that does not exist.
 */
export const situations = {
  badge: 'Situations',
  title: 'When you need Structed',
  lede: 'The situations differ, the problem is the same: you need a clear understanding of what the client needs, fast, and solid enough to build the work on.',
  /**
   * Agreed with Marina 2026-12-10. Each card: the situation (label), the
   * label spelled out (title), why it hurts (pain), and the product feature
   * that answers it (outcome). "70 specialisations" is the figure to use
   * everywhere on the site.
   */
  items: [
    {
      label: 'Generated by LLM',
      title: 'Clients send AI slop',
      mark: 'AI slop',
      pain: 'The client asked ChatGPT for a brief, and digging the meaning out of it is your headache.',
      outcome: 'AI interviewer + structured brief',
      href: '/situations/generated-by-llm',
    },
    {
      label: 'No time',
      title: "Clients can't find time to brief you",
      mark: 'find time',
      pain: "And without their requirements, you can't start the work.",
      outcome: 'Voice or text interview, any time',
      href: '/situations/no-time',
    },
    {
      label: 'Unpaid hours',
      title: 'You earn less than you planned',
      mark: 'less',
      pain: 'Calls, messages and back and forth eat hours that never make it into the price.',
      outcome: 'Two-minute interview setup',
      href: '/situations/unpaid-hours',
    },
    {
      label: 'Researcher by force',
      title: 'You run discovery nobody trained you for',
      mark: 'nobody trained you',
      pain: "The questions you didn't know to ask come back later as revisions.",
      outcome: 'Research expertise encoded for 70 specialisations',
      href: '/situations/researcher-by-force',
    },
    {
      label: 'Pricing',
      title: 'You price projects by gut feel',
      mark: 'gut feel',
      pain: 'The real hours show up after the fee is agreed, and so does the lost margin.',
      outcome: 'Estimate calculator + work planner',
      href: '/situations/pricing',
    },
    {
      label: 'Expert, not freelancer',
      title: 'You want clients to treat you as an expert',
      mark: 'an expert',
      pain: "You're good at what you do. Clients should see it from day one.",
      outcome: 'Advanced AI in your process',
      href: '/situations/expert-not-freelancer',
    },
  ],
};

/**
 * BLOCK 3. The jobs people already do by hand before the work starts. Each
 * one is a search people already make ("client intake form template"), which
 * is why each will get its own /tools page. Until those exist, no links.
 *
 * DRAFT COPY.
 */
export const jobs = {
  badge: 'WHAT YOU DO TODAY',
  title: 'Before any project starts, you do the same jobs by hand',
  lede: 'On every project, for every client. Structed starts all of them from one interview.',
  items: [
    { title: 'Client brief', body: 'Write it yourself from notes, or wait for the client to fill one in.' },
    { title: 'Questionnaire', body: 'Write the questions, send them, chase the answers.' },
    { title: 'Client intake form', body: 'The same form for every client, whatever the project.' },
    { title: 'Discovery call', body: 'An hour on the call, another hour writing it up.' },
    { title: 'Scope of work', body: 'Decide what is in, what is out and who provides what.' },
    { title: 'Estimate', body: 'Break the work into tasks and guess the hours.' },
  ],
};

/**
 * BLOCK 4. Why the usual ways fail. Builds on block 3: the questionnaire,
 * the call and the chatbot are the jobs above, judged by who pays for them.
 *
 * DRAFT COPY.
 */
export const compromises = {
  /** Agreed with Marina 2026-12-13, after Segmentable's "three compromises" block.
   *  Rewritten with her 2026-12-14: the heading names the problem, the lede says
   *  why it exists, each card is one way of paying for it. */
  badge: 'Why Structed',
  title: 'Gathering client requirements always came at a cost',
  lede: 'The client has the context. You have the expertise. Bringing the two together is the bottleneck.',
  items: [
    {
      icon: 'self',
      way: 'Doing it yourself',
      cost: 'Thorough, but unpaid',
      body: 'Client calls, AI transcripts, brief writing, follow\u2011up questions. 2–3 hours nobody pays for.',
    },
    {
      icon: 'team',
      way: 'Delegating to your team',
      cost: 'Shared, but fragmented',
      body: 'Everyone sees a different piece of the puzzle. You can delegate discovery, but not your\u00a0expertise.',
    },
    {
      icon: 'form',
      way: 'Sending a questionnaire',
      cost: 'Fast, but unreliable',
      body: 'Clients paste it into ChatGPT. Back come answers with neither their context nor your\u00a0expertise.',
    },
  ],
  /** Not a list after a colon: "removes the trade-offs: a, b, c" read as listing
   *  the compromises themselves (Marina, 2026-12-14). */
  closingLead: "With Structed, you don't have to choose.",
  closing: 'It interviews your client in depth and delivers clear requirements while you do paid work.',
  closingLink: { label: 'See the full comparison →', href: '/compare' },
};

/**
 * BLOCK 6. Proof. There are no customer quotes on the site yet, and
 * docs/WRITING.md holds every number to a source named on the page. Until both
 * exist this block renders a visible DRAFT note on staging, so it cannot be
 * published by accident looking finished.
 */
export const proof = {
  badge: 'WHAT PEOPLE GOT BACK',
  title: 'What freelancers and agencies say',
  stat: { value: '91%', label: 'of requirements captured in one interview' },
  draftNote:
    'DRAFT: needs 2 to 3 real customer quotes, and a source for the 91% figure, before this is published.',
};

/**
 * BLOCK 7. The two fears left before signing up: will my client mind, and is
 * their data safe. The data lines repeat the FAQ answer already on the site
 * word for word, because a new data claim is a legal claim (WRITING.md).
 */
export const clientSafety = {
  title: 'Your client just talks. Their answers stay private.',
  client: {
    heading: 'For your client',
    points: [
      'No forms to fill in and no jargon to learn.',
      'They speak or type in their own language, whenever suits them.',
      'They can stop and come back later. Their progress is saved.',
    ],
  },
  data: {
    heading: 'For their data',
    points: [
      'All conversations and project data are encrypted.',
      "We don't use your client's confidential information to train public AI models.",
    ],
  },
};

/** BLOCK 8, after the FAQ. */
export const closing = {
  title: 'Send Structed to your next client',
  note: 'Free to start. No credit card.',
};

/**
 * The tools around the interview, in the order a provider uses them on one
 * project. This is how the toolkit is sold: one chain, not a menu of separate
 * products (two products behind one button confused people at the agency
 * launch, structed-app #878).
 *
 * `status` is what keeps this honest. docs/WRITING.md: a feature described in
 * the present tense exists today. Anything not shipped says "Coming soon", and
 * moves to "Available" only in the commit that follows the release.
 */
export type ToolStatus = 'available' | 'beta' | 'soon';

export const tools = {
  badge: 'TOOLS',
  title: 'From the first client conversation to an agreed plan',
  lede: 'Structed started with the interview. These are the tools around it, in the order you use them on a project.',
  stages: [
    {
      name: 'Interview',
      items: [
        {
          title: 'AI discovery interview',
          body: 'Send one link. The agent asks, follows up, and digs into what this project needs.',
          status: 'available' as ToolStatus,
        },
        {
          title: 'Voice or text, any language',
          body: 'Clients speak or type in their own language, whenever suits them.',
          status: 'available' as ToolStatus,
        },
        {
          title: 'Research studies',
          body: 'One link, many respondents, each in their own interview. Export reports and transcripts.',
          status: 'beta' as ToolStatus,
        },
      ],
    },
    {
      name: 'Brief',
      items: [
        {
          title: 'Project brief',
          body: 'A structured brief with gaps and assumptions flagged.',
          status: 'available' as ToolStatus,
        },
        {
          title: 'Follow-up questions',
          body: 'What is still open, ready for your next client call.',
          status: 'available' as ToolStatus,
        },
        {
          title: 'Transcripts and export',
          body: 'Every answer in full. Brief and transcript as PDF, Markdown or HTML.',
          status: 'available' as ToolStatus,
        },
      ],
    },
    {
      name: 'Estimate and plan',
      items: [
        {
          title: 'Estimate by deliverable',
          body: 'Tasks and hour ranges for each deliverable, priced at your rate.',
          status: 'soon' as ToolStatus,
        },
        {
          title: 'Work plan with a Gantt chart',
          body: 'Phases, durations and dependencies on one timeline.',
          status: 'soon' as ToolStatus,
        },
        {
          title: 'Additional work',
          body: 'Related deliverables the client has not asked for yet.',
          status: 'soon' as ToolStatus,
        },
      ],
    },
    {
      name: 'With your client',
      items: [
        {
          title: 'Client page',
          body: 'Your client sees the estimate, the plan and the status behind one link.',
          status: 'soon' as ToolStatus,
        },
        {
          title: 'Status updates',
          body: 'Brief ready, estimate sent, phase done. Your client hears it as it happens.',
          status: 'soon' as ToolStatus,
        },
        {
          title: 'Follow-up interviews',
          body: 'A second interview that asks only what is still open.',
          status: 'soon' as ToolStatus,
        },
      ],
    },
    {
      name: 'Around the project',
      items: [
        {
          title: 'Project assistant',
          body: 'Suggests the next step on each project and starts it for you.',
          status: 'soon' as ToolStatus,
        },
        {
          title: 'Claude connector',
          body: 'Run interviews and read briefs and transcripts from Claude, Claude Code or Cursor.',
          status: 'available' as ToolStatus,
        },
        {
          title: 'Team workspace',
          body: 'Colleagues work on the same projects, with seats you control.',
          status: 'available' as ToolStatus,
        },
      ],
    },
  ],
};

/**
 * DRAFT PRICING, staging only (2026-12-05). The numbers and quotas are a
 * starting point to be set on staging with Marina before anything is
 * published to www. The app does not enforce interview quotas yet: that is the
 * Stripe work in structed-app, designed but not built.
 *
 * Removed on purpose: "Interview yourself" (self-interview is switched off in
 * the app since #878) and "buy extra credits / credits never expire" (the app
 * has no credits). Put them back only when the app does them.
 */
export const pricing = {
  title: 'Let Structed do the work',
  lede: 'Start with 3 free discovery interviews a month. Upgrade when you need more.',
  plans: [
    {
      name: 'Free',
      forWhom: 'For occasional projects and new ideas',
      price: '$0',
      cadence: '/ month',
      quota: '3 interviews a month',
      features: [
        'AI-led discovery interviews by voice or text',
        'Detailed project brief with gaps flagged',
        'Follow-up questions for your next client call',
        'Transcripts and PDF export',
        'No credit card required',
      ],
      cta: { label: 'Start free', href: 'https://app.structed.ai/sign-up' },
    },
    {
      name: 'Pro',
      forWhom: 'For freelancers running client projects every month',
      price: '$29',
      cadence: '/ month',
      quota: '15 interviews a month',
      features: [
        'Everything in Free',
        'Coming soon: estimate and work plan with a Gantt chart',
        'Coming soon: client page with status updates',
        'Coming soon: follow-up interviews that build on earlier answers',
      ],
      cta: {
        label: 'Upgrade for $29',
        href: 'https://buy.stripe.com/fZudRb6OG8Vke8GcfK1Jm08',
      },
      emphasis: true,
    },
    {
      name: 'Agency',
      forWhom: 'For teams that run discovery for many clients',
      // DRAFT: placeholder price, to be set on staging.
      price: '$99',
      cadence: '/ month',
      quota: '3 seats, 50 interviews a month',
      features: [
        'Everything in Pro',
        'Team workspace with shared projects',
        'Research studies: one link, many respondents (beta)',
        'Claude connector for Claude, Claude Code and Cursor',
      ],
      cta: { label: 'Talk to us', href: '/contact' },
    },
  ],
};

/**
 * The logo ticker. These are five third-party marks, carried over as the
 * images the live site already serves rather than redrawn or replaced with
 * text: the migration is meant to preserve what structed.ai shows today, and
 * substituting a text list changed the page. Whether the site is entitled to
 * display any of them is a question for a human, and it is the same question
 * it was before the move.
 */
export const credentials = {
  label: 'Powered by world-class AI and Behavioral Science',
  items: [
    { name: 'Anthropic', src: '/images/cred-anthropic.png', width: 284, height: 32 },
    { name: 'Behavioural Insights Team', src: '/images/cred-bit.png', width: 162, height: 140 },
    {
      name: 'Microsoft for Startups',
      src: '/images/cred-microsoft-for-startups.png',
      width: 248,
      height: 139,
    },
    {
      name: 'City, University of London',
      src: '/images/cred-city-university-london.png',
      width: 136,
      height: 157,
    },
    {
      name: 'Goal-oriented theory',
      src: '/images/cred-goal-oriented-theory.jpg',
      width: 162,
      height: 134,
    },
  ],
};

export const faq = [
  {
    q: 'How is Structed different from ChatGPT or other AI tools?',
    a: [
      "You can't simply send your ChatGPT to a client and have it conduct a proper discovery interview for you.",
      "Even if your client starts their own AI conversation, a general-purpose chatbot doesn't automatically know how to run a professional interview, which requirements matter for a particular marketing deliverable, or when to dig deeper instead of filling in the gaps with assumptions.",
      'Structed is built specifically for this job. You send a link, and it conducts the interview using its knowledge of 1,200+ marketing deliverables, adapting questions to the project and each answer. Then it writes a structured brief, flags missing information, and suggests what you should clarify next.',
    ],
  },
  {
    q: 'Why not just send my client a questionnaire?',
    a: [
      "A questionnaire only collects answers to the questions you've already thought of. If your client misunderstands a question, gives a vague answer, or leaves out something important, you still have to follow up yourself.",
      'Structed works differently. It asks questions based on the project, follows up on what people actually say, and explores details they might never think to mention. So you get much more than a completed form: you get the requirements you need to move the project forward.',
    ],
  },
  {
    q: 'What are the benefits of using Structed?',
    a: [
      'Structed saves you hours of work on every project by handling client interviews, gathering requirements, and writing the brief for you.',
      'No discovery calls to schedule or run. Send a link and let Structed handle the conversation while you focus on other work.',
      'No questionnaires or interview preparation. Structed already knows what to ask for different marketing projects.',
      'Less chasing clients for missing information. Adaptive follow-up questions help uncover important details in the first conversation.',
      'Less time spent writing briefs. Get a detailed, structured document instead of sorting through recordings, notes, and scattered messages.',
      'Fewer misunderstandings and costly revisions. Clearer requirements from the start help reduce scope confusion and unnecessary rework.',
      'More productive client meetings. Use your time together to discuss decisions, ideas, and unresolved questions instead of collecting basic information.',
      "A consistent discovery process across projects. Get the same systematic approach whether you're working with a new client, a colleague, or your own team.",
    ],
  },
  {
    q: 'How does Structed know what questions to ask?',
    a: [
      "Structed is built around 1,200+ marketing deliverables, 300 business scenarios, and 100,000 project parameters. It uses this knowledge to adapt its questions to the type of project, the industry, and what the person says during the interview. It doesn't follow a fixed questionnaire.",
    ],
  },
  {
    q: 'Can I use Structed for internal projects, not just clients?',
    a: [
      // CORRECTED (staging, 2026-12-05): dropped "or answer the questions
      // yourself". The self-interview path is switched off in the app (#878).
      "Yes. You can interview a client, or collect requirements from colleagues and stakeholders. Structed adapts the interview to the work you're doing, whether it's a website, a marketing campaign, a content strategy, or something else.",
    ],
  },
  {
    q: 'Will my clients understand how to use it, or do they need instructions?',
    a: [
      'No instructions needed. If they can talk or type, they can use Structed. It feels like a natural conversation with a smart assistant. Your client simply speaks their mind, and the AI handles the rest.',
    ],
  },
  {
    // CORRECTED. The live answer says "most professional tiers allow for
    // multiple active discovery processes simultaneously", which contradicts
    // the pricing block one screen above it, where the plans are 3 and 15
    // interviews a month. Of the two, the pricing block is what we charge.
    q: 'How many clients and projects can I run?',
    a: [
      // CORRECTED (staging, 2026-12-05): the credits sentence is gone. The app
      // has no credits; it comes back if the Stripe work adds them.
      'There is no limit on how many different clients or projects you use Structed for. What the plan sets is how many interviews you run each month: 3 on Free, 15 on Pro, 50 on Agency.',
    ],
  },
  {
    q: 'What languages does Structed support?',
    a: [
      'Structed is multilingual. Your client can speak in their native language, and the AI will understand and generate the final brief in the language you require.',
    ],
  },
  {
    q: "How does Structed protect my client's data?",
    a: [
      "We take privacy seriously. All conversations and project data are encrypted. We don't use your client's confidential information to train public AI models.",
    ],
  },
  {
    // CORRECTED. The live answer says the free plan includes "3 complete
    // projects"; the pricing block says 3 interviews a month. Same number,
    // two different units, on one page.
    q: 'Can I try Structed for free?',
    a: [
      'Yes. The Free plan gives you 3 interviews a month with access to all the core features. For each one you set up the interview, let Structed conduct it, and get a detailed, ready-to-use project brief.',
      'If you need more, you can upgrade to Pro at any time.',
    ],
  },
  {
    q: 'What makes Structed so smart?',
    a: [
      'Structed is built on a multi-agent architecture that replicates the workflow of a senior marketing team. Instead of a linear script, it uses:',
      'Deep interview techniques. The agent uses professional laddering and probing methods to uncover the "why" behind every client request, the way a human strategist would.',
      'Marketing mix integration. The system knows the 4P and 7P frameworks, Jobs-to-be-Done, and consumer behaviour psychology, so no critical business detail is missed.',
      'Real-time idea generation. It cross-references client answers with industry benchmarks to suggest creative directions during the conversation.',
      'Autonomous synthesis. It filters out the noise and keeps the strategic detail needed for a brief you can act on.',
    ],
  },
  {
    q: 'What if my client gets interrupted during the interview?',
    a: [
      'No problem. Your client does not have to finish in one sitting. They can close the tab, take a call, or come back the next day, and all their progress is saved. They pick up exactly where they left off.',
    ],
  },
];

/**
 * The homepage shows seven of the questions; the rest stay in `faq` for
 * /llms.txt and the pricing page. Picked by question so a reworded answer
 * keeps its place, and a renamed question fails the build instead of
 * silently dropping out.
 */
const HOME_FAQ = [
  'How is Structed different from ChatGPT or other AI tools?',
  'Why not just send my client a questionnaire?',
  'How does Structed know what questions to ask?',
  'Will my clients understand how to use it, or do they need instructions?',
  'What if my client gets interrupted during the interview?',
  'What languages does Structed support?',
  'Can I try Structed for free?',
];
export const homeFaq = HOME_FAQ.map((q) => {
  const item = faq.find((f) => f.q === q);
  if (!item) throw new Error(`Homepage FAQ: no question "${q}" in faq`);
  return item;
});
