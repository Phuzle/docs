# Phuzle Docs

Universal documentation site for every Phuzle app and package — one home page listing all of
them, each with its own standalone documentation area.

Stack: Bun + TypeScript + Next.js + [Fumadocs](https://fumadocs.dev) + shadcn/ui.

## Run it

```bash
bun install
bun run dev
```

Open http://localhost:3000.

## An app's docs folder

Every app is one folder, `content/docs/<slug>/`, and everything about the app lives in it. The
folder is the same whether it is written here or published from the app's own repo, so moving it
between the two is a copy.

```
content/docs/ferrybox/
  meta.json        sidebar: { "title", "root": true, "description", "pages": [...] }
  app.json         home-page card (below)
  icon.png         optional: card, nav and sidebar icon
  redirects.json   optional: [{ "from": "/ferrybox/old", "to": "/ferrybox/new" }]
  index.md         front page (.md or .mdx)
  install.mdx
  keys/meta.json   subfolders may have a meta.json (without "root")
  keys/index.md
  images/...       linked with relative paths: ![Inbox](./images/inbox.png)
  .source.json     written by the publish workflow: never by hand
```

`app.json`:

```json
{
  "name": "Ferrybox",
  "tagline": "One line for the home page.",
  "status": "in-development",
  "version": "0.4.0",
  "github": "https://github.com/phuzle/ferrybox",
  "license": "AGPL-3.0"
}
```

`status` is `live`, `in-development` or `planned`. `version` and `license` are optional; when the
folder is published from its repo, `version` comes from the release tag, so leave it out there.

The rules, enforced by `bun run check` here and by every publish (`scripts/lib/rules.mjs`):

- **Pages** are `.md` or `.mdx`, with `title` and `description` frontmatter. `.md` pages are plain
  markdown and read properly on GitHub, so prefer them when a page needs no components.
- **`.mdx` runs when the site builds**, so it may use only these components, with no import:
  `Accordion`, `Accordions`, `Callout`, `Card`, `Cards`, `File`, `Files`, `Folder`, `Screens`, `Step`,
  `Steps`, `Tab`, `Tabs`, `TypeTable`, and the HTML elements `br`, `kbd`, `sub`, `sup`, `details`,
  `summary`, `abbr`, `mark`, `small`, `img`. Props are text or plain values
  (`items={["npm", "bun"]}`, `type={{ ... }}`). Refused: `import`/`export`, `{expressions}` (write
  `\{` for a brace), spread props, `on…` props, `style`, `ref`, `javascript:` and `data:` links,
  `<include>`. Code blocks may contain anything.
- **Callouts in `.md`**: GitHub's alerts (`> [!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`,
  `[!CAUTION]`) render as Callouts here and stay readable on GitHub.
- **Links into an app** (`[Connections](dashboard:/sync/connections)`) are for an app that ships its
  own copy of its docs; here they render as their text.
- **Links** between an app's own pages are best relative to the file (`[Keys](keys/index.md)`,
  `../keys/install.md#remove`): they become page URLs here, also in the page's markdown, and
  work on GitHub as they are. Links to other apps are absolute
  (`/relay/sdk`) and must reach a page, a redirect or a file in `public/`. Relative links and images
  must stay inside the folder and point at files that exist.
- **Files**: pages, images (`.png .jpg .jpeg .webp .gif .avif .svg`, at most 3 MB each) and the JSON
  above; nothing else, no symlinks, no names starting with `.`, at most 40 MB in all. SVGs may not
  contain scripts, event attributes or outside links.
- **Redirects** start under the app's own `/<slug>/` and point to a path on this site. When a page
  is removed, add a redirect for it: a publish that drops a page without one fails.
- Slugs are lowercase letters, digits and `-`, and can't be `api`, `og`, `docs` or the `llms` routes.

The home page, the sidebar icons and the redirects are all read from the folders
(`scripts/collect-apps.mjs`, `next.config.mjs`), so adding a folder needs no code change.

## Publishing from an app's repo

An app can keep its docs folder in its own repo and publish it here, the way release workflows
update Phuzle/homebrew-tap. Each publish replaces `content/docs/<slug>/` with the app's folder in
one commit on main, which deploys the site. Folders published this way have a `.source.json`;
"Edit on GitHub" opens the file in the app's repo, and pages show where they came from and the
app's license. CI here fails a pull request that edits such a folder: edit it in the app's repo.

