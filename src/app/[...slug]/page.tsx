import { getPageImageUrl, getPageMarkdownUrl, source } from '@/lib/source';
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  MarkdownCopyButton,
  ViewOptionsPopover,
} from 'fumadocs-ui/layouts/docs/page';
import { notFound } from 'next/navigation';
import { getMDXComponents } from '@/components/mdx';
import type { Metadata } from 'next';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import { gitConfig } from '@/lib/shared';
import { apps } from '@/lib/apps';

export default async function Page(props: PageProps<'/[...slug]'>) {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  const MDX = page.data.body;
  const markdownUrl = getPageMarkdownUrl(page).url;
  const app = apps.find((entry) => entry.slug === page.path.split('/')[0]);
  const editUrl = githubFileUrl(page.path, app);

  return (
    <DocsPage toc={page.data.toc} full={page.data.full}>
      <DocsTitle>{page.data.title}</DocsTitle>
      <DocsDescription className="mb-0">{page.data.description}</DocsDescription>
      <div className="flex flex-row gap-2 items-center border-b pb-6">
        <MarkdownCopyButton markdownUrl={markdownUrl} />
        <ViewOptionsPopover
          markdownUrl={markdownUrl}
          githubUrl={editUrl}
        />
      </div>
      <DocsBody>
        <MDX
          components={getMDXComponents({
            // this allows you to link to other pages with relative file paths
            a: createRelativeLink(source, page),
          })}
        />
        {app?.source ? (
          <p className="mt-12 border-t pt-4 text-sm text-fd-muted-foreground">
            Published from{' '}
            <a href={`https://github.com/${app.source.repo}/tree/${app.source.branch}/${app.source.path}`}>
              {app.source.repo}
            </a>
            {app.source.version ? ` v${app.source.version}` : ''}
            {app.license ? ` · ${app.license}` : ''}
          </p>
        ) : null}
      </DocsBody>
    </DocsPage>
  );
}

/** The page's file on GitHub: in the app's own repo when it is published from there, else here. */
function githubFileUrl(path: string, app: (typeof apps)[number] | undefined) {
  if (app?.source) {
    const { repo, branch, path: dir } = app.source;
    return `https://github.com/${repo}/blob/${branch}/${dir}/${path.slice(app.slug.length + 1)}`;
  }
  return `https://github.com/${gitConfig.user}/${gitConfig.repo}/blob/${gitConfig.branch}/content/docs/${path}`;
}

export async function generateStaticParams() {
  return source.generateParams();
}

export async function generateMetadata(props: PageProps<'/[...slug]'>): Promise<Metadata> {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  return {
    title: page.data.title,
    description: page.data.description,
    openGraph: {
      images: getPageImageUrl(page).url,
    },
  };
}
