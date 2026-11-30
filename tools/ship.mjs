#!/usr/bin/env node
/**
 * node tools/ship.mjs                 -> preview deploy on the current branch
 * node tools/ship.mjs --branch pr-42  -> preview deploy on a named branch
 * node tools/ship.mjs --staging       -> staging.structed.ai
 * node tools/ship.mjs --production    -> www.structed.ai
 *
 * build -> audit gate -> wrangler pages deploy -> custom domains -> live smoke.
 *
 * Direct upload, not the Pages git integration. Direct upload does not consume
 * the Free plan's 500 builds/month; a git-connected project does. Someone will
 * eventually want to "simplify" this into the git integration. That trade is
 * convenience for a hard monthly ceiling, and we deploy on every PR.
 */
import { execSync, spawnSync } from 'node:child_process';
import path from 'node:path';

const args = process.argv.slice(2);
const production = args.includes('--production');
/**
 * Staging is a SEPARATE Pages project. A Pages custom domain serves the
 * project's production deployment, so `staging.structed.ai` attached to the
 * live project would answer with production — the opposite of the point. Its
 * own project, whose production branch is `staging`, is what makes the host
 * show the staging build.
 */
const staging = args.includes('--staging');
const branchArg = args[args.indexOf('--branch') + 1];
const branch = production
  ? 'main'
  : staging
    ? 'staging'
    : (args.includes('--branch') && branchArg) ||
      execSync('git rev-parse --abbrev-ref HEAD').toString().trim();

const cfg = (await import(path.resolve('site.config.ts'))).default;

const run = (cmd, a, opts = {}) => {
  const r = spawnSync(cmd, a, { stdio: 'inherit', ...opts });
  if (r.status !== 0) process.exit(r.status ?? 1);
};

console.log('\n· build');
run('pnpm', ['build']);

console.log('\n· audit gate');
run('node', ['tools/audit/cli.mjs', 'artifact', 'dist']);

const token = process.env.CLOUDFLARE_API_TOKEN;
const account = process.env.CLOUDFLARE_ACCOUNT_ID;
if (!token || !account) {
  console.error('\nCLOUDFLARE_API_TOKEN / CLOUDFLARE_ACCOUNT_ID not set: built and audited, not deployed.');
  console.error('Token scope: Cloudflare Pages: Edit, plus DNS: Edit restricted to the structed.ai zone.');
  console.error('Never the Global API Key, which is account-root and cannot be scoped.');
  // Locally this is a friendly stop: someone ran `pnpm ship` to see whether it
  // builds. In CI it is a lie. A green Deploy that quietly deployed nothing is
  // the failure you find a week later by wondering why the site is stale, so
  // there it has to be red.
  process.exit(process.env.CI ? 1 : 0);
}

const project = staging ? cfg.deploy.stagingProject : cfg.deploy.project;

// A public copy of the marketing site is a duplicate of the real one as far as
// a crawler is concerned, and it will happily rank it. Staging says no to
// every robot, in the two places a robot reads, and only on this upload: the
// files are written into dist after the gate has already passed on them.
if (staging) {
  const fs = await import('node:fs');
  fs.appendFileSync('dist/_headers', '\n/*\n  X-Robots-Tag: noindex, nofollow\n');
  fs.writeFileSync('dist/robots.txt', 'User-agent: *\nDisallow: /\n');
  console.log('\n· staging: noindex headers and a disallow-all robots.txt');
}

// Cloudflare treats a deploy on the project's production branch as production
// and anything else as a preview, reachable at <branch>.<project>.pages.dev.
console.log(`\n· deploying to Pages project "${project}", branch "${branch}"`);
run('npx', ['--yes', 'wrangler@4', 'pages', 'deploy', 'dist',
  '--project-name', project, '--branch', branch, '--commit-dirty', 'true']);

async function ensureDomain(host) {
  const res = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${account}/pages/projects/${project}/domains`,
    { method: 'POST', headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: JSON.stringify({ name: host }) },
  );
  const body = await res.json().catch(() => ({}));
  if (res.ok) return console.log(`  + ${host}`);
  console.log(/already|exists|duplicate/i.test(JSON.stringify(body))
    ? `  = ${host} (already attached)`
    : `  ! ${host}: ${JSON.stringify(body.errors ?? body)}`);
}

let primary;
if (production) {
  console.log('\n· custom domains');
  for (const h of cfg.deploy.domains) await ensureDomain(h);
  primary = cfg.deploy.domains[0];
} else if (staging) {
  console.log('\n· custom domain');
  await ensureDomain(cfg.deploy.staging);
  primary = cfg.deploy.staging;
} else {
  // A preview is addressable by branch, so a reviewer can be given one stable
  // link that keeps working as the branch is pushed to again.
  primary = `${branch.replace(/[^a-z0-9-]/gi, '-').toLowerCase()}.${project}.pages.dev`;
}

console.log(`\n· live smoke against https://${primary}`);
const smoke = spawnSync('node', ['tools/audit/cli.mjs', 'live', `https://${primary}`], { stdio: 'inherit' });
if (smoke.status !== 0) console.error('  (live scan reported problems, read them above)');

console.log(`\ndone: https://${primary}`);
if (process.env.GITHUB_OUTPUT) {
  (await import('node:fs')).appendFileSync(process.env.GITHUB_OUTPUT, `url=https://${primary}\n`);
}
