'use client';

import { Alert, Breadcrumb } from '@mainset/react/components';
import {
  CardBasic,
  Flex,
  Grid,
  Heading,
  Hr,
  Stack,
  Link as TextLink,
  TextSection,
} from '@mainset/react/elements';
import { spacingRecipe } from '@mainset/ui-core';
import React from 'react';
import { Link, useHref } from 'react-router';

import {
  resolveLocalized,
  sectionPagePath,
  siteUrl,
} from '../core/locale-path.mjs';
import { findNavTrail, findSiblingPages } from '../core/nav-tree.mjs';
import { readPageContent, resolvePageLinks } from '../core/page-content.mjs';
import { findLinkedSection } from '../core/site-sections.mjs';
import {
  pageTextPath,
  sectionFullTextPath,
  sectionTextPath,
  siteTextPath,
} from '../core/text-pages.mjs';
import { DocsArticleContent } from './DocsArticleContent.js';
import { DocsPageTextLinks } from './DocsPageTextLinks.js';
import { useDocs } from './docs-context.js';
import { DocsHead } from './docs-head.js';
import { useDocsPage } from './docs-routes.js';
import { PencilIcon } from './icons.js';

interface PagerCardProps {
  to: string;
  rel: 'prev' | 'next';
  direction: React.ReactNode;
  title: string;
}

/** Previous / next: a card that is a link as a whole (one real link inside, its title) */
function PagerCard({ to, rel, direction, title }: PagerCardProps) {
  const isNext = rel === 'next';

  return (
    <CardBasic srfHover="border" crdIsInteractive>
      <Stack layGapSize="xs" layAlign={isNext ? 'flex-end' : 'flex-start'}>
        <TextSection txtSize="sm" txtColor="muted">
          {direction}
        </TextSection>
        <TextLink
          lnkAs={Link}
          to={to}
          rel={rel}
          lnkIsStretched
          lnkUnderline="none"
          txtColor="primary"
          txtWeight="semibold"
          // NOTE: a flex item is a block, so a long title wraps aligned to its side
          txtAlign={isNext ? 'end' : undefined}
        >
          {title}
        </TextLink>
      </Stack>
    </CardBasic>
  );
}

