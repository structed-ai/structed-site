# Site architecture

Agreed in December 2026. This replaces everything the site inherited: the old
`/use-cases/*`, `/for/*` and `/lp/*` pages and the navigation that points at
them. New pages follow this map; old ones are removed, not migrated.

## The idea the site is built on

Structed opens a new category: a product that gathers client requirements on
its own, with a specialist's expertise built in. Agents break the client's task
down into triggers, goals and deliverables, work out what has to be collected,
turn that into parameters, and interview the client against those parameters,
not against a list of questions.

The story every page serves:

> **Simple outside, like sending a Calendly link. Complex inside, like a senior
> analyst's work. A full set of documents comes back after a 20 to 30 minute
> conversation with the client.**

Two things nobody else has, and the site shows both:

- **The aha moment within three questions.** Respondents say "how did it
  understand what I need?"
- **The client is happy too.** Someone finally talked to them with purpose,
  and it talks like a person, not a chatbot.

The site sells a new category, so its job is to explain that such a thing
exists and let people feel it, not to compare against near alternatives.

## The category

**AI requirements gathering**: requirements gathered through an interview and
packaged into documents. Each part alone means nothing to people. An interview
on its own gets "so what?", and requirements on their own get "what do I do
with them?". Only the whole, with the documents at the end, is understood.
So the category term is used for search, `/llms.txt` and AI answers, and the
promise on a page is always made through the documents.

The definition, used word for word wherever the product is defined:

> **Structed is AI requirements gathering for client work. It interviews your
> client the way a senior specialist in your field would, and packages the
> answers into the documents you work from: the scope, the estimate and the
> plan.**

