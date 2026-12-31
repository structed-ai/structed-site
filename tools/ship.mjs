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

const cf = async (path, init) => {
  const res = await fetch(`https://api.cloudflare.com/client/v4${path}`, {
    ...init,
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json', ...init?.headers },
  });
  return { res, body: await res.json().catch(() => ({})) };
};

/**
 * The contact form shipped once without the variables its Function reads, and
 * accepted messages that went nowhere. Pages binds variables when a deployment
 * is created, so this has to be asked before the upload, not after.
 *
 * Only publishing stops. A preview or staging without them is a form that
 * answers "not configured" to a colleague, which is worth a line in the log and
 * not worth blocking everybody else's change.
 */
const contactVars = ['BREVO_API_KEY', 'CONTACT_TO', 'CONTACT_FROM'];
{
  const { res, body } = await cf(`/accounts/${account}/pages/projects/${project}`);
  const configs = body.result?.deployment_configs;
  const set = configs?.[production || staging ? 'production' : 'preview']?.env_vars ?? {};
  const missing = contactVars.filter((v) => !set[v]);
  if (!res.ok) {
    console.error(`\n! could not read the variables of "${project}" (${res.status})`);
    if (production) process.exit(1);
  } else if (missing.length) {
    console.error(`\n! contact form: ${missing.join(', ')} not set on Pages project "${project}". See docs/SETUP.md, section 11.`);
    if (production) process.exit(1);
  }
}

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

/**
 * Attaching the domain to the project is only half of it. Cloudflare's own
 * dashboard offers to create the DNS record at the same time; the API does
 * not, so the domain sits at `status: pending` forever and the host does not
 * resolve. staging.structed.ai spent its first deploy exactly there.
 *
 * A record that already points somewhere else is NOT overwritten. On
 * production that record is the live site — today it still points at Framer —
 * and repointing it is a cutover somebody decides, not something a deploy
 * does on its way past.
 */
async function ensureDns(host) {
  const apex = host.split('.').slice(-2).join('.');
  const target = `${project}.pages.dev`;
  const { body: zones } = await cf(`/zones?name=${apex}`);
  const zone = zones.result?.[0];
  if (!zone) return console.log(`    ! no zone for ${apex}: create the DNS record by hand`);

  const { body: found } = await cf(`/zones/${zone.id}/dns_records?name=${host}`);
  const existing = found.result?.[0];
  if (existing) {
    const points = existing.content === target;
    return console.log(
      points
        ? `    = DNS ${host} -> ${target}`
        : `    ! DNS ${host} -> ${existing.content}, NOT ${target}. Left alone: repointing a live record is a cutover, do it deliberately.`,
    );
  }

  const { res, body } = await cf(`/zones/${zone.id}/dns_records`, {
    method: 'POST',
    body: JSON.stringify({
      type: 'CNAME', name: host, content: target, proxied: true, ttl: 1,
      comment: `Pages: ${project}`,
    }),
  });
  console.log(res.ok
    ? `    + DNS ${host} -> ${target}`
    : `    ! DNS ${host}: ${JSON.stringify(body.errors ?? body)}`);
}

async function ensureDomain(host) {
  const { res, body } = await cf(
    `/accounts/${account}/pages/projects/${project}/domains`,
    { method: 'POST', body: JSON.stringify({ name: host }) },
  );
  if (res.ok) console.log(`  + ${host}`);
  else console.log(/already|exists|duplicate/i.test(JSON.stringify(body))
    ? `  = ${host} (already attached)`
    : `  ! ${host}: ${JSON.stringify(body.errors ?? body)}`);
  await ensureDns(host);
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
