import type { StaticImageData } from 'next/image';
import { generatedApps } from './apps.generated';

/**
 * Every app with docs on this site, one per folder in content/docs/. The home page renders a card
 * for each. The entries come from each folder's app.json (and icon.png), collected by
 * scripts/collect-apps.mjs — add an app by adding its folder, not by editing code.
 */
export interface AppEntry {
  slug: string;
  name: string;
  tagline: string;
  status: 'live' | 'in-development' | 'planned';
  icon?: StaticImageData;
  version?: string;
  github?: string;
  /** SPDX id, shown under pages published from the app's own repo. */
  license?: string;
  /** Set when the folder is published from the app's own repo (its .source.json). */
  source?: AppSource;
}

/** Written by the publish workflow (.github/workflows/publish.yml) into content/docs/<slug>/.source.json. */
export interface AppSource {
  /** owner/name of the app's repo, e.g. Phuzle/ferrybox. */
  repo: string;
  /** Folder in that repo the docs come from, e.g. docs/site. */
  path: string;
  /** Branch "Edit on GitHub" opens. */
  branch: string;
  /** Tag or branch that was published, and its commit. */
  ref: string;
  sha: string;
  version?: string;
}

export const apps: AppEntry[] = generatedApps as AppEntry[];
