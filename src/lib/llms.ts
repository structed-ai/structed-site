import { getCollection } from "astro:content";
import site from "../../site.config.ts";
import {
  hero,
  steps,
  tools,
  pricing,
  faq,
  type ToolStatus,
} from "../data/home";
import { mcp } from "../data/mcp";

/**
 * /llms.txt and /llms-full.txt, the plain-text summary a language model reads
 * instead of the page (https://llmstxt.org).
 *
 * Built from the same data the pages render, never written by hand: a second
 * copy of the prices or of a tool's status is one that drifts, and an
 * assistant quoting a stale price to a buyer is worse than one that says
 * nothing. WRITING.md applies here too, the status line included: only an
 * "available" tool exists today.
 */

const STATUS: Record<ToolStatus, string> = {
  available: "available",
  beta: "beta, works today and is still changing",
  soon: "coming soon, not available yet",
};

const url = (path: string) => new URL(path, site.url).toString();

type Landing = Awaited<ReturnType<typeof publicLandings>>[number];

async function publicLandings() {
  const pages = await getCollection(
    "landings",
    (p) => !p.data.draft && !p.data.seo.noindex,
  );
  return pages.sort(
    (a, b) =>
      a.data.group.localeCompare(b.data.group) || a.id.localeCompare(b.id),
  );
}

const landingUrl = (page: Landing) => url(`/${page.data.group}/${page.id}`);

function intro(): string[] {
  return [
    `# ${site.name}`,
    "",
    `> ${site.description}`,
    "",
    // Not the subhead's first half: "gathers their needs" leans on the hero
    // image for who "they" are, and a text reader has no image.
    `${hero.h1}. ${hero.subheadNote}`,
    "",
    `Sign up: ${site.app.signUp}`,
    "",
  ];
}

function howItWorks(): string[] {
  return [
    "## How it works",
    "",
    ...steps.map(
      (step, i) =>
        `${i + 1}. ${step.title}. ${step.body} (${step.points.map((p) => (typeof p === "string" ? p : `${p.text}: ${p.example}`)).join("; ")})`,
    ),
    "",
  ];
}

function toolList(): string[] {
  return [
    "## Tools",
    "",
    `${tools.lede} Each tool carries its status.`,
    "",
    ...tools.stages.flatMap((stage) => [
      `### ${stage.name}`,
      "",
      ...stage.items.map(
        (item) => `- ${item.title} (${STATUS[item.status]}): ${item.body}`,
      ),
      "",
    ]),
  ];
}

function plans(): string[] {
  return [
    "## Plans",
    "",
    pricing.lede,
    "",
    ...pricing.plans.map(
      (plan) =>
        `- ${plan.name}, ${plan.price} ${plan.cadence}: ${plan.quota}. ${plan.forWhom}. ` +
        `${plan.features.join(". ")}.`,
    ),
    "",
  ];
}

function mcpSection(): string[] {
  return [
    "## Connect over MCP",
    "",
    mcp.lede,
    "",
    ...mcp.facts.map((fact) => `- ${fact}`),
    "",
    "### Tools",
    "",
    ...mcp.tools.map(
      (tool) => `- \`${tool.name}\` (${STATUS[tool.status]}): ${tool.body}`,
    ),
    "",
  ];
}

async function pageLinks(): Promise<string[]> {
  const landings = await publicLandings();
  const legal = await getCollection("legal");
  const posts = await getCollection(
    "blog",
    (p) => !p.data.draft && !p.data.seo.noindex,
  );

  return [
    "## Pages",
    "",
    ...landings.map(
      (page) =>
        `- [${page.data.seo.title}](${landingUrl(page)}): ${page.data.seo.description}`,
    ),
    "",
    ...(posts.length
      ? [
          "## Blog",
          "",
          ...posts.map(
            (post) =>
              `- [${post.data.title}](${url(`/blog/${post.id}`)}): ${post.data.excerpt}`,
          ),
          "",
        ]
      : []),
    "## Optional",
    "",
    `- [Full text: every answer from the FAQ and every audience page](${url("/llms-full.txt")})`,
    `- [Contact](${url("/contact")}): ${site.contact.support} for support, ${site.contact.sales} for sales`,
    ...legal.map(
      (page) =>
        `- [${page.data.title}](${url(`/legal-pages/${page.id}`)}): ${page.data.seo.description}`,
    ),
    "",
  ];
}

function faqText(): string[] {
  return [
    "## Frequently asked questions",
    "",
    ...faq.flatMap((item) => [
      `### ${item.q}`,
      "",
      ...item.a.map((p) => `${p}\n`),
    ]),
  ];
}

async function landingText(): Promise<string[]> {
  const landings = await publicLandings();
  return landings.flatMap((page) => {
    const d = page.data;
    return [
      `## ${d.headline}`,
      "",
      `Source: ${landingUrl(page)}`,
      "",
      d.subhead,
      "",
      ...(d.whenItHelps
        ? [
            `### ${d.whenItHelps.title}`,
            "",
            ...d.whenItHelps.items.map((i) => `- ${i.title}: ${i.body}`),
            "",
          ]
        : []),
      ...(d.methodology
        ? [
            `### ${d.methodology.title}`,
            "",
            d.methodology.lede,
            "",
            ...d.methodology.items.flatMap((i) => [
              `Q: ${i.q}`,
              `A: ${i.a}`,
              "",
            ]),
          ]
        : []),
    ];
  });
}

export async function llmsTxt(): Promise<string> {
  return [
    ...intro(),
    ...howItWorks(),
    ...toolList(),
    ...plans(),
    ...mcpSection(),
    ...(await pageLinks()),
  ].join("\n");
}

export async function llmsFullTxt(): Promise<string> {
  return [
    ...intro(),
    ...howItWorks(),
    ...toolList(),
    ...plans(),
    ...mcpSection(),
    ...faqText(),
    ...(await landingText()),
  ].join("\n");
}

export const textResponse = (body: string) =>
  new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
