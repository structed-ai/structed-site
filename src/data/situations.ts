/**
 * Situation pages: /situations/<slug>. One page per card in the homepage
 * Situations block. Structure agreed with Marina on 2026-12-10, after
 * Segmentable's situation pages: hero, "recognise yourself" with now/with,
 * why the brief is not slop, a traced example from interview to brief, FAQ,
 * and one call to try it. No pricing block on purpose.
 *
 * The FAQ answers are drafts Marina will rewrite.
 */
export interface TracePair {
  /** The words in the client's answer that get the hand-drawn mark. */
  said: string;
}
export interface Situation {
  slug: string;
  badge: string;
  /** The card's result, shown in the crumb in place of the badge. */
  result: string;
  seoTitle: string;
  seoDescription: string;
  h1: string;
  /** Words in the h1 that get the hand-drawn wave. */
  h1Mark: string;
  lede: string;
  /** Example specialisations, then a count of the rest (70 in total, see specialisations.ts). */
  roles: string[];
  facts: string[];
  /** Replaces "Recognise yourself" + now/with on a page: the usual question beside a researcher's. */
  questionPairs?: { usual: string; researcher: string }[];
  /** Heading over the recognise list; default "Recognise yourself?". */
  recogniseTitle?: string;
  recognise: string[];
  /** Column headings for the comparison; default "Now" / "With Structed". */
  vsLabels?: [string, string];
  now: string[];
  withStructed: string[];
  /** Kicker and heading over the why cards; default "Why it works" / "Why this brief isn't slop". */
  whyHeading?: [string, string];
  /** Real product screenshots for this situation, shown after the recognise block. */
  product?: { title: string; shots: { src: string; width: number; height: number; alt: string; caption: string }[] };
  why: { q: string; a: string }[];
  trace: {
    /** The interview, in order. `mark` is the client's words the brief uses. */
    chat: { who: 'ai' | 'client'; text: string; mark?: string }[];
    /** The brief, section by section. `mark` repeats the client's words. */
    brief: { heading: string; text: string; mark?: string; note?: string }[];
  };
  faq: { q: string; a: string[] }[];
}

/** The same four reasons on every situation page: this is the product, not the situation. */
const whyNotSlop = [
  {
    q: 'Where do the questions come from?',
    a: 'Built live for each project, across 70 specialisations.',
  },
  { q: 'What if the answer is vague?', a: 'It asks again. The truth is rarely in the first answer.' },
  {
    q: 'Can it make things up?',
    a: "No. Only what the client said goes into the brief; what they didn't answer stays open.",
  },
  { q: 'What does production get?', a: 'Parameters, an estimate and a plan, not pages of prose.' },
];

const interviewerBuiltIn = [
  {
    q: 'Goal-oriented approach',
    a: "Every interview starts with the goal behind the request. The approach comes from motivation theory: until a client sees which goal the work serves, they can't describe what they need, and the request stays vague. Once the goal is clear, the questions that follow are about how to reach it.",
  },
  {
    q: 'The 7Ps of the marketing mix',
    a: 'After the goal, the interview works through the 7Ps: product, price, place, promotion, people, process and physical evidence. Each section is built live for the project, so a landing page and an email sequence get different questions.',
  },
  {
    q: 'Only what the project needs',
    a: "The interviewer reads your project description first and skips what it already knows. The client isn't asked to repeat what you told Structed.",
  },
  {
    q: 'One follow-up, not an interrogation',
    a: 'When an answer is vague, the interviewer asks one more question, then moves on. "Not decided yet" is recorded as it is, so the client isn\'t pushed for an answer they don\'t have.',
  },
  {
    // TO CONFIRM with Denys before www.
    q: 'Examples when the client is stuck',
    a: "If the client doesn't know how to answer, the interviewer offers options to choose from: a personal note or a polished announcement, for example. Choosing is easier than describing.",
  },
  {
    // TO CONFIRM with Denys before www.
    q: "The client's tone",
    a: 'The interviewer follows the way the client speaks: formal with formal clients, relaxed with relaxed ones. The interview feels like a conversation, not a form.',
  },
];

/**
 * PLACEHOLDER example, from Marina's own test interview (2026-12-10). She will
 * record new interviews and replace it. The private-collection detail was
 * neutralised rather than naming a real person.
 */
