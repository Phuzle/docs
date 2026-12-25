import { dirname, isAbsolute, relative, resolve, sep } from 'node:path';
import type { Blockquote, Link, Paragraph, Root } from 'mdast';
import type { VFile } from 'vfile';
import { visit, SKIP } from 'unist-util-visit';
import { replaceSource } from 'fumadocs-core/mdx-plugins/stringifier';

/**
 * Remark plugins for pages written to read well outside this site too: on GitHub, and in an app
 * that ships its own copy of its docs (e.g. ferrybox's in-app guide panel).
 */

/**
 * `[Connections](dashboard:/sync/connections)` opens a screen inside the app's own dashboard. On this
 * site there is nothing to open, so the link becomes its text, here and in the page's markdown
 * (/<page>.md, llms.txt).
 */
export function remarkAppLinks() {
  return (tree: Root, file: VFile) => {
    const appLink = (url: string) => /^dashboard:/i.test(url);
    const defined = new Set<string>();
    visit(tree, 'definition', (node, index, parent) => {
      if (!appLink(node.url) || !parent || index === undefined) return;
      defined.add(node.identifier);
      parent.children.splice(index, 1);
      return [SKIP, index];
    });
    visit(tree, (node, index, parent) => {
      const isAppLink =
        (node.type === 'link' && appLink((node as Link).url)) ||
        (node.type === 'linkReference' && defined.has(node.identifier));
      if (!isAppLink || !parent || index === undefined || !('children' in node)) return;
      // The page's markdown is made from the source text: replace the link there too.
      replaceSource(file, node as Link, (s) => s.inner(node as Link));
      parent.children.splice(index, 1, ...(node.children as typeof parent.children));
      return [SKIP, index];
    });
  };
}

/**
 * Links to another page's file, relative to the page (`install.md`, `../keys/install.md#remove`), become
 * that page's URL (`/ferrybox/keys/install#remove`), here and in the page's markdown. They work on
 * GitHub and in an app's own copy as they are. scripts/lib/rules.mjs checks that the files exist.
 */
export function remarkFileLinks() {
  const root = resolve('content/docs');
  return (tree: Root, file: VFile) => {
    if (!file.path) return;
    const dir = dirname(resolve(file.path));
    visit(tree, 'link', (node: Link) => {
      const m = /^(?![a-z][a-z0-9+.-]*:|\/|#)([^?#]+\.mdx?)(#.*)?$/i.exec(node.url);
      if (!m) return;
      const target = relative(root, resolve(dir, decodeURI(m[1])));
      if (!target || target.startsWith('..') || isAbsolute(target)) return;
      const page = target.split(sep).join('/').replace(/\.mdx?$/i, '').replace(/(^|\/)index$/, '');
      const url = `/${page}${m[2] ?? ''}`;
      node.url = url;
      replaceSource(file, node, (s) => `[${s.inner(node)}](${url})`);
    });
  };
}

const ALERTS = {
  NOTE: 'info',
  TIP: 'idea',
  IMPORTANT: 'info',
  WARNING: 'warn',
  CAUTION: 'error',
} as const;

/**
 * GitHub's alerts (`> [!NOTE]`, `> [!TIP]`, `> [!IMPORTANT]`, `> [!WARNING]`, `> [!CAUTION]`) render
 * as Callouts, so .md pages, which can't use components, still get them and stay readable on GitHub.
 */
export function remarkGithubAlerts() {
  return (tree: Root) => {
    visit(tree, 'blockquote', (node: Blockquote) => {
      const first = node.children[0];
      if (first?.type !== 'paragraph') return;
      const text = first.children[0];
      if (text?.type !== 'text') return;
      const m = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\][ \t]*(\r?\n|$)/i.exec(text.value);
      if (!m) return;
      text.value = text.value.slice(m[0].length);
      if (!text.value) first.children.shift();
      // A line break right after the marker would start the callout with an empty line.
      if (first.children[0]?.type === 'break') first.children.shift();
      if (!(first as Paragraph).children.length) node.children.shift();
      node.data = {
        ...node.data,
        hName: 'Callout',
        hProperties: { type: ALERTS[m[1].toUpperCase() as keyof typeof ALERTS] },
      };
    });
  };
}
