'use client';

import { Button } from '@mainset/react/components';
import { Drawer } from '@mainset/react/containers';
import {
  Container,
  Flex,
  HStack,
  Hr,
  Stack,
  Link as TextLink,
  VisuallyHidden,
} from '@mainset/react/elements';
import React from 'react';
import { Link, useLocation } from 'react-router';

import { localeHomePath } from '../core/locale-path.mjs';
import type { DocsRepositoryHostId } from '../core/site-sections.mjs';
import { repositoryHost } from '../core/site-sections.mjs';
import { DocsColorSchemeMenu } from './DocsColorSchemeMenu.js';
import { DocsLocaleMenu } from './DocsLocaleMenu.js';
import { DocsSearch } from './DocsSearch.js';
import {
  DocsSectionLinks,
  DocsSectionNavigation,
  useDocsSection,
} from './DocsSections.js';
import { useDocs } from './docs-context.js';
import './docs-shell.scss';
import {
  BitbucketIcon,
  CodeIcon,
  GitHubIcon,
  GitLabIcon,
  MenuIcon,
} from './icons.js';

/** The `id` of the page's `<main>`: the skip link's target */
const DOCS_MAIN__ID = 'msd-main';

const REPOSITORY_ICONS: Record<DocsRepositoryHostId, React.ComponentType> = {
  github: GitHubIcon,
  gitlab: GitLabIcon,
  bitbucket: BitbucketIcon,
  other: CodeIcon,
};

/** The source of the current section (its `repositoryUrl`), else the site's; the host's mark */
function DocsRepositoryLink() {
  const { site, ui } = useDocs();
  const section = useDocsSection();
  const repositoryUrl = section?.repositoryUrl ?? site.repositoryUrl;

  if (!repositoryUrl) return null;

  const host = repositoryHost(repositoryUrl);
  const RepositoryIcon = REPOSITORY_ICONS[host.id];

  return (
    <Button
      btnAs="a"
      href={repositoryUrl}
      btnIsIcon
      srfTheme="muted"
      srfVariant="ghost"
      aria-label={`${ui.repository} (${host.name})`}
    >
      <RepositoryIcon />
    </Button>
  );
}

interface DocsHeaderProps {
  /** Shows the menu button (below the sidebar breakpoint) */
  onOpenNavigation?: () => void;
}

function DocsHeader({ onOpenNavigation }: DocsHeaderProps) {
  const { site, locale, ui, siteTitle, chrome } = useDocs();

  return (
    // NOTE: the bar is sticky (no position utility in ui-core yet), its row is plain layout
    <HStack stkAs="header" className="msd-header">
      <Container className="msd-header__container">
        <HStack layJustify="space-between" layGapSize="xs">
          <HStack layGapSize="xs">
            {onOpenNavigation && (
              <Flex flxDisplay={{ base: 'flex', md: 'none' }}>
                <Button
                  btnIsIcon
                  srfTheme="muted"
                  srfVariant="ghost"
                  aria-label={ui.openMenu}
                  onClick={onOpenNavigation}
                >
                  <MenuIcon />
                </Button>
              </Flex>
            )}

            <HStack layGapSize="base">
              <TextLink
                lnkAs={Link}
                to={localeHomePath(site, locale)}
                lnkUnderline="none"
                txtColor="base"
                txtSize="lg"
                txtWeight="semibold"
              >
                {chrome.logo ?? siteTitle}
              </TextLink>

              <Flex flxDisplay={{ base: 'none', md: 'flex' }}>
                <DocsSectionNavigation />
              </Flex>
            </HStack>
          </HStack>

          <HStack layGapSize="xs">
            <DocsSearch />
            <DocsLocaleMenu />
            <DocsColorSchemeMenu />
            <DocsRepositoryLink />
          </HStack>
        </HStack>
      </Container>
    </HStack>
  );
}

interface DocsShellProps {
  /** Shown in the menu drawer on small screens, under the section links: the sidebar */
  navigation?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * The frame of every page: skip link, header (search, language, color scheme) and the menu
 * drawer for small screens. Render your own pages in it too, with a `<main id={DOCS_MAIN__ID}>`.
 */
function DocsShell({ navigation, children }: DocsShellProps) {
  const { ui } = useDocs();
  const { pathname } = useLocation();
  const [isNavigationOpen, setIsNavigationOpen] = React.useState(false);

  // NOTE: a link in the drawer navigates, the drawer then has done its job
  React.useEffect(() => {
    setIsNavigationOpen(false);
  }, [pathname]);

  return (
    <div className="msd-shell">
      <VisuallyHidden
        vhAs="a"
        vhIsFocusable
        href={`#${DOCS_MAIN__ID}`}
        className="msd-shell__skip-link"
      >
        {ui.skipToContent}
      </VisuallyHidden>

      <DocsHeader onOpenNavigation={() => setIsNavigationOpen(true)} />

      {children}

      <Drawer
        drwIsOpen={isNavigationOpen}
        drwOnOpenChange={setIsNavigationOpen}
        drwPlacement="start"
        drwSize="sm"
      >
        <Drawer.Header>
          <Drawer.Title>{ui.menuTitle}</Drawer.Title>
          <Drawer.CloseButton />
        </Drawer.Header>
        <Drawer.Body>
          <Stack layGapSize="sm">
            <DocsSectionLinks isVertical />
            {navigation && (
              <>
                <Hr className="msd-divider" />
                {navigation}
              </>
            )}
          </Stack>
        </Drawer.Body>
      </Drawer>
    </div>
  );
}

export { DOCS_MAIN__ID, DocsHeader, DocsRepositoryLink, DocsShell };
export type { DocsHeaderProps, DocsShellProps };
