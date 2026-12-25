// bun test scripts — the remark plugins in src/lib/remark-portable.ts, on their own.
import { expect, test } from 'bun:test';
import { resolve } from 'node:path';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import { VFile } from 'vfile';
import { remarkAppLinks, remarkFileLinks, remarkGithubAlerts } from '../../src/lib/remark-portable.ts';

function run(plugin, text, path = resolve('content/docs/ferrybox/sync/overview.md')) {
  const file = new VFile({ value: text, path });
  const processor = unified().use(remarkParse).use(plugin);
  return processor.runSync(processor.parse(file), file);
}
const first = (tree) => tree.children[0];

test('dashboard: links become their text', () => {
  const p = first(run(remarkAppLinks, 'Open [Connections](dashboard:/sync/connections) now.'));
  expect(p.children.map((n) => n.type)).toEqual(['text', 'text', 'text']);
  expect(p.children.map((n) => n.value).join('')).toBe('Open Connections now.');
  const ref = first(run(remarkAppLinks, 'See [Runs][r].\n\n[r]: dashboard:/sync/runs'));
  expect(ref.children.some((n) => n.type === 'linkReference')).toBe(false);
});

test('links to .md files become page URLs, with or without ./ and with anchors', () => {
  const urls = (text) => {
    const out = [];
    const tree = run(remarkFileLinks, text);
    const walk = (n) => { if (n.type === 'link') out.push(n.url); n.children?.forEach(walk); };
    walk(tree);
    return out;
  };
  expect(urls('[a](restore.md) [b](./runs.md#tasks) [c](../keys/install.md#remove) [d](../index.md) [e](../keys/index.mdx)'))
    .toEqual(['/ferrybox/sync/restore', '/ferrybox/sync/runs#tasks', '/ferrybox/keys/install#remove', '/ferrybox', '/ferrybox/keys']);
  expect(urls('[x](https://github.com/a/b/README.md) [y](/relay/sdk) [z](#here) [w](../../../outside.md)'))
    .toEqual(['https://github.com/a/b/README.md', '/relay/sdk', '#here', '../../../outside.md']);
});

test('GitHub alerts become Callouts', () => {
  const q = first(run(remarkGithubAlerts, '> [!WARNING]\n> Think twice.'));
  expect(q.data).toEqual({ hName: 'Callout', hProperties: { type: 'warn' } });
  expect(q.children[0].children[0].value).toBe('Think twice.');
  expect(first(run(remarkGithubAlerts, '> [!tip]\n> Hi')).data.hProperties.type).toBe('idea');
  expect(first(run(remarkGithubAlerts, '> Just a quote [!NOTE]')).data).toBeUndefined();
});
