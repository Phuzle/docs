// bun test scripts
import { describe, expect, test } from 'bun:test';
import { compareSemver, pageErrors, pageUrl } from './rules.mjs';

const mdx = (body) => pageErrors(`---\ntitle: T\n---\n\n${body}\n`, '.mdx');

describe('pageErrors', () => {
  test('allows the listed components with plain props, and code blocks with anything in them', () => {
    expect(mdx('<Tabs items={["a", "b"]}>\n<Tab value="a">x</Tab>\n</Tabs>')).toEqual([]);
    expect(mdx('<TypeTable type={{ a: { type: "string", default: -1, description: `x` } }} />')).toEqual([]);
    expect(mdx('{/* a comment */}\n\n```tsx\nimport x from "y";\n<Evil p={run()} />\n```')).toEqual([]);
  });

  test('refuses code', () => {
    expect(mdx('import x from "y"')[0]).toContain('import and export');
    expect(mdx('export const a = 1')[0]).toContain('import and export');
    expect(mdx('Hi {process.env.X}')[0]).toContain('expressions are not allowed');
    expect(mdx('<Callout title={x()} />')[0]).toContain('plain value');
    expect(mdx('<Callout title={`${x}`} />')[0]).toContain('plain value');
    expect(mdx('<Callout {...props} />')[0]).toContain('spread');
    expect(mdx('<Callout onClick="x" />')[0]).toContain('"onClick"');
    expect(mdx('<Card href="javascript:alert(1)" />')[0]).toContain('javascript:');
    expect(mdx('<script>alert(1)</script>')[0]).toContain('<script> is not an allowed component');
    expect(mdx('<>x</>')[0]).toContain('fragments');
  });

  test('.md pages are plain markdown: braces are text, but javascript: links and <include> are refused', () => {
    expect(pageErrors('Use {name} here.', '.md')).toEqual([]);
    expect(pageErrors('[x](javascript:alert(1))', '.md')[0]).toContain('javascript:');
    expect(pageErrors('<include>../secret.md</include>', '.md')[0]).toContain('<include>');
  });
});

test('pageUrl', () => {
  expect(pageUrl('relay', 'index.mdx')).toBe('/relay');
  expect(pageUrl('relay', 'sdk/index.md')).toBe('/relay/sdk');
  expect(pageUrl('relay', 'sdk/reference.mdx')).toBe('/relay/sdk/reference');
});

test('compareSemver', () => {
  expect(compareSemver('0.4.0', '0.3.9')).toBeGreaterThan(0);
  expect(compareSemver('0.4.0', '0.4.0')).toBe(0);
  expect(compareSemver('1.0.0-rc.1', '1.0.0')).toBeLessThan(0);
  expect(compareSemver('0.10.0', '0.9.0')).toBeGreaterThan(0);
});