**Set up an app** (each step needs the owner's yes):

1. Add it to `content/sources.json` here: `"ferrybox": { "repo": "Phuzle/ferrybox" }`. Only that
   repo can publish that slug.
2. Create a deploy key with write access on Phuzle/docs, and save its private half as the secret
   `DOCS_DEPLOY_KEY` in the app's repo. GitHub can't limit a deploy key to one folder: the key can
   write all of this repo, so keep one per app and remove it when an app stops publishing. If main
   gets a ruleset, deploy keys must be on its bypass list.
3. In the app's repo, call the workflow, pinned to a full commit SHA of this repo:

   ```yaml
   # .github/workflows/docs.yml
   name: Docs
   on:
     workflow_dispatch:
       inputs:
         version: { description: "Version to show, e.g. 0.4.0 (empty keeps the current one)", required: false }
     workflow_call:
       inputs:
         version: { type: string, required: true }
   permissions: {}
   jobs:
     publish:
       permissions: { contents: read }
       uses: Phuzle/docs/.github/workflows/publish.yml@<full commit SHA> # v1
       with:
         slug: ferrybox
         path: docs/site
         version: ${{ inputs.version }}
       secrets:
         deploy-key: ${{ secrets.DOCS_DEPLOY_KEY }}
   ```

   Start it from the release workflow after the release job (`needs: release`, then
   `uses: ./.github/workflows/docs.yml` with `version: ${{ github.ref_name }}` and
   `secrets: inherit`), or on push to main
   for an app whose main is what users have. To check docs on pull requests without the key:

   ```yaml
     docs:
       permissions: { contents: read }
       uses: Phuzle/docs/.github/workflows/publish.yml@<full commit SHA> # v1
       with: { slug: ferrybox, path: docs/site, check-only: true }
   ```

**What a publish does** (`.github/workflows/publish.yml`):

- Job `prepare`, with no secrets: checks the app's folder against the rules, copies it over
  `content/docs/<slug>/`, stamps `version` into `app.json`, writes `.source.json`, then runs
  `bun run check`, `types:check` and the build. It refuses prereleases, a version older than the
  published one, and a removed page without a redirect. A run without a version keeps the current
  one.
- Job `push`, the only one with the key, runs git and nothing else: it copies that folder over a
  fresh main, makes no commit when nothing changed, commits as `github-actions[bot]` with
  `ferrybox docs: v0.4.0 (Phuzle/ferrybox@abc1234)`, and retries when another app pushed first.

The workflow file is pinned by the caller, but `prepare` runs the scripts on this repo's main. When
changing `scripts/publish/prepare.mjs`, keep its inputs working for callers on older pins.

**Trying a publish without deploying:** pass `docs-branch: <branch>` (the branch must already exist
in Phuzle/docs). The checks run against that branch and the commit goes there, not to main, so the
site isn't deployed; the host may build a preview of the branch.

**Fixing docs between releases:** branch from the release tag, cherry-pick the docs fix, and run
the app's docs workflow by hand on that branch with the same version.

**Moving an app's docs out of this repo:** copy `content/docs/<slug>/` into the app's repo, set it
up as above (drop `version` from its `app.json`), and run the workflow once. The first publish
should change nothing but add `.source.json`.

### Previewing another repo's docs

```bash
bun run dev:with ferrybox=../ferrybox/docs/site
```

shows that folder at `/ferrybox`, kept in step as you edit, with rule problems printed. The folder
that was here is put back when you stop.

## Structure

| Path                    | What                                                                 |
| ----------------------- | -------------------------------------------------------------------- |
| `src/app/(home)/`       | The `/` landing page listing every app (reads `src/lib/apps.ts`).    |
| `src/app/[...slug]/`    | Catch-all route rendering any doc page from any app's root folder.   |
| `content/docs/<app>/`   | One folder per app (see above). Pages are at `/<app>/...`, no `/docs` prefix: see `docsRoute` in `src/lib/shared.ts`. |
| `content/sources.json`  | Which repo may publish which app.                                    |
| `src/lib/apps.ts`       | The app list, generated from each folder's `app.json` by `scripts/collect-apps.mjs`. |
| `src/lib/source.ts`     | Fumadocs content loader (`baseUrl` is empty — see above).            |
| `scripts/lib/rules.mjs` | The folder rules, used by `bun run check`, publishing and `dev:with`. |
| `.github/workflows/`    | `ci.yml` for this repo; `publish.yml`, called from app repos.        |
| `src/components/ui/`    | shadcn/ui components, used by the home page (doc pages use Fumadocs UI's own). |

## Before going to production

- `src/app/layout.tsx` — set `NEXT_PUBLIC_SITE_URL` (or update the fallback) once
  `docs.phuzle.com` is live, so Open Graph/social images resolve correctly.
- No favicon is set yet.
- `public/relay/` and its screenshots stay for links from outside this site (the Relay app and
  READMEs); the pages use the copies in `content/docs/relay/images/`. Remove them once nothing
  outside links to them.
