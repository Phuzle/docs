// Checks every app's docs folder against the rules in scripts/lib/rules.mjs, then the links
// between all pages. Run: bun run check
import { join } from 'node:path';
import { appSlugs, checkAppFolder, checkLinks, CONTENT } from './lib/rules.mjs';

const errors = [];
for (const slug of appSlugs()) errors.push(...checkAppFolder(join(CONTENT, slug), slug));
errors.push(...checkLinks());
for (const e of errors) console.error(e);
if (errors.length) {
  console.error(`\n${errors.length} problem${errors.length === 1 ? '' : 's'}: see "An app's docs folder" in README.md`);
  process.exit(1);
}
console.log(`docs ok: ${appSlugs().join(', ')}`);
