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
│  · 3 steps with demos · Proof (respondents' own words) · Client and data · FAQ
│
├─ INSIDE STRUCTED ▾        the complexity hidden from the user
│   ├─ How it thinks          new     task → triggers, goals, deliverables
│   │                                 → parameters → interview by parameters
│   ├─ How it interviews      new     talks like a person, voice or text, any
│   │                                 language, follows up, catches contradictions
│   └─ Expertise              exists  70 specialisations (now /specialisations)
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

- **The category name.** What the new thing is called. It goes into headings,
  search and AI answers, so it is settled before copy.
- **How the agents actually work.** Inside Structed makes claims about the
  product; its stages come from Denys's description, not from marketing.
- **The lists marked ?** Roles and work moments, checked against what the
  product does today.
- **Try the interview.** A demo interview in the app, or an interactive piece
  on the site. An island on the site needs an entry in `audit.jsExceptions`.
- **Proof.** Real quotes from respondents, with permission, replace the draft
  block on the homepage.

## Retiring the old site

What search engines indexed from the old site is wrong, so it is not preserved.
Old URLs answer `410 Gone` so they drop out of the index fast; only a URL with
real external links gets a redirect instead. The Framer site is unpublished on
cutover day, after the domain serves the new site, not before. Its pages are
already captured verbatim in `structed-content/research/site-migration`.