/** A docs page: breadcrumb, title, the compiled content, edit link, previous / next */
function DocsPageView() {
  const page = useDocsPage();
  const { site, locale, ui, siteTitle } = useDocs();
  const section = site.sections.find(({ id }) => id === page?.sectionId);
  const basename = useHref('/');
  const content = page ? readPageContent(page) : undefined;
  const html = React.useMemo(
    () =>
      content && section
        ? resolvePageLinks(content.html, (link) => {
            const linkedSection = findLinkedSection(site, section, link);

            return (
              linkedSection &&
              `${basename.replace(/\/$/, '')}${sectionPagePath(site, linkedSection, locale, link.pageKey)}${link.hash}`
            );
          })
        : '',
    [content, basename, section, site, locale],
  );

  if (!page || !section) return null;

  const index = section.getLocaleIndex(locale);
  const sectionLabel = resolveLocalized(
    section.label,
    locale,
    site.defaultLocale,
  );
  const trail = findNavTrail(index.nav, page.key);
  const { previous, next } = findSiblingPages(index, page);
  const pagePath = (key: string) => sectionPagePath(site, section, locale, key);
  const { title, description, frontmatter } = page.meta;
  const markdownPath = pageTextPath(site, section, locale, page.key);
  const fullSectionPath = sectionFullTextPath(site, section, locale);
  const editUrl =
    frontmatter.editUrl ??
    (section.editUrl && `${section.editUrl}${page.filePath}`);
  const textUrl = (routerPath: string) => siteUrl(site, routerPath, basename);

  return (
    <article className="msd-article">
      <DocsHead
        title={`${title} | ${sectionLabel} | ${siteTitle}`}
        description={description}
        textVersions={[
          {
            type: 'text/markdown',
            title,
            href: textUrl(markdownPath),
          },
          {
            type: 'text/plain',
            title: `${sectionLabel}: llms.txt`,
            href: textUrl(sectionTextPath(site, section, locale)),
          },
          {
            type: 'text/plain',
            title: `${sectionLabel}: llms-full.txt`,
            href: textUrl(fullSectionPath),
          },
          {
            type: 'text/plain',
            title: 'llms.txt',
            href: textUrl(siteTextPath(site, locale)),
          },
        ]}
      />

      <Breadcrumb
        brcLabel={ui.breadcrumb}
        className={spacingRecipe({
          spcType: 'mb',
          spcScale: 'component',
          spcSize: 'sm',
        })}
      >
        <Breadcrumb.Item brcAs={Link} to={pagePath('')}>
          {sectionLabel}
        </Breadcrumb.Item>
        {trail.map((category) =>
          index.pageByKey.has(category.key) && category.key !== page.key ? (
            <Breadcrumb.Item
              key={category.key}
              brcAs={Link}
              to={pagePath(category.key)}
            >
              {category.label}
            </Breadcrumb.Item>
          ) : (
            <Breadcrumb.Item key={category.key}>
              {category.label}
            </Breadcrumb.Item>
          ),
        )}
        <Breadcrumb.Item brcIsCurrent>{page.label}</Breadcrumb.Item>
      </Breadcrumb>

      <Stack
        stkAs="header"
        layGapSize="xs"
        spcType="mb"
        spcScale="block"
        spcSize="xs"
      >
        <Heading hAs="h1" txtSize="display-sm" txtWrap="balance">
          {title}
        </Heading>
        {frontmatter.description && (
          <TextSection
            txtAs="p"
            txtVariant="lead"
            txtColor="muted"
            txtWrap="pretty"
          >
            {frontmatter.description}
          </TextSection>
        )}
        <DocsPageTextLinks
          pagePath={markdownPath}
          fullSectionPath={fullSectionPath}
        />
      </Stack>

      {page.isFallback && (
        <Alert
          srfTheme="info"
          className={spacingRecipe({
            spcType: 'mb',
            spcScale: 'component',
            spcSize: 'lg',
          })}
        >
          {ui.notTranslated}
        </Alert>
      )}

      {content ? (
        <DocsArticleContent
          html={html}
          {...(page.isFallback && {
            lang: site.locales[page.contentLocale]?.lang ?? page.contentLocale,
          })}
        />
      ) : (
        <p role="status">{ui.loading}</p>
      )}

      <Stack
        stkAs="footer"
        layGapSize="base"
        spcType="mt"
        spcScale="block"
        spcSize="base"
      >
        <Hr className="msd-divider" />

        {editUrl && (
          <TextLink
            href={editUrl}
            lnkUnderline="hover"
            txtColor="muted"
            className="msd-article__action"
          >
            <PencilIcon /> {ui.editPage}
          </TextLink>
        )}

        {(previous || next) && (
          <nav aria-label={ui.pageNavigation}>
            <Grid grdColumns={{ base: 1, sm: 2 }} layGapSize="sm">
              {previous ? (
                <PagerCard
                  to={pagePath(previous.key)}
                  rel="prev"
                  // NOTE: ‹ › are mirrored by the bidi algorithm, so they point the right way
                  // in right-to-left sections too
                  direction={
                    <>
                      <span aria-hidden="true">‹</span> {ui.previousPage}
                    </>
                  }
                  title={previous.meta.title}
                />
              ) : (
                // NOTE: holds the first column, so "next" stays on the end side
                <Flex flxDisplay={{ base: 'none', sm: 'flex' }} aria-hidden />
              )}
              {next && (
                <PagerCard
                  to={pagePath(next.key)}
                  rel="next"
                  direction={
                    <>
                      {ui.nextPage} <span aria-hidden="true">›</span>
                    </>
                  }
                  title={next.meta.title}
                />
              )}
            </Grid>
          </nav>
        )}
      </Stack>
    </article>
  );
}

export { DocsPageView };
