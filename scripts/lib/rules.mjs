// The rules every app's docs folder (content/docs/<slug>/) must follow, whether it is written in
// this repo or published from the app's own repo. Used by scripts/check.mjs, scripts/publish/
// prepare.mjs and next.config.mjs. README.md ("An app's docs folder") describes them for people.
import { existsSync, lstatSync, readdirSync, readFileSync } from 'node:fs';
import { extname, join, relative, sep } from 'node:path';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkMdx from 'remark-mdx';
import remarkGfm from 'remark-gfm';
import { visit } from 'unist-util-visit';

export const CONTENT = 'content/docs';

export const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,39}$/;
/** First URL segments the site itself uses (src/app/*): an app can't take them. */
export const RESERVED = new Set(['api', 'og', 'llms.txt', 'llms-full.txt', 'llms.mdx', 'docs', '_next', 'static', 'public']);

/** Components every page may use without importing them: see src/components/mdx.tsx. */
export const COMPONENTS = new Set([
  'Accordion', 'Accordions', 'Callout', 'Card', 'Cards', 'File', 'Files', 'Folder', 'Screens',
  'Step', 'Steps', 'Tab', 'Tabs', 'TypeTable',
]);
/** Plain HTML elements allowed in .mdx. */
export const HTML = new Set(['br', 'kbd', 'sub', 'sup', 'details', 'summary', 'abbr', 'mark', 'small', 'img']);

const IMAGES = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.avif', '.svg']);
const PAGES = new Set(['.md', '.mdx']);
/** The only JSON files a folder may hold. .source.json is written by the publish workflow. */
const JSON_FILES = new Set(['meta.json', 'app.json', 'redirects.json', '.source.json']);
const MAX_IMAGE = 3 * 1024 * 1024;
const MAX_TEXT = 512 * 1024;
const MAX_TOTAL = 40 * 1024 * 1024;
const NAME_RE = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;
const SEMVER_RE = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(-[0-9A-Za-z.-]+)?$/;
const APP_KEYS = new Set(['name', 'tagline', 'status', 'version', 'github', 'license']);
const STATUSES = new Set(['live', 'in-development', 'planned']);

export const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));

/** Every app folder under content/docs, by slug. */
export function appSlugs(content = CONTENT) {
  return readdirSync(content, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(content, d.name, 'meta.json')))
    .map((d) => d.name)
    .sort();
}

/** All files under dir, relative to it, with '/' separators. Symlinks are listed, not followed. */
export function walk(dir) {
  const out = [];
  const go = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) go(p);
      else out.push(relative(dir, p).split(sep).join('/'));
    }
  };
  go(dir);
  return out.sort();
}

/** URL of the page a file renders, e.g. relay + sdk/index.mdx -> /relay/sdk. */
export function pageUrl(slug, file) {
  const path = file.replace(/\.mdx?$/, '').replace(/(^|\/)index$/, '');
  return '/' + [slug, path].filter(Boolean).join('/');
}

export function pageUrls(dir, slug) {
  return walk(dir).filter((f) => PAGES.has(extname(f))).map((f) => pageUrl(slug, f));
}

export const parseSemver = (v) => {
  const m = SEMVER_RE.exec(v);
  return m && { major: +m[1], minor: +m[2], patch: +m[3], pre: m[4]?.slice(1) };
};
export const isSemver = (v) => typeof v === 'string' && SEMVER_RE.test(v);
/** <0 when a is older than b. Prerelease parts compare as strings, which is enough here. */
export function compareSemver(a, b) {
  const x = parseSemver(a), y = parseSemver(b);
  for (const k of ['major', 'minor', 'patch']) if (x[k] !== y[k]) return x[k] - y[k];
  if (x.pre === y.pre) return 0;
  if (!x.pre) return 1;
  if (!y.pre) return -1;
  return x.pre < y.pre ? -1 : 1;
}

/** Redirects of one app, checked: [{ from, to }] with from under /<slug>. */
export function readRedirects(dir, slug) {
  const file = join(dir, 'redirects.json');
  if (!existsSync(file)) return [];
  const list = readJson(file);
  const errors = redirectErrors(list, slug);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  return list;
}

