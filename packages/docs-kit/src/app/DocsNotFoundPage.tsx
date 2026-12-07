'use client';

import { Button } from '@mainset/react/components';
import {
  Container,
  Heading,
  Stack,
  TextSection,
} from '@mainset/react/elements';
import React from 'react';
import { Link } from 'react-router';

import { localeHomePath } from '../core/locale-path.mjs';
import { DocsCenteredMain } from '../react/DocsCenteredMain.js';
import { DocsShell } from '../react/DocsShell.js';
import { useDocs } from '../react/docs-context.js';
import { DocsHead } from '../react/docs-head.js';

/**
 * The default not-found page. Rendered by the not-found route, which answers with a real 404
 * status (and the static export writes it to `404.html`, which static hosts serve for unknown
 * URLs).
 */
function DocsNotFoundPage() {
  const { site, locale, ui, siteTitle } = useDocs();

  return (
    <DocsShell>
      <DocsHead title={`${ui.notFoundTitle} | ${siteTitle}`} />

      <DocsCenteredMain>
        <Container ctnSize="sm">
          <Stack layAlign="center" layGapSize="base">
            <TextSection txtAs="p" txtVariant="overline" txtColor="primary">
              404
            </TextSection>
            <Heading hAs="h1" txtSize="display-sm" txtAlign="center">
              {ui.notFoundTitle}
            </Heading>
            <TextSection txtAs="p" txtColor="muted" txtAlign="center">
              {ui.notFoundText}
            </TextSection>
            <Button
              btnAs={Link}
              to={localeHomePath(site, locale)}
              srfVariant="soft"
            >
              {ui.backHome}
            </Button>
          </Stack>
        </Container>
      </DocsCenteredMain>
    </DocsShell>
  );
}

export { DocsNotFoundPage };
