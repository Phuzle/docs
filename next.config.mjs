import { join } from 'node:path';
import { createMDX } from 'fumadocs-mdx/next';
import { appSlugs, CONTENT, readRedirects } from './scripts/lib/rules.mjs';

const withMDX = createMDX();

/**
 * Each app's redirects live in its own folder (content/docs/<slug>/redirects.json), so they move
 * with its docs. Every "from" must stay under /<slug>/: scripts/lib/rules.mjs refuses others.
 * @type {import('next').NextConfig['redirects']}
 */
const redirects = async () =>
  appSlugs().flatMap((slug) =>
    readRedirects(join(CONTENT, slug), slug).map((r) => ({ source: r.from, destination: r.to, permanent: true })),
  );

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  redirects,
};

export default withMDX(config);