function redirectErrors(list, slug) {
  if (!Array.isArray(list)) return ['must be a list of { "from", "to" }'];
  const errors = [];
  for (const [i, r] of list.entries()) {
    const at = `redirect ${i + 1}`;
    if (!r || typeof r !== 'object' || Object.keys(r).some((k) => k !== 'from' && k !== 'to')) {
      errors.push(`${at}: only "from" and "to" are allowed`);
      continue;
    }
    if (typeof r.from !== 'string' || !(r.from === `/${slug}` || r.from.startsWith(`/${slug}/`)))
      errors.push(`${at}: "from" must start with /${slug}/`);
    if (typeof r.to !== 'string' || !r.to.startsWith('/') || r.to.startsWith('//') || r.to.includes('\\'))
      errors.push(`${at}: "to" must be a path on this site, starting with a single /`);
    if ([r.from, r.to].some((s) => typeof s === 'string' && /[\s"'<>]/.test(s))) errors.push(`${at}: no spaces or quotes`);
  }
  return errors;
}

/**
 * Checks one app folder. Returns a list of "file: problem" strings; empty means it passes.
 * Links between pages are checked separately (checkLinks), over the whole site.
 */
export function checkAppFolder(dir, slug) {
  const errors = [];
  const err = (file, msg) => errors.push(`${join(dir, file)}: ${msg}`);

  if (!SLUG_RE.test(slug)) err('', `"${slug}" is not a valid slug (lowercase letters, digits and -)`);
  if (RESERVED.has(slug)) err('', `"${slug}" is used by the site itself`);

  let total = 0;
  for (const file of walk(dir)) {
    const full = join(dir, file);
    const st = lstatSync(full);
    const name = file.split('/').pop();
    const ext = extname(name).toLowerCase();
    if (st.isSymbolicLink()) { err(file, 'symlinks are not allowed'); continue; }
    if (!st.isFile()) { err(file, 'only plain files are allowed'); continue; }
    if (file.split('/').some((part) => !NAME_RE.test(part) && part !== '.source.json'))
      err(file, 'file and folder names may use letters, digits, ".", "_" and "-", and must not start with "."');
    total += st.size;

    if (ext === '.json') {
      if (!JSON_FILES.has(file) && name !== 'meta.json') { err(file, `the only JSON files allowed are meta.json (any folder) and ${[...JSON_FILES].filter((f) => f !== 'meta.json').join(', ')} (top of the folder)`); continue; }
      let data;
      try { data = readJson(full); } catch (e) { err(file, `not valid JSON: ${e.message}`); continue; }
      if (name === 'meta.json') errors.push(...metaErrors(data, file === 'meta.json').map((m) => `${full}: ${m}`));
      if (file === 'app.json') errors.push(...appErrors(data).map((m) => `${full}: ${m}`));
      if (file === 'redirects.json') errors.push(...redirectErrors(data, slug).map((m) => `${full}: ${m}`));
    } else if (PAGES.has(ext)) {
      if (st.size > MAX_TEXT) err(file, `larger than ${MAX_TEXT / 1024} KB`);
      else errors.push(...pageErrors(readFileSync(full, 'utf8'), ext).map((m) => `${full}:${m}`));
    } else if (IMAGES.has(ext)) {
      if (st.size > MAX_IMAGE) err(file, `larger than ${MAX_IMAGE / 1024 / 1024} MB`);
      if (ext === '.svg') errors.push(...svgErrors(readFileSync(full, 'utf8')).map((m) => `${full}: ${m}`));
    } else {
      err(file, `file type not allowed (pages: .md .mdx; images: ${[...IMAGES].join(' ')})`);
    }
  }
  if (total > MAX_TOTAL) err('', `folder is larger than ${MAX_TOTAL / 1024 / 1024} MB`);
  if (!existsSync(join(dir, 'meta.json'))) err('meta.json', 'missing');
  if (!existsSync(join(dir, 'app.json'))) err('app.json', 'missing');
  if (!existsSync(join(dir, 'index.mdx')) && !existsSync(join(dir, 'index.md'))) err('index.md', 'missing: every app needs a front page');
  return errors;
}

function metaErrors(m, top) {
  const errors = [];
  if (top && m.root !== true) errors.push('"root" must be true in the folder\'s top meta.json');
  if (!top && m.root) errors.push('"root" is only for the folder\'s top meta.json');
  if (top && (typeof m.title !== 'string' || !m.title)) errors.push('"title" is required');
  if (m.pages !== undefined && !(Array.isArray(m.pages) && m.pages.every((p) => typeof p === 'string')))
    errors.push('"pages" must be a list of names');
  return errors;
}

function appErrors(a) {
  const errors = [];
  if (!a || typeof a !== 'object' || Array.isArray(a)) return ['must be an object'];
  for (const k of Object.keys(a)) if (!APP_KEYS.has(k)) errors.push(`unknown field "${k}" (allowed: ${[...APP_KEYS].join(', ')})`);
  if (typeof a.name !== 'string' || !a.name) errors.push('"name" is required');
  if (typeof a.tagline !== 'string' || !a.tagline) errors.push('"tagline" is required');
  if (!STATUSES.has(a.status)) errors.push(`"status" must be one of ${[...STATUSES].join(', ')}`);
  if (a.version !== undefined && !isSemver(a.version)) errors.push('"version" must be a version like 1.2.3');
  if (a.github !== undefined && !/^https:\/\/github\.com\/phuzle\/[A-Za-z0-9._-]+$/i.test(a.github))
    errors.push('"github" must be https://github.com/phuzle/<repo>');
  if (a.license !== undefined && !/^[A-Za-z0-9.+-]{2,40}$/.test(a.license)) errors.push('"license" must be an SPDX id such as MIT or AGPL-3.0');
  return errors;
}

function svgErrors(svg) {
  const bad = [
    [/<script/i, 'contains <script>'],
    [/<foreignObject/i, 'contains <foreignObject>'],
    [/\son[a-z]+\s*=/i, 'has an on… event attribute'],
    [/(href|src)\s*=\s*["']?\s*(javascript|data):/i, 'links to javascript: or data:'],
    [/(href|src)\s*=\s*["']?\s*(https?:)?\/\//i, 'loads an outside resource'],
    [/<!ENTITY/i, 'declares entities'],
  ];
  return bad.filter(([re]) => re.test(svg)).map(([, msg]) => msg);
}

const mdxParser = unified().use(remarkParse).use(remarkGfm).use(remarkMdx);
const mdParser = unified().use(remarkParse).use(remarkGfm);

/** Frontmatter replaced by blank lines, so reported line numbers still match the file. */
function withoutFrontmatter(text) {
  const m = /^---\r?\n[\s\S]*?\r?\n---\r?\n/.exec(text);
  return m ? m[0].replace(/[^\n]/g, '') + text.slice(m[0].length) : text;
}

/**
 * MDX is code that runs when the site builds. A page may use the components in COMPONENTS and the
 * HTML in HTML, with props that are plain values (strings, numbers, lists, objects). Imports,
 * exports, {expressions} and anything that calls code are refused. .md pages are compiled as plain
 * markdown, so they can't run anything; they still get the link checks.
 */
export function pageErrors(text, ext) {
  const errors = [];
  const at = (node, msg) => errors.push(`${node?.position?.start.line ?? 1}: ${msg}`);
  let tree;
  try {
    tree = (ext === '.mdx' ? mdxParser : mdParser).parse(withoutFrontmatter(text));
  } catch (e) {
    return [`${e.line ?? e.place?.line ?? 1}: can't be read as ${ext}: ${e.reason ?? e.message}`];
  }
  visit(tree, (node) => {
    switch (node.type) {
      case 'mdxjsEsm':
        at(node, 'import and export are not allowed: the components in the README are available on every page');
        break;
      case 'mdxFlowExpression':
      case 'mdxTextExpression':
        if (node.data?.estree?.body?.length) at(node, `{…} expressions are not allowed (write \\{ for a literal brace): {${node.value.slice(0, 40)}}`);
        break;
      case 'mdxJsxFlowElement':
      case 'mdxJsxTextElement':
        if (!node.name) { at(node, 'fragments (<>…</>) are not allowed'); break; }
        if (!COMPONENTS.has(node.name) && !HTML.has(node.name)) {
          at(node, `<${node.name}> is not an allowed component (allowed: ${[...COMPONENTS].join(', ')}; HTML: ${[...HTML].join(', ')})`);
        }
        for (const attr of node.attributes) {
          if (attr.type === 'mdxJsxExpressionAttribute') { at(node, `<${node.name}>: {...spread} props are not allowed`); continue; }
          if (/^on/i.test(attr.name) || ['dangerouslySetInnerHTML', 'ref', 'style'].includes(attr.name))
            at(node, `<${node.name}>: the "${attr.name}" prop is not allowed`);
          if (typeof attr.value === 'string' && /^\s*(javascript|vbscript|data):/i.test(attr.value))
            at(node, `<${node.name}>: "${attr.name}" must not use a javascript: or data: URL`);
          if (attr.value && typeof attr.value === 'object') {
            const program = attr.value.data?.estree;
            const expr = program?.body?.[0]?.expression;
            if (!expr || program.body.length !== 1 || !isPlainValue(expr))
              at(node, `<${node.name}>: "${attr.name}={…}" must be a plain value (text, number, true/false, list or object of those)`);
          }
        }
        break;
      case 'html':
        if (/<\s*include\b/i.test(node.value)) at(node, '<include> is not allowed');
        break;
      case 'link':
      case 'image':
      case 'definition':
        if (/^\s*(javascript|vbscript|data):/i.test(node.url)) at(node, 'javascript: and data: links are not allowed');
        break;
    }
  });
  return errors;
}

function isPlainValue(n) {
  switch (n.type) {
    case 'Literal':
      return !(n.regex);
    case 'TemplateLiteral':
      return n.expressions.length === 0;
    case 'UnaryExpression':
      return n.operator === '-' && n.argument.type === 'Literal' && typeof n.argument.value === 'number';
    case 'ArrayExpression':
      return n.elements.every((e) => e && isPlainValue(e));
    case 'ObjectExpression':
      return n.properties.every(
        (p) => p.type === 'Property' && p.kind === 'init' && !p.computed && !p.method && !p.shorthand
          && (p.key.type === 'Identifier' || p.key.type === 'Literal') && isPlainValue(p.value),
      );
    default:
      return false;
  }
}

/**
 * Links between pages, over the whole site: every markdown link to /<path> must reach a page, a
 * redirect, or a file in public/; every relative image or link must stay inside its app's folder
 * and exist.
 */
export function checkLinks(content = CONTENT, publicDir = 'public') {
  const slugs = appSlugs(content);
  const targets = new Set();
  for (const slug of slugs) {
    for (const u of pageUrls(join(content, slug), slug)) targets.add(u);
    try { for (const r of readRedirects(join(content, slug), slug)) targets.add(r.from); } catch { /* reported by checkAppFolder */ }
  }
  const errors = [];
  for (const slug of slugs) {
    const dir = join(content, slug);
    for (const file of walk(dir).filter((f) => PAGES.has(extname(f)))) {
      const text = readFileSync(join(dir, file), 'utf8');
      const lineOf = (i) => text.slice(0, i).split('\n').length;
      for (const m of text.matchAll(/\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g)) {
        const raw = m[1];
        const url = raw.split('#')[0];
        const where = `${join(dir, file)}:${lineOf(m.index)}`;
        if (!url || /^[a-z][a-z0-9+.-]*:/i.test(url) || url.startsWith('//')) continue;
        if (url.startsWith('/')) {
          const p = url.replace(/\/$/, '') || '/';
          if (targets.has(p) || p === '/') continue;
          if (/\.\w+$/.test(p) && existsSync(join(publicDir, p))) continue;
          errors.push(`${where}: broken link ${raw}`);
        } else {
          const resolved = join(dir, file, '..', url);
          if (relative(dir, resolved).startsWith('..')) errors.push(`${where}: ${raw} points outside the ${slug} folder`);
          else if (/\.\w+$/.test(url) && !existsSync(resolved)) errors.push(`${where}: ${raw} does not exist`);
        }
      }
    }
  }
  return errors;
}
