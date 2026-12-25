import { defineConfig, defineDocs } from "fumadocs-mdx/config";
import { metaSchema, pageSchema } from "fumadocs-core/source/schema";
import { remarkSteps } from "fumadocs-core/mdx-plugins/remark-steps";
import { remarkNpm } from "fumadocs-core/mdx-plugins/remark-npm";
import { remarkAppLinks, remarkFileLinks, remarkGithubAlerts } from "./src/lib/remark-portable";

// You can customize Zod schemas for frontmatter and `meta.json` here
// see https://fumadocs.dev/docs/mdx/collections
export const docs = defineDocs({
  dir: "content/docs",
  docs: {
    schema: pageSchema,
    postprocess: {
      includeProcessedMarkdown: true,
    },
  },
  meta: {
    schema: metaSchema,
    // Only meta.json shapes the sidebar. An app folder's other JSON (app.json, redirects.json,
    // .source.json) is read by scripts/collect-apps.mjs and next.config.mjs instead.
    files: ["**/meta.json"],
  },
});

export default defineConfig({
  mdxOptions: {
    // MDX options
    // remarkSteps: turns "### 1. Do this" / "### 2. Do that" headings into a Steps UI.
    // remarkNpm: turns ```package-install fences into npm/pnpm/yarn/bun tabs — used by
    // technical package docs (e.g. Permit) that messages' docs never needed.
    // remarkAppLinks, remarkFileLinks, remarkGithubAlerts: let pages written for GitHub and for an
    // app's own copy of its docs (dashboard: links, links to .md files, > [!NOTE] alerts) render
    // here; see src/lib/remark-portable.ts.
    remarkPlugins: [remarkSteps, remarkNpm, remarkAppLinks, remarkFileLinks, remarkGithubAlerts],
  },
});
