'use client';

import { Button, Menu } from '@mainset/react/components';
import {
  CardBasic,
  Grid,
  Heading,
  Stack,
  Link as TextLink,
  TextSection,
} from '@mainset/react/elements';
import { hoverRecipe } from '@mainset/ui-core';
import React from 'react';
import { Link, useLocation } from 'react-router';

import type { DocsSection } from '../core/docs.types.mjs';
import { resolveLocalized, sectionPagePath } from '../core/locale-path.mjs';
import {
  findSection,
  groupSections,
  npmPackageUrl,
} from '../core/site-sections.mjs';
import { useDocs } from './docs-context.js';
import './docs-sections.scss';
import { ArrowRightIcon, ChevronDownIcon } from './icons.js';

// The sections, wherever a page lists them: the header (a link each, or one menu by group), the
// menu drawer (by group), and cards for a home page. Every list follows `groupSections`.

/** The section of the current page, `undefined` outside the sections (the home page) */
function useDocsSection(): DocsSection | undefined {
  const { site, locale } = useDocs();
  const { pathname } = useLocation();

  return findSection(site, locale, pathname);
}

/** A section's label and description, and its URL, in the current locale */
function useSectionText() {
  const { site, locale } = useDocs();

  return (section: DocsSection) => ({
    href: sectionPagePath(site, section, locale),
    label: resolveLocalized(section.label, locale, site.defaultLocale),
    description:
      section.description &&
      resolveLocalized(section.description, locale, site.defaultLocale),
  });
}

/**
 * At the top of the sidebar: which section the pages below are of, and for an npm package's
 * docs, the version they are for
 */
function DocsSectionTitle({ section }: { section: DocsSection }) {
  const sectionText = useSectionText();
  const { href, label } = sectionText(section);

  return (
    <Stack layGapSize="xs" className="msd-section-title">
      <TextLink
        lnkAs={Link}
        to={href}
        lnkUnderline="none"
        txtColor="base"
        txtWeight="semibold"
      >
        {label}
      </TextLink>
      {section.package && (
        <TextLink
          href={npmPackageUrl(section.package.name)}
          lnkUnderline="hover"
          txtColor="muted"
          txtSize="sm"
        >
          {section.package.name} {section.package.version}
        </TextLink>
      )}
    </Stack>
  );
}

/** Links to every section, the current one marked; in a column, under their groups */
function DocsSectionLinks({
  isVertical,
}: {
  /** In the menu drawer: a column, by group */
  isVertical?: boolean;
}) {
  const { site, locale, ui } = useDocs();
  const currentSection = useDocsSection();
  const sectionText = useSectionText();

  const renderLink = (section: DocsSection) => {
    const { href, label } = sectionText(section);
    const isCurrent = section === currentSection;

    return (
      <Button
        key={section.id}
        btnAs={Link}
        to={href}
        btnSize="sm"
        srfTheme={isCurrent ? 'primary' : 'muted'}
        srfVariant={isCurrent ? 'soft' : 'ghost'}
        aria-current={isCurrent ? 'true' : undefined}
      >
        {label}
      </Button>
    );
  };

  if (!isVertical) {
    return (
      <Stack
        stkAs="nav"
        aria-label={ui.sectionNavigation}
        flxDirection="row"
        layAlign="center"
        layGapSize="xs"
      >
        {site.sections.map(renderLink)}
      </Stack>
    );
  }

  return (
    <Stack stkAs="nav" aria-label={ui.sectionNavigation} layGapSize="sm">
      {groupSections(site).map(({ group, sections }) => (
        <Stack key={group?.id ?? ''} layAlign="flex-start" layGapSize="xs">
          {group && (
            <TextSection txtAs="p" txtVariant="overline" txtColor="muted">
              {resolveLocalized(group.label, locale, site.defaultLocale)}
            </TextSection>
          )}
          {sections.map(renderLink)}
        </Stack>
      ))}
    </Stack>
  );
}

/**
 * One menu of every section, by group: the header's with many sections
 * (`sectionNavigation: 'menu'`). It shows the current section, else "Sections".
 */
