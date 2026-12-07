import {
  DocsCenteredMain,
  DocsHead,
  DocsSectionCards,
  DocsShell,
  sectionPagePath,
  useDocs,
  useTranslation,
} from '@mainset/docs-kit';
import { Button } from '@mainset/react/components';
import {
  Container,
  Heading,
  Stack,
  TextSection,
} from '@mainset/react/elements';
import React from 'react';
import { Link } from 'react-router';

/**
 * The home page, `/{lang}/docs`: a short welcome, then a card per project, by group (the
 * config's `groups` and `sections`). Its texts are the `home` keys of
 * `src/i18n/locales/<locale>/translation.json`.
 */
function HomePage() {
  const { t } = useTranslation();
  const { site, locale } = useDocs();
  const uiCore = site.sections.find((section) => section.id === 'ui-core');

  return (
    <DocsShell>
      <DocsHead description={t('home.description')} />

      <DocsCenteredMain>
        <Container ctnSize="lg">
          <Stack layGapSize="xl">
            <Stack layAlign="center" layGapSize="base">
              <TextSection txtAs="p" txtVariant="overline" txtColor="primary">
                {t('home.overline')}
              </TextSection>
              <Heading
                hAs="h1"
                txtSize="display-base"
                txtAlign="center"
                txtWrap="balance"
              >
                {t('home.title')}
              </Heading>
              <TextSection
                txtAs="p"
                txtVariant="lead"
                txtColor="muted"
                txtAlign="center"
                txtWrap="pretty"
              >
                {t('home.lead')}
              </TextSection>
              {uiCore && (
                <Button
                  btnAs={Link}
                  to={`${sectionPagePath(site, uiCore, locale)}/design-system`}
                  srfVariant="soft"
                >
                  {t('home.designSystem')}
                </Button>
              )}
            </Stack>

            <DocsSectionCards />
          </Stack>
        </Container>
      </DocsCenteredMain>
    </DocsShell>
  );
}

export { HomePage };
