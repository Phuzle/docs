// Runs the site with another repo's docs folder in place of content/docs/<slug>/, kept in step as
// you edit, so you can write docs in the app's repo and see them here without committing:
//
//   bun run dev:with ferrybox=../ferrybox/docs/site [relay=../relay/docs-site ...]
//
// The folder that was here is set aside in .dev-with/ and put back when you stop (Ctrl-C). If the
// process was killed, the next run puts it back first. The folder rules are checked on each change
// and problems are printed, but the site keeps running.
import { spawn, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, renameSync, rmSync, watch } from 'node:fs';
import { join, resolve } from 'node:path';
import { CONTENT, SLUG_RE, checkAppFolder } from './lib/rules.mjs';

const ASIDE = '.dev-with';

function restore() {
  if (!existsSync(ASIDE)) return;
  for (const name of readdirSync(ASIDE)) {
    const [slug, kind] = name.split('.');
    rmSync(join(CONTENT, slug), { recursive: true, force: true });
    if (kind === 'kept') renameSync(join(ASIDE, name), join(CONTENT, slug));
    else rmSync(join(ASIDE, name), { recursive: true, force: true });
  }
  rmSync(ASIDE, { recursive: true, force: true });
}

const pairs = process.argv.slice(2).map((arg) => {
  const [slug, dir] = arg.split('=');
  if (!SLUG_RE.test(slug ?? '') || !dir) {
    console.error('usage: bun run dev:with <slug>=<path to docs folder> ...');
    process.exit(1);
  }
  const src = resolve(dir);
  if (!existsSync(join(src, 'meta.json'))) {
    console.error(`${src} has no meta.json: is it an app's docs folder?`);
    process.exit(1);
  }
  return { slug, src };
});
if (!pairs.length) {
  console.error('usage: bun run dev:with <slug>=<path to docs folder> ...');
  process.exit(1);
}

restore();
mkdirSync(ASIDE, { recursive: true });

function sync({ slug, src }) {
  rmSync(join(CONTENT, slug), { recursive: true, force: true });
  cpSync(src, join(CONTENT, slug), { recursive: true });
  const problems = checkAppFolder(src, slug);
  for (const p of problems) console.warn(`[dev:with] ${p}`);
  console.log(`[dev:with] ${slug} ← ${src}${problems.length ? ` (${problems.length} problems)` : ''}`);
  // app.json or icon.png may have changed: refresh the home page's list.
  spawnSync('node', ['scripts/collect-apps.mjs'], { stdio: 'ignore' });
}

for (const pair of pairs) {
  const here = join(CONTENT, pair.slug);
  // A marker file records whether there was a folder to put back.
  if (existsSync(here)) renameSync(here, join(ASIDE, `${pair.slug}.kept`));
  else mkdirSync(join(ASIDE, `${pair.slug}.new`));
  sync(pair);
  let timer;
  watch(pair.src, { recursive: true }, () => {
    clearTimeout(timer);
    timer = setTimeout(() => sync(pair), 150);
  });
}

const run = (cmd, args) => spawn(cmd, args, { stdio: 'inherit' });
{
  const dev = run('next', ['dev']);
  const stop = () => {
    dev.kill('SIGINT');
  };
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
  dev.on('exit', (code) => {
    restore();
    spawnSync('node', ['scripts/collect-apps.mjs'], { stdio: 'inherit' });
    process.exit(code ?? 0);
  });
}