const exampleTrace: Situation['trace'] = {
  chat: [
    {
      who: 'ai',
      text: 'When it comes to the "how", do you want these emails to sound more like a personal note from a private broker, or a polished, high-end announcement from the dealership?',
    },
    {
      who: 'client',
      text: 'These people like when we communicate with them like with the Royal Family.',
      mark: 'like with the Royal Family',
    },
    {
      who: 'ai',
      text: 'Understood: very formal and highly respectful. Is there a specific date you need these emails ready by?',
    },
    {
      who: 'client',
      text: 'We are going to send them in 2 weeks, and the start day for viewings will be 1 of June.',
      mark: '1 of June',
    },
  ],
  brief: [
    {
      heading: 'Campaign objective',
      text: 'Generate direct inquiries and secure scheduled appointments for private viewings of three specific Ferrari models.',
    },
    {
      heading: 'Tone',
      text: 'Very formal and highly respectful: the audience expects to be addressed like the Royal Family.',
      mark: 'like the Royal Family',
    },
    {
      heading: 'Timing',
      text: 'Emails go out in two weeks; private viewings start on 1 June.',
      mark: '1 June',
    },
    {
      heading: 'CTA',
      text: 'Book a private viewing. One primary CTA, as multiple CTAs split attention.',
      note: 'Specialist recommendation',
    },
  ],
};

