import {
  DocsCenteredMain,
  DocsHead,
  DocsSectionCards,
  DocsShell,
  useTranslation,
} from '@mainset/docs-kit';
import {
  Container,
  Heading,
  Stack,
  TextSection,
} from '@mainset/react/elements';
import React from 'react';

/**
 * The home page, `/{lang}/docs`: a short welcome, then a card per project, by group (the
 * config's `groups` and `sections`). Its texts are the `home` keys of
 * `src/i18n/locales/<locale>/translation.json`.
 */
function HomePage() {
  const { t } = useTranslation();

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
            </Stack>

            <DocsSectionCards />
          </Stack>
        </Container>
      </DocsCenteredMain>
    </DocsShell>
  );
}

export { HomePage };
