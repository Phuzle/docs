// Step 1 of publishing an app's docs from its own repo (.github/workflows/publish.yml, job
// "prepare"). Runs in a checkout of this repo, with no secrets: it copies the app's folder over
// content/docs/<slug>/, stamps the version, writes .source.json and checks everything. The push
// job then commits exactly that folder.
//
// Inputs come from the environment, never from the command line:
//   SLUG          the app's folder name, e.g. ferrybox
//   SOURCE_DIR    the folder in a checkout of the app's repo, e.g. ../app/docs/site
//   SOURCE_REPO   owner/name, e.g. Phuzle/ferrybox (must match content/sources.json)
//   SOURCE_PATH   that folder's path inside the app's repo, e.g. docs/site
//   SOURCE_REF    tag or branch being published, SOURCE_SHA its commit
//   VERSION       optional: 1.2.3 or v1.2.3, written to app.json. Empty keeps the current one.
//   EDIT_BRANCH   branch "Edit on GitHub" opens (default main)
//   CHECK_ONLY    "true": check only (pull requests); skips the version order check
//   OUT           where to copy the finished folder (publish only)
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync, appendFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import {
  CONTENT, RESERVED, SLUG_RE, checkAppFolder, checkLinks, compareSemver, pageUrls, parseSemver, readJson, readRedirects,
} from '../lib/rules.mjs';

const env = (k, fallback) => {
  const v = process.env[k]?.trim();
  if (v) return v;
  if (fallback !== undefined) return fallback;
  fail(`${k} is required`);
};
function fail(msg) {
  console.error(`::error::${msg}`);
  process.exit(1);
}

const slug = env('SLUG');
const sourceDir = resolve(env('SOURCE_DIR'));
const repo = env('SOURCE_REPO');
const sourcePath = env('SOURCE_PATH').replace(/^\.?\/+|\/+$/g, '');
const ref = env('SOURCE_REF');
const sha = env('SOURCE_SHA');
const editBranch = env('EDIT_BRANCH', 'main');
const checkOnly = env('CHECK_ONLY', 'false') === 'true';
let version = env('VERSION', '').replace(/^v/, '');

if (!SLUG_RE.test(slug) || RESERVED.has(slug)) fail(`"${slug}" is not an allowed slug`);
if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo)) fail(`SOURCE_REPO "${repo}" is not owner/name`);
if (!/^[0-9a-f]{40}$/.test(sha)) fail('SOURCE_SHA must be a full commit SHA');
if (!/^[A-Za-z0-9._/-]+$/.test(editBranch)) fail('EDIT_BRANCH is not a branch name');
if (sourcePath.split('/').includes('..')) fail('SOURCE_PATH must not contain ..');
if (!existsSync(sourceDir)) fail(`${sourcePath} does not exist in ${repo} at ${ref}`);

// Only the repo listed for this slug may publish it.
const sources = readJson('content/sources.json');
const allowed = sources[slug]?.repo;
if (!allowed) fail(`"${slug}" is not in content/sources.json: add { "${slug}": { "repo": "${repo}" } } in Phuzle/docs first`);
if (allowed.toLowerCase() !== repo.toLowerCase()) fail(`"${slug}" is published from ${allowed}, not ${repo}`);

// The app's folder is checked where it is, before anything is copied.
if (existsSync(join(sourceDir, '.source.json'))) fail(`${sourcePath}/.source.json is written by the publish workflow: remove it`);
const sourceErrors = checkAppFolder(sourceDir, slug);
if (sourceErrors.length) {
  for (const e of sourceErrors) console.error(`::error::${e.replace(sourceDir, sourcePath)}`);
  fail(`${sourcePath} does not follow the folder rules (README.md, "An app's docs folder")`);
}

const target = join(CONTENT, slug);
const before = existsSync(target) ? pageUrls(target, slug) : [];
const current = existsSync(join(target, '.source.json'))
  ? readJson(join(target, '.source.json')).version
  : existsSync(join(target, 'app.json')) ? readJson(join(target, 'app.json')).version : undefined;

if (version) {
  const v = parseSemver(version);
  if (!v) fail(`VERSION "${version}" is not a version like 1.2.3`);
  if (v.pre) fail(`${version} is a prerelease: prereleases are not published`);
  if (!checkOnly && current && compareSemver(version, current) < 0)
    fail(`${version} is older than the published ${current}`);
} else {
  version = current;
}

rmSync(target, { recursive: true, force: true });
cpSync(sourceDir, target, { recursive: true, verbatimSymlinks: true });

const app = readJson(join(target, 'app.json'));
if (version) app.version = version;
else delete app.version;
writeFileSync(join(target, 'app.json'), JSON.stringify(app, null, 2) + '\n');
writeFileSync(
  join(target, '.source.json'),
  JSON.stringify({ repo, path: sourcePath, branch: editBranch, ref, sha, ...(version && { version }) }, null, 2) + '\n',
);

const errors = [...checkAppFolder(target, slug), ...checkLinks()];
const redirected = new Set(readRedirects(target, slug).map((r) => r.from));
const after = new Set(pageUrls(target, slug));
for (const url of before) {
  if (!after.has(url) && !redirected.has(url))
    errors.push(`${url} was removed: add { "from": "${url}", "to": "/${slug}/…" } to ${sourcePath}/redirects.json`);
}
if (errors.length) {
  for (const e of errors) console.error(`::error::${e}`);
  fail(`${errors.length} problem(s) with ${slug}'s docs`);
}

const summary = `${slug} docs from ${repo}@${sha.slice(0, 7)} (${ref})${version ? `, v${version}` : ''}: ${after.size} pages, checks passed`;
console.log(summary);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${summary}\n`);

if (!checkOnly) {
  const out = resolve(env('OUT'));
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  cpSync(target, out, { recursive: true });
}
