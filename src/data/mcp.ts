import type { ToolStatus } from "./home";

/**
 * Structed as an MCP server, for /llms.txt.
 *
 * Nothing on the site says this exists yet, which is why it is a data module
 * and not a string inside `lib/llms.ts`: the moment a page wants to say it,
 * the page reads this and there is still one copy. Every fact here is checked
 * against the product — the package name and the key's env var come from the
 * same two constants the in-app setup panel renders
 * (`frontend/src/app/components/settings/mcp-client-setup.ts`), and the tool
 * names from the package's own registrations.
 *
 * A tool is available only when the version on npm registers it, because that
 * is what `npx` installs. 1.0.0 has seven: get_open_items and the estimate
 * tools are in the product's repository and not published yet, so they are
 * "soon" here until they are. An assistant that reads "available" will try it
 * in front of a customer.
 */

export interface McpTool {
  name: string;
  body: string;
  status: ToolStatus;
}

export const mcp = {
  lede: "Structed runs as an MCP server, so an assistant can run the interview and read the result without anyone opening the web app.",

  /** Each a plain fact an assistant needs before it offers to set this up. */
  facts: [
    "Install: `npx -y @structed/mcp-server`, with the workspace key in the `STRUCTED_API_KEY` environment variable.",
    "The workspace owner creates the key in Settings in the app. It is shown once, and is stored only as a hash. Structed cannot read it back for you.",
    "It is a local process speaking stdio, so it runs in Claude Desktop, Claude Code, Cursor, Windsurf and VS Code. A chat that can only take a remote URL, such as claude.ai or ChatGPT in a browser or on a phone, cannot run it.",
    "No catalogue ids are needed or listed. Describe the work in plain language and Structed resolves it against what that account is entitled to, which is also what stops a key being used to enumerate the catalogue.",
    "An interview started this way is an ordinary interview: it appears in the dashboard, and its brief is the same brief.",
  ],

  tools: [
    {
      name: "run_discovery_interview",
      status: "available",
      body: "Start an interview from a plain-language description of the work.",
    },
    {
      name: "continue_interview",
      status: "available",
      body: "Answer the agent's last question and get the next one.",
    },
    {
      name: "list_interviews",
      status: "available",
      body: "The account's interviews, filterable by study and by whether they finished.",
    },
    {
      name: "get_brief",
      status: "available",
      body: "The finished brief for an interview.",
    },
    {
      name: "get_transcript",
      status: "available",
      body: "Every question and answer in full, which the brief summarises.",
    },
    {
      name: "get_open_items",
      status: "soon",
      body: "What the client did not answer, ready for the next conversation.",
    },
    {
      name: "list_studies",
      status: "beta",
      body: "Research studies: what each one is trying to learn and how many reports are ready.",
    },
    {
      name: "list_capabilities",
      status: "available",
      body: "The kinds of work this account can interview about.",
    },
    {
      name: "get_estimate",
      status: "soon",
      body: "The estimate drafted from an approved brief.",
    },
    {
      name: "draft_estimate",
      status: "soon",
      body: "Draft an estimate from a brief, priced at the account's own rates.",
    },
    {
      name: "update_estimate",
      status: "soon",
      body: "Change a line of a drafted estimate.",
    },
  ] satisfies McpTool[],
} as const;
