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
  h1: 'Know what to deliver, how much to charge and how long it will take',
  /** Underlined in the original with an absolutely-positioned div pinned to
   *  hard-coded pixel offsets. Here the span is wrapped around the words, so
   *  it still lines up when the copy or the font changes. */
  h1Underline: 'how long it will take',
  /** Two separate blocks on the original, not one paragraph: a 30px/800 line
   *  with the word "Structed" in violet, then a 15px grey line under it. The
   *  first rebuild merged them and lost the hierarchy. */
  subheadBrand: 'Structed',
  subheadLead: ' gathers their needs through AI-led interviews and turns them into requirements.',
  subheadNote:
    'No questionnaires to create. No discovery calls to run. No briefs to write from scratch.',
  cta: {
    label: 'Get Structed for free',
    href: 'https://app.structed.ai/sign-up',
  },
  note: 'Built for 100+ marketing specialisations',
  video: {
    src: '/demo/hero.mp4',
    poster: '/demo/hero-poster.jpg',
    width: 848,
    height: 624,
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
export const adapt = {
  badge: 'HOW STRUCTED WORKS',
  title: 'Not a scripted chat bot. Built to adapt.',
  ledeHighlight: '91% of requirements captured in one interview,',
  ledeRest: ' tailored to any industry and marketing deliverable.',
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
    title: 'Set up interview in 60 seconds',
    body: 'Choose your project type, add a little context, and share the interview link. Structed handles the rest.',
    points: [
      'Choose category and deliverable',
      'Add a quick context, no prompts required',
      'Share the interview link',
    ],
    tone: 'violet' as const,
    mediaSide: 'start' as const,
    media: {
      type: 'video' as const,
      // Recorded against the live product by
      // `pnpm demo setup-interview-phone`. Shot as a phone on purpose: see
      // Video.astro. 85 KB against the Framer original's 2.1 MB.
      src: '/demo/setup-interview-phone.mp4',
      poster: '/demo/setup-interview-phone-poster.jpg',
      width: 390,
      height: 844,
      label:
        'The setup screen: choosing a category, and the services for it appearing — long-form B2B content, email copywriting, landing pages and the rest.',
    },
  },
  {
    title: 'Let Structed talk to clients or team',
    body: 'Send the link and get back to your work. Structed leads the conversation, asks relevant follow-up questions, and uncovers the details your project needs.',
    points: [
      'Speak or type, anywhere, anytime',
      '1,200+ marketing deliverables, 300 business scenarios, 100,000 parameters, all built in',
      '15 to 20 minutes, with no unnecessary questions',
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
    title: 'Get a project brief with clear requirements',
    body: 'After the interview, Structed reviews the answers and writes your project brief, using its marketing knowledge to make sense of the details.',
    points: [
      'The full picture, with gaps and assumptions flagged',
      'Suggested follow-up questions for your next client call',
      'Every detail traceable to the original answers',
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

export const pricing = {
  title: 'Let Structed do the work',
  lede: 'Start with 3 free discovery interviews. Upgrade when you need more.',
  plans: [
    {
      name: 'Free',
      forWhom: 'For occasional projects and new ideas',
      price: '$0',
      cadence: '/ month',
      quota: '3 interviews a month',
      features: [
        'AI-led discovery interviews and detailed project briefs',
        'Interview yourself, your clients or your stakeholders',
        'No credit card required',
      ],
      cta: { label: 'Start free', href: 'https://app.structed.ai/sign-up' },
    },
    {
      name: 'Pro',
      forWhom: 'For regular use and multiple projects',
      price: '$29',
      cadence: '/ month',
      quota: '15 interviews a month',
      features: [
        'Everything in Free',
        'Buy extra credits any time',
        'Purchased credits never expire',
      ],
      cta: {
        label: 'Upgrade for $29',
        href: 'https://buy.stripe.com/fZudRb6OG8Vke8GcfK1Jm08',
      },
      emphasis: true,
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
      "Yes. You can interview a client, collect requirements from colleagues or stakeholders, or answer the questions yourself when planning a new project. Structed adapts the interview to the work you're doing, whether it's a website, a marketing campaign, a content strategy, or something else.",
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
      'There is no limit on how many different clients or projects you use Structed for. What the plan sets is how many interviews you run each month: 3 on Free, 15 on Pro.',
      'On Pro you can buy extra credits at any time, and purchased credits never expire.',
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