Calendly is the way to explain how simple it is to send ("send it like a
Calendly link"). It is an analogy, not the name.

### Words the experiments ruled out

From the positioning experiments, May to November 2026:

| Word or framing | What happened | Rule |
|---|---|---|
| AI interviewer | Nobody understood it | Do not sell the method |
| Copilot | No response | A generic assistant says nothing |
| "Instead of you" | "AI will take my job", "I like talking to clients" | Structed works for you; you stay the expert |
| Engine, layer, context | "A GPT wrapper", "we don't understand what this is" | Nothing academic or technical |
| Discovery agent, alone | Needed a simpler analogy | A category term never carries a page alone |
| Brief | Reads as AI slop | Name the documents: scope, estimate, plan |
| "Lovable for research" | The first time investors understood the value | A familiar analogy works |

### Domains

The asset is not marketing. It is knowing how to turn human expertise into
the structure an interview runs on. Marketing is the first domain because the
team are marketers; others follow on the same method. The site is built so a
new domain is a new folder, not a rebuild.

**The word "marketing" does not appear on the site.** Many of the people the
70 specialisations serve do not call their work marketing: they call it
research, design, content, growth, acquisition. A label they do not recognise
turns them away. Name the work itself (email, LinkedIn content, landing
pages), never the umbrella. The domain level exists in the structure, not in
the copy.

- URLs leave room for a domain level without naming it marketing. The exact
  shape is decided when Expertise is built; `/specialisations/<slug>` is not
  final.
- **How it thinks** explains the method, which is the same in every domain.
  The domain is an example, not the point.
- **What you get** lists the documents every domain shares. A document
  specific to one domain is added inside it.
- The homepage states the category without a domain. The current focus shows
  through the examples and the specialisations named, not through the word
  marketing.

## Navigation

```
Inside Structed ▾   What you get ▾   Your client   When to use ▾   Pricing   Discovery Lab   [ Try the interview ]
```

The menu tells the story in order: what happens inside, what comes back, how
it feels to the client, when to use it. Six items and one button is the limit;
anything new goes into a dropdown or the footer.

## Pages

Status: **exists** is on staging now, **new** is to build, **?** is a
hypothesis to check against the product before it is built.

```
HOME  /                                   exists, being reworked to this story
│  Hero · Situations · Why the old ways are a compromise · Process diagram
│  · 3 steps with demos · Your client's side · Client and data · FAQ
│
├─ INSIDE STRUCTED ▾        the complexity hidden from the user
│   ├─ How it thinks          new     task → triggers, goals, deliverables
│   │                                 → parameters → interview by parameters
│   ├─ How it interviews      new     talks like a person, voice or text, any
│   │                                 language, follows up, catches contradictions
│   └─ Expertise              exists  70 specialisations, now /specialisations
│       └─ next domains               added here, nothing else changes
│
├─ WHAT YOU GET ▾           the document set
│   ├─ Scope & requirements   new
│   ├─ Estimate               new     material exists on /situations/pricing
│   ├─ Plan                   new
│   ├─ Transcript & sources   new     every line traced to the client's words
│   └─ Proposal               later, when it is in the product
│
├─ YOUR CLIENT              the other side of the product
│   └─ Your client            new     what the client sees, why they like it, data
│
├─ WHEN TO USE ▾            entry points
│   ├─ Situations (pains and objections)
│   │   ├─ Clients send AI slop                      exists
│   │   ├─ Clients can't find time to brief you      exists
│   │   ├─ You earn less than you planned            exists
│   │   ├─ You run discovery nobody trained you for  exists
│   │   ├─ You price projects by gut feel            exists
│   │   └─ You want to be treated as an expert       exists
│   ├─ Roles (who)
│   │   ├─ Freelancers            new
│   │   ├─ Small agencies         new
│   │   └─ Consultants            new ?
│   ├─ Work moments (when in the work)
│   │   ├─ Onboarding a new client        new
│   │   ├─ New project, same client       new ?
│   │   ├─ Before the first call          new ?
│   │   ├─ Pricing & proposal             new ?
│   │   └─ Change mid-project             new ?
│   └─ Compare                exists  call vs form vs ChatGPT vs Structed
│
├─ PRICING                  exists
│
├─ DISCOVERY LAB            knowledge and authority
│   ├─ Research               new     why getting the right information is hard
│   ├─ Data                   new     anonymised findings from real interviews
│   ├─ Methods                new     how to ask, how to spot a vague answer
│   └─ Free tools             later
│
└─ TRY THE INTERVIEW        new     be the client for three questions
```

### Words that are not interchangeable

- **Situations** are problems and objections, in the visitor's language.
- **Work moments** (use cases) are the points in the work where someone picks
  Structed up, such as onboarding a new client.
- **Product archetypes** are internal and never appear on the site.

## Footer

```
Product            When to use              Company      Legal
· Inside Structed  · Situations             · About      · Privacy
· What you get     · Roles                  · Press      · Terms
· Your client      · Work moments           · Contact    · Cookies
· Pricing          · Compare                · Security
· Try              · All 70 specialisations
```

## Search-only layer

Not in the menu. Built later, once the page templates have proven themselves.

- **Specialisation × document:** "branding scope of work", "website project
  estimate" and so on.
- **Discovery Lab articles:** answers to questions people ask Google and AI
  assistants.

A page here exists only if someone searches for it. A thin page that catches
nothing dilutes the site.

## How a visitor moves

```
  Search / AI assistants / ads / a colleague's link
        │            │             │              │
   Situations    What you get    Lab article    Home
   Roles         ("estimate"     ("how to…")    (brand)
   Work moments   search)
        └────────────┴──────┬──────┴──────────────┘
                            ▼
              Inside Structed  ⇄  Your client
              (believe there is a system inside)
                            ▼
                  Try the interview  (the aha moment)
                            ▼
                  Pricing → sign up
```

## How the homepage relates to the inner pages

The homepage carries the short version; each inner page expands it. A block can
appear in both places, but the inner page goes deeper, with demos and detail,
rather than repeating the text.

The process diagram and the three steps do different jobs: the diagram shows
how the whole process changes, the steps show each stage in detail, each with
its own product demo.

## Order of work

1. The homepage, reworked to this story.
2. The core: Inside Structed, What you get, Your client, Try the interview.
3. The entry points, one at a time: roles, then work moments.
4. Discovery Lab.
5. The search-only layer.

## Decisions still open

- **How the agents actually work.** Inside Structed makes claims about the
  product; its stages come from Denys's description, not from marketing.
- **The lists marked ?** Roles and work moments, checked against what the
  product does today.
- **Try the interview.** A demo interview in the app, or an interactive piece
  on the site. An island on the site needs an entry in `audit.jsExceptions`.
- **Proof.** Removed from the homepage on 2026-12-16, with the 91% figure and
  the logo ticker, until there is something real to say. Supporters' logos
  return later as a short row near the top of the homepage, not as a ticker.

## Retiring the old site

What search engines indexed from the old site is wrong, so it is not preserved.
Old URLs answer `410 Gone` so they drop out of the index fast; only a URL with
real external links gets a redirect instead. The Framer site is unpublished on
cutover day, after the domain serves the new site, not before. Its pages are
already captured verbatim in `structed-content/research/site-migration`.