function DocsSectionMenu() {
  const { site, locale, ui } = useDocs();
  const currentSection = useDocsSection();
  const sectionText = useSectionText();
  const lists = groupSections(site);

  const renderItem = (section: DocsSection) => {
    const { href, label, description } = sectionText(section);
    const isCurrent = section === currentSection;

    return (
      <Menu.Item
        key={section.id}
        mnuAs={Link}
        to={href}
        aria-current={isCurrent ? 'true' : undefined}
      >
        <Stack stkAs="span" layGapSize="xs" className="msd-section-menu__item">
          <span>{label}</span>
          {description && (
            <TextSection txtSize="xs" txtColor="muted">
              {description}
            </TextSection>
          )}
        </Stack>
      </Menu.Item>
    );
  };

  return (
    <Menu>
      <Menu.Trigger>
        <Button
          btnSize="sm"
          srfTheme={currentSection ? 'primary' : 'muted'}
          srfVariant={currentSection ? 'soft' : 'ghost'}
          btnIconEnd={<ChevronDownIcon />}
        >
          {currentSection
            ? resolveLocalized(currentSection.label, locale, site.defaultLocale)
            : ui.sectionNavigation}
        </Button>
      </Menu.Trigger>
      <Menu.List aria-label={ui.sectionNavigation} className="msd-section-menu">
        {lists.map(({ group, sections }) =>
          group ? (
            <Menu.Group
              key={group.id}
              mnuLabel={resolveLocalized(
                group.label,
                locale,
                site.defaultLocale,
              )}
            >
              {sections.map(renderItem)}
            </Menu.Group>
          ) : (
            <React.Fragment key="">
              {sections.map(renderItem)}
              {lists.length > 1 && <Menu.Separator />}
            </React.Fragment>
          ),
        )}
      </Menu.List>
    </Menu>
  );
}

/** The header's section navigation: `site.sectionNavigation` picks links or the menu */
function DocsSectionNavigation() {
  const { site } = useDocs();

  return site.sectionNavigation === 'menu' ? (
    <DocsSectionMenu />
  ) : (
    <DocsSectionLinks />
  );
}

interface DocsSectionCardsProps {
  /** The level of the groups' headings, the cards' one below @default 'h2' */
  headingLevel?: 'h2' | 'h3';
}

/**
 * A card per section, by group: label, description, a link to its first page. For a home page
 * that leads to every section; its links are also how the static export finds them.
 */
function DocsSectionCards({ headingLevel = 'h2' }: DocsSectionCardsProps) {
  const { site, locale } = useDocs();
  const sectionText = useSectionText();
  const cardHeadingLevel = headingLevel === 'h2' ? 'h3' : 'h4';
  const lists = groupSections(site);

  return (
    <Stack layGapSize="xl" className="msd-section-cards">
      {lists.map(({ group, sections }) => (
        <Stack key={group?.id ?? ''} stkAs="section" layGapSize="base">
          {group && (
            <Stack layGapSize="xs">
              <Heading hAs={headingLevel} txtSize="lg">
                {resolveLocalized(group.label, locale, site.defaultLocale)}
              </Heading>
              {group.description && (
                <TextSection txtAs="p" txtColor="muted">
                  {resolveLocalized(
                    group.description,
                    locale,
                    site.defaultLocale,
                  )}
                </TextSection>
              )}
            </Stack>
          )}
          <Grid
            grdAs="ul"
            grdColumns={{ base: 1, md: 2, lg: 3 }}
            layGapSize="base"
            className="msd-section-cards__list"
          >
            {sections.map((section) => {
              const { href, label, description } = sectionText(section);

              return (
                <Grid.Item grdAs="li" key={section.id}>
                  <CardBasic crdIsInteractive srfHover="border">
                    <Stack layGapSize="xs">
                      <Heading hAs={cardHeadingLevel} txtSize="base">
                        <TextLink
                          lnkAs={Link}
                          to={href}
                          lnkIsStretched
                          lnkUnderline="none"
                          txtColor="base"
                        >
                          {label}{' '}
                          <ArrowRightIcon
                            className={hoverRecipe({ hvrEffect: 'nudge-end' })}
                          />
                        </TextLink>
                      </Heading>
                      {description && (
                        <TextSection txtAs="p" txtColor="muted" txtSize="sm">
                          {description}
                        </TextSection>
                      )}
                    </Stack>
                  </CardBasic>
                </Grid.Item>
              );
            })}
          </Grid>
        </Stack>
      ))}
    </Stack>
  );
}

export {
  DocsSectionCards,
  DocsSectionLinks,
  DocsSectionMenu,
  DocsSectionNavigation,
  DocsSectionTitle,
  useDocsSection,
};
export type { DocsSectionCardsProps };
