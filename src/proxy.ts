import { NextRequest, NextResponse } from 'next/server';
import { isMarkdownPreferred, rewritePath } from 'fumadocs-core/negotiation';
import { docsContentRoute, docsRoute } from '@/lib/shared';

// Serves a page's markdown at /<page>.md, and at /<page> to clients that ask for text/markdown.
// It must live in src/ (next to app/): Next ignores a proxy.ts at the root when the app is in src/.

const { rewrite: rewriteDocs } = rewritePath(
  `${docsRoute}{/*path}`,
  `${docsContentRoute}{/*path}/content.md`,
);
const { rewrite: rewriteSuffix } = rewritePath(
  `${docsRoute}{/*path}.md`,
  `${docsContentRoute}{/*path}/content.md`,
);

export default function proxy(request: NextRequest) {
  const result = rewriteSuffix(request.nextUrl.pathname);
  if (result) {
    return NextResponse.rewrite(new URL(result, request.nextUrl));
  }

  // Files (images, icons) keep their own type even for clients that prefer markdown.
  if (isMarkdownPreferred(request) && !/\.[a-z0-9]+$/i.test(request.nextUrl.pathname)) {
    const result = rewriteDocs(request.nextUrl.pathname);

    if (result) {
      return NextResponse.rewrite(new URL(result, request.nextUrl));
    }
  }

  return NextResponse.next();
}

// Not the site's own routes: /llms.mdx/docs/... already is markdown (and ends in .md itself),
// and /_next, /api and /og are never pages.
export const config = {
  matcher: ['/((?!_next/|api/|og/|llms\\.mdx/|llms\\.txt$|llms-full\\.txt$).*)'],
};