export const situations: Situation[] = [
  {
    slug: 'generated-by-llm',
    badge: 'Generated by LLM',
    result: 'AI interviewer + structured brief',
    seoTitle: 'When clients send an AI-generated brief | Structed',
    seoDescription:
      'Get the client’s real requirements instead of a generated brief: Structed interviews your client and builds the brief, estimate and plan from their own answers.',
    h1: 'A brief where every line came from the client',
    h1Mark: 'came from the client',
    lede: "You need the client's real requirements, not generated text. Structed interviews them and builds the brief from their own answers, along with the estimate and the plan.",
    roles: ['Landing page copywriting', 'Email design', 'Brand identity design'],
    facts: ['Two-minute setup', 'Interview in 15–20 minutes', 'Brief right after'],
    recognise: [
      'The brief is long, polished, and could fit any company',
      "You can't tell which parts the client actually agrees with",
      'You go back with questions the brief should have answered',
      'The real requirements show up after the first draft',
    ],
    now: ['Generated text', 'Guessing what matters', 'Extra calls to fill the gaps'],
    withStructed: [
      "The client's own answers",
      "Follow-up questions until it's clear",
      'Brief, estimate and plan in one go',
    ],
    why: whyNotSlop,
    trace: exampleTrace,
    faq: [
      {
        q: 'How is this different from asking ChatGPT for a brief?',
        a: [
          "Structed doesn't write the brief from a prompt. It interviews your client, asks again when an answer is vague, and puts only what they said into the brief.",
        ],
      },
      {
        q: 'Will my client actually do the interview?',
        a: [
          'They open one link: no sign-up, voice or text, and they can pause and come back. It takes 15 to 20 minutes.',
        ],
      },
      {
        q: 'What if the client already sent a brief?',
        a: [
          'Paste it into the project description when you set up the interview. Structed uses it as context and asks about what it leaves out.',
        ],
      },
      {
        q: 'What does the client see?',
        a: [
          'A short page that explains the interview will help you understand exactly what they need, then the questions, one at a time.',
        ],
      },
    ],
  },
  {
    slug: 'no-time',
    badge: 'No time',
    result: 'Voice or text interview, any time',
    seoTitle: "When clients can't find time to brief you | Structed",
    seoDescription:
      'Get a full brief without finding a time to talk: Structed interviews your client whenever suits them, by voice or text, and builds the brief, estimate and plan.',
    h1: 'A full brief without finding a time to talk',
    h1Mark: 'finding a time to talk',
    lede: "You need the client's requirements, not another slot in their calendar. Structed interviews them whenever suits them, by voice or text, and builds the brief, the estimate and the plan from their answers.",
    roles: ['Paid campaign setup', 'Website copywriting', 'LinkedIn ghostwriting'],
    facts: ['Two-minute setup', 'Interview in 15–20 minutes', 'Brief right after'],
    recognise: [
      'The call has moved three times',
      'The client is eight hours ahead',
      'You start on guesses to keep the deadline',
      'Answers arrive in pieces across chat and email',
    ],
    now: ['Chasing a slot in their calendar', 'Notes from a rushed call', 'Waiting to start'],
    withStructed: [
      'The client answers when it suits them',
      'Every answer recorded and structured',
      'Brief, estimate and plan as soon as they finish',
    ],
    why: whyNotSlop,
    trace: exampleTrace,
    faq: [
      {
        q: 'How long does the interview take?',
        a: ['15 to 20 minutes, and the client can pause and come back.'],
      },
      { q: 'Can my client answer by voice?', a: ['Yes, by voice or in text, whichever is easier.'] },
      {
        q: 'Does it work across time zones?',
        a: ['Yes. The interview runs whenever the client opens the link.'],
      },
      { q: 'Do I need to be there?', a: ['No. You get the brief when they finish.'] },
    ],
  },
  {
    slug: 'unpaid-hours',
    badge: 'Unpaid hours',
    result: 'Two-minute interview setup',
    seoTitle: 'When discovery eats hours nobody pays for | Structed',
    seoDescription:
      'Discovery that takes two minutes of your time: set up an interview, and Structed talks to the client and builds the brief, estimate and plan at your rate.',
    h1: 'Discovery that takes two minutes of your time',
    h1Mark: 'two minutes',
    lede: 'You need your hours in paid work, not in calls and messages. Set up an interview in two minutes, and Structed talks to the client and builds the brief, the estimate and the plan.',
    roles: ['Website UX/UI design', 'Messaging framework', 'Funnel build & tracking'],
    facts: ['Two-minute setup', 'Interview in 15–20 minutes', 'Brief right after'],
    recognise: [
      'A "quick call" turns into an hour',
      'Messages keep coming after the fee is agreed',
      'Admin and follow-ups never make it into the invoice',
      "The month is full, the income isn't",
    ],
    now: ['Hours of unpaid calls', 'Back and forth in messages', 'Estimating from memory'],
    withStructed: [
      'Two minutes to set up the interview',
      'The client answers in one sitting',
      'An estimate from their answers, at your rate',
    ],
    why: whyNotSlop,
    trace: exampleTrace,
    faq: [
      {
        q: 'What do I do in those two minutes?',
        a: ['Describe the project and send the client the link. Structed does the rest.'],
      },
      {
        q: 'Does the estimate use my rate?',
        a: ["Yes. You set your rate, and the estimate is built from the client's answers."],
      },
      {
        q: 'Do I still need a call with the client?',
        a: ['Only if you want one. The brief tells you what is still open.'],
      },
    ],
  },
  {
    slug: 'researcher-by-force',
    badge: 'Researcher by force',
    result: 'Requirements gathered for 70 specialisations',
    seoTitle: 'Research expertise, encoded into the interviewer | Structed',
    seoDescription:
      'Run discovery nobody trained you for: Structed starts with the client goal and works through the 7Ps of the marketing mix, built live for each project.',
    h1: 'Research expertise, encoded into the interviewer',
    h1Mark: 'encoded into the interviewer',
    lede: "Structed starts with the client's goal, then works through the 7Ps of the marketing mix: product, price, place, promotion, people, process and physical evidence. Each interview is built live for the project.",
    roles: ['Technical SEO', 'Email automation & platform setup', 'Short-form video scripting'],
    facts: ['Two-minute setup', 'Interview in 15–20 minutes', 'Brief right after'],
    questionPairs: [
      {
        usual: 'What tone do you want?',
        researcher:
          'Should these emails sound like a personal note from a private broker, or a polished announcement from the dealership?',
      },
      {
        usual: 'Who is your target audience?',
        researcher:
          'Think of the last three customers who booked. What were they looking for when they found you?',
      },
      {
        usual: 'Who are your competitors?',
        researcher: 'When a customer goes with someone else, who is it, and what do they say about why?',
      },
      {
        usual: "What's the goal of the page?",
        researcher: 'When people leave the page without booking, what do you think stops them?',
      },
    ],
    recognise: [
      "You're not sure what to ask beyond the basics",
      "The client's answer sounds fine, so you move on",
      'Revisions bring up things nobody asked about',
      'You rebuild the question list on every project',
    ],
    now: ['Questions from memory', 'Taking the first answer', 'Gaps found in revisions'],
    withStructed: [
      'Questions built for this project',
      "Follow-ups until it's clear",
      'Gaps flagged before work starts',
    ],
    whyHeading: ["What's built in", 'How does the Structed interviewer work?'],
    why: interviewerBuiltIn,
    trace: exampleTrace,
    faq: [
      {
        q: 'Do I need discovery experience to use it?',
        a: ['No. Structed runs the interview; you read the brief.'],
      },
      {
        q: 'What if the project is outside my usual work?',
        a: [
          "The interview is built for the project's specialisation and situation, so the questions fit the work, not your habits.",
        ],
      },
      { q: 'Can I see what it asked?', a: ['Yes. The full transcript sits next to the brief.'] },
    ],
  },
  {
    slug: 'pricing',
    badge: 'Pricing',
    result: 'Estimate calculator + work planner',
    seoTitle: 'When you price projects by gut feel | Structed',
    seoDescription:
      'Stop paying for hours you never quoted: Structed collects the client requirements in one interview and turns them into an estimate at your rate and a work plan.',
    h1: "The hours you didn't quote come out of your pocket",
    h1Mark: 'out of your pocket',
    lede: 'Projects run over because the complexity hides in what nobody asked: a detail the client assumed, a gap you filled with a default. Structed interviews the client until the scope is clear, then builds an estimate by deliverable at your rate and a work plan.',
    roles: ['Website build & CMS setup', 'Landing page design', 'Campaign asset design'],
    facts: ['Two-minute setup', 'Interview in 15–20 minutes', 'Brief right after'],
    recognise: [
      'The project turned out bigger than it looked',
      'The client assumed something you never discussed',
      'You filled a gap with a default, and it was the wrong one',
      'Extras appear after the price is agreed',
    ],
    now: ['Complexity found mid-project', 'Gaps filled with defaults', 'A price for what you assumed'],
    withStructed: [
      'Complexity surfaced in the interview',
      'Gaps flagged before you quote',
      'A price for what the client said',
    ],
    /** Screenshots of the live Estimate & Plan tab from Marina's test project, 2026-12-10. */
    product: {
      title: "From the client's answers to a price",
      shots: [
        {
          src: '/images/situations/estimate.png',
          width: 1002,
          height: 900,
          alt: 'The Estimate & Plan tab: tasks grouped by phase with minimum and maximum hours, days and cost at an hourly rate of 40 USD.',
          caption: 'An estimate by deliverable, at your rate. Edit any line before you send it.',
        },
        {
          src: '/images/situations/plan.png',
          width: 950,
          height: 400,
          alt: 'The plan: the same tasks on a timeline of 11 working days, with the critical path outlined and the client task marked.',
          caption: 'A work plan with phases on a timeline, built from the same answers.',
        },
      ],
    },
    why: whyNotSlop,
    trace: exampleTrace,
    faq: [
      {
        q: 'Where does the estimate come from?',
        a: ["From the client's answers, broken down by deliverable and task, at the rate you set."],
      },
      {
        q: 'Can I change the hours and the rate?',
        a: ['Yes. The estimate is a draft you edit before you send it.'],
      },
      { q: 'What does the plan show?', a: ['Tasks grouped into phases, on a timeline.'] },
    ],
  },
  {
    slug: 'expert-not-freelancer',
    badge: 'Expert, not freelancer',
    result: 'Advanced AI in your process',
    seoTitle: 'Look like the expert you are from the first message | Structed',
    seoDescription:
      'Give clients a structured interview instead of a list of questions, and come back with the brief, the estimate and the plan. Advanced AI in your process.',
    h1: 'Look like the expert you are, from the first message',
    h1Mark: 'the expert you are',
    lede: "You're good at what you do. Structed makes the first impression match: your client gets a structured interview instead of a list of questions, and you come back with the brief, the estimate and the plan.",
    roles: ['Brand identity design', 'Presentation design', 'Messaging framework'],
    facts: ['Two-minute setup', 'Interview in 15–20 minutes', 'Brief right after'],
    recogniseTitle: 'What your client sees',
    recognise: [
      'One link, no sign-up',
      'Questions that show you understand their business',
      'Voice or text, at their own pace',
      'A brief you can send as a PDF',
    ],
    now: ['Questions in a long email', 'Notes from the call', 'A quote in a message'],
    withStructed: ['A guided interview', 'A structured brief', 'An estimate and plan you can show'],
    why: whyNotSlop,
    trace: exampleTrace,
    faq: [
      {
        q: 'What will my client think of an AI interview?',
        a: ['A short, clear interview: one question at a time, in their own words, at their own pace.'],
      },
      {
        q: 'Does the brief look professional?',
        a: ["It's structured by section, with every detail taken from the client's answers, and exports as a PDF."],
      },
    ],
  },
];
