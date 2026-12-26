import type { DocsPageLink } from './content-path.mjs';
import type { DocsSection, DocsSectionGroup, DocsSite } from './docs.types.mjs';
import { localePrefix } from './locale-path.mjs';

// The sections as a site lists them: under their groups (the header's menu, the drawer, the
// section cards), the one a URL is in, and where their source code is.

interface DocsSectionList {
  /** `undefined`: the sections without a group, listed first */
  group?: DocsSectionGroup;
  sections: DocsSection[];
}

/** The sections by group, in the groups' order (the ungrouped first); empty groups left out */
function groupSections(site: DocsSite): DocsSectionList[] {
  const lists: DocsSectionList[] = [
    { sections: site.sections.filter((section) => !section.group) },
    ...site.groups.map((group) => ({
      group,
      sections: site.sections.filter((section) => section.group === group.id),
    })),
  ];

  return lists.filter(({ sections }) => sections.length > 0);
}

/** The section a router path is in (`/en/docs/ui-core/x` → ui-core), `undefined` outside them */
function findSection(
  site: DocsSite,
  locale: string,
  pathname: string,
): DocsSection | undefined {
  const prefix = localePrefix(site, locale);

  return site.sections.find((section) => {
    const sectionPath = `${prefix}/${section.path}`;

    return pathname === sectionPath || pathname.startsWith(`${sectionPath}/`);
  });
}

/** The section a page link leads to: its `sectionId`'s, else {section}, the one it is on */
const findLinkedSection = (
  site: DocsSite,
  section: DocsSection,
  { sectionId }: DocsPageLink,
): DocsSection | undefined =>
  sectionId === undefined
    ? section
    : site.sections.find(({ id }) => id === sectionId);

/** The page of an npm package on npm */
const npmPackageUrl = (packageName: string) =>
  `https://www.npmjs.com/package/${packageName}`;

type DocsRepositoryHostId = 'github' | 'gitlab' | 'bitbucket' | 'other';

interface DocsRepositoryHost {
  id: DocsRepositoryHostId;
  /** `GitHub`, or the URL's host name (`git.example.com`) */
  name: string;
}

const REPOSITORY_HOSTS: Record<string, Omit<DocsRepositoryHost, 'id'>> = {
  'github.com': { name: 'GitHub' },
  'gitlab.com': { name: 'GitLab' },
  'bitbucket.org': { name: 'Bitbucket' },
};

/** Where a repository URL points: a known code host (its icon and name), or another one */
function repositoryHost(repositoryUrl: string): DocsRepositoryHost {
  let hostname: string;

  try {
    hostname = new URL(repositoryUrl).hostname.replace(/^www\./, '');
  } catch {
    return { id: 'other', name: repositoryUrl };
  }

  const known = REPOSITORY_HOSTS[hostname];

  return known
    ? { id: hostname.split('.')[0] as DocsRepositoryHostId, ...known }
    : { id: 'other', name: hostname };
}

export {
  findLinkedSection,
  findSection,
  groupSections,
  npmPackageUrl,
  repositoryHost,
};
export type { DocsRepositoryHost, DocsRepositoryHostId, DocsSectionList };
