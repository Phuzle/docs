// bun test scripts — runs prepare.mjs the way publish.yml does, against a made-up site. It holds one
// other app and no Ferrybox, so what is really published in content/docs can't change the results.
import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const ROOT = resolve(import.meta.dir, '../..');
const SCRIPT = join(ROOT, 'scripts/publish/prepare.mjs');
const SHA = 'a'.repeat(40);
let site, app;

function page(title, body = 'Text.') {
  return `---\ntitle: ${title}\ndescription: ${title}.\n---\n\n${body}\n`;
}

function writeFolder(dir, files) {
  rmSync(dir, { recursive: true, force: true });
  for (const [name, text] of Object.entries(files)) {
    if (text === null) continue;
    mkdirSync(join(dir, name, '..'), { recursive: true });
    writeFileSync(join(dir, name), text);
  }
}

function appFolder(files = {}) {
  writeFolder(app, {
    'meta.json': JSON.stringify({ title: 'Ferrybox', root: true, pages: ['index', 'install'] }),
    'app.json': JSON.stringify({ name: 'Ferrybox', tagline: 'Keys, hosts and backups.', status: 'in-development', license: 'AGPL-3.0' }),
    'index.md': page('Ferrybox', 'See [install](/ferrybox/install) and [Relay](/relay).'),
    'install.mdx': page('Install', '<Callout type="info">brew install phuzle/tap/ferrybox</Callout>'),
    ...files,
  });
}

function prepare(env = {}) {
  const r = spawnSync('node', [SCRIPT], {
    cwd: site,
    encoding: 'utf8',
    env: {
      PATH: process.env.PATH,
      SLUG: 'ferrybox',
      SOURCE_DIR: app,
      SOURCE_PATH: 'docs/site',
      SOURCE_REPO: 'Phuzle/ferrybox',
      SOURCE_REF: 'v0.4.0',
      SOURCE_SHA: SHA,
      VERSION: 'v0.4.0',
      OUT: join(site, '..', 'out'),
      ...env,
    },
  });
  return { ok: r.status === 0, out: r.stdout + r.stderr };
}

const read = (...p) => JSON.parse(readFileSync(join(site, 'content/docs/ferrybox', ...p), 'utf8'));

beforeEach(() => {
  const tmp = mkdtempSync(join(tmpdir(), 'docs-publish-'));
  site = join(tmp, 'site');
  app = join(tmp, 'app');
  writeFolder(join(site, 'content/docs/relay'), {
    'meta.json': JSON.stringify({ title: 'Relay', root: true }),
    'app.json': JSON.stringify({ name: 'Relay', tagline: 'Another app.', status: 'live' }),
    'index.md': page('Relay'),
  });
  writeFileSync(join(site, 'content/sources.json'), JSON.stringify({ ferrybox: { repo: 'Phuzle/ferrybox' } }));
  appFolder();
});
afterEach(() => rmSync(join(site, '..'), { recursive: true, force: true }));

describe('prepare', () => {
  test('copies the folder, stamps the version and records where it came from', () => {
    const r = prepare();
    expect(r.out).toContain('checks passed');
    expect(r.ok).toBe(true);
    expect(read('app.json').version).toBe('0.4.0');
    expect(read('.source.json')).toEqual({ repo: 'Phuzle/ferrybox', path: 'docs/site', branch: 'main', ref: 'v0.4.0', sha: SHA, version: '0.4.0' });
    expect(existsSync(join(site, '..', 'out', '.source.json'))).toBe(true);
    expect(existsSync(join(site, '..', 'out', 'install.mdx'))).toBe(true);
  });

  test('a run without a version keeps the published one', () => {
    expect(prepare().ok).toBe(true);
    expect(prepare({ VERSION: '', SOURCE_REF: 'docs-fix' }).ok).toBe(true);
    expect(read('app.json').version).toBe('0.4.0');
  });

  test('only the repo listed in content/sources.json may publish a slug', () => {
    const r = prepare({ SOURCE_REPO: 'Phuzle/relay' });
    expect(r.ok).toBe(false);
    expect(r.out).toContain('is published from Phuzle/ferrybox');
    expect(prepare({ SLUG: 'relay', SOURCE_REPO: 'Phuzle/relay' }).out).toContain('not in content/sources.json');
  });

  test('refuses prereleases and versions older than the published one', () => {
    expect(prepare({ VERSION: '0.5.0-rc.1' }).out).toContain('prerelease');
    expect(prepare({ VERSION: '0.5.0' }).ok).toBe(true);
    const r = prepare({ VERSION: '0.4.9' });
    expect(r.ok).toBe(false);
    expect(r.out).toContain('older than the published 0.5.0');
    expect(prepare({ VERSION: '0.4.9', CHECK_ONLY: 'true' }).ok).toBe(true);
  });

  test('a removed page needs a redirect', () => {
    expect(prepare().ok).toBe(true);
    appFolder({ 'install.mdx': null, 'index.md': page('Ferrybox'), 'meta.json': JSON.stringify({ title: 'Ferrybox', root: true }) });
    const r = prepare({ VERSION: '0.4.1' });
    expect(r.ok).toBe(false);
    expect(r.out).toContain('/ferrybox/install was removed');
    appFolder({
      'install.mdx': null,
      'index.md': page('Ferrybox'),
      'meta.json': JSON.stringify({ title: 'Ferrybox', root: true }),
      'redirects.json': JSON.stringify([{ from: '/ferrybox/install', to: '/ferrybox' }]),
    });
    expect(prepare({ VERSION: '0.4.1' }).ok).toBe(true);
  });

  test('refuses pages that run code, symlinks, and broken links', () => {
    appFolder({ 'install.mdx': page('Install', 'import fs from "fs"\n\n{fs.readFileSync("/etc/passwd")}') });
    let r = prepare();
    expect(r.ok).toBe(false);
    expect(r.out).toContain('import and export are not allowed');
    expect(r.out).toContain('expressions are not allowed');

    appFolder();
    symlinkSync('/etc/hosts', join(app, 'hosts.png'));
    expect(prepare().out).toContain('symlinks are not allowed');

    appFolder({ 'index.md': page('Ferrybox', '[gone](/relay/nope)') });
    expect(prepare().out).toContain('broken link /relay/nope');
  });

  test('refuses a .source.json in the app folder and redirects outside its own pages', () => {
    appFolder({ '.source.json': '{}' });
    expect(prepare().out).toContain('written by the publish workflow');
    appFolder({ 'redirects.json': JSON.stringify([{ from: '/relay/sdk', to: '/ferrybox' }]) });
    expect(prepare().out).toContain('"from" must start with /ferrybox/');
  });

  test('check-only checks without writing anything out', () => {
    const r = prepare({ CHECK_ONLY: 'true', OUT: '' });
    expect(r.ok).toBe(true);
    expect(existsSync(join(site, '..', 'out'))).toBe(false);
  });
});
