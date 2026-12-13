import { useTranslation } from '@mainset/docs-kit';
import {
  Grid,
  HStack,
  Heading,
  Stack,
  TextSection,
} from '@mainset/react/elements';
import { cnx } from '@mainset/ui-core';
import React from 'react';

// Foundations: the tokens themselves, drawn with their CSS variables, so every swatch, size and
// shadow follows the playground's settings.

const SHOWCASE_TONES = [
  'primary',
  'secondary',
  'tertiary',
  'error',
  'info',
  'success',
  'warning',
  'base',
  'muted',
  'inverse',
] as const;

function TokenName({ children }: { children: React.ReactNode }) {
  return (
    <TextSection txtSize="xs" txtColor="subtle" txtVariant="data">
      {children}
    </TextSection>
  );
}

function ColorsDemo() {
  const { t } = useTranslation();

  return (
    <Stack layGapSize="lg">
      <Grid grdColumns={{ base: 2, sm: 3, lg: 5 }} layGapSize="sm">
        {SHOWCASE_TONES.map((tone) => (
          <div
            key={tone}
            className={cnx(
              'dsp-tone-swatch',
              // NOTE: `inverse` is for content on a `base` band, so it's shown on one
              tone === 'inverse' && 'dsp-tone-swatch--on-base',
            )}
          >
            <div
              className="dsp-tone-swatch__solid"
              style={{
                backgroundColor: `var(--ms-color-${tone}-solid)`,
                color: `var(--ms-color-${tone}-on-solid)`,
              }}
            >
              <TextSection txtWeight="semibold" txtSize="sm">
                {t(`designSystem.tones.${tone}`)}
              </TextSection>
            </div>
            <div
              className="dsp-tone-swatch__subtle"
              style={{
                backgroundColor: `var(--ms-color-${tone}-subtle)`,
                color: `var(--ms-color-${tone}-text)`,
              }}
            >
              <TextSection txtSize="sm" txtWeight="medium">
                Aa
              </TextSection>
              <span
                className="dsp-tone-swatch__accent"
                style={{ backgroundColor: `var(--ms-color-${tone}-accent)` }}
                aria-hidden="true"
              />
            </div>
          </div>
        ))}
      </Grid>

      <Grid grdColumns={{ base: 2, md: 4 }} layGapSize="sm">
        {(['sunken', 'default', 'raised', 'fill'] as const).map((bg) => (
          <Stack key={bg} layGapSize="xs">
            <div
              className="dsp-neutral-swatch"
              style={{ backgroundColor: `var(--ms-color-bg-${bg})` }}
            />
            <TokenName>--ms-color-bg-{bg}</TokenName>
          </Stack>
        ))}
      </Grid>

      <Grid grdColumns={{ base: 1, md: 2 }} layGapSize="base">
        <Stack layGapSize="xs">
          {(['base', 'muted', 'subtle', 'disabled'] as const).map((text) => (
            <HStack key={text} layJustify="space-between" layGapSize="sm">
              <TextSection style={{ color: `var(--ms-color-text-${text})` }}>
                {t('designSystem.demo.sampleText')}
              </TextSection>
              <TokenName>--ms-color-text-{text}</TokenName>
            </HStack>
          ))}
        </Stack>
        <Stack layGapSize="sm">
          {(['subtle', 'default', 'strong'] as const).map((border) => (
            <Stack key={border} layGapSize="xs">
              <div
                className="dsp-border-line"
                style={{ borderColor: `var(--ms-color-border-${border})` }}
              />
              <TokenName>--ms-color-border-{border}</TokenName>
            </Stack>
          ))}
        </Stack>
      </Grid>
    </Stack>
  );
}

const TEXT_SIZES = ['xxl', 'xl', 'lg', 'base', 'sm', 'xs', 'xxs'] as const;
const DISPLAY_SIZES = ['display-lg', 'display-base', 'display-sm'] as const;

function TypographyDemo() {
  const { t } = useTranslation();

  return (
    <Stack layGapSize="lg">
      <Stack layGapSize="sm">
        {DISPLAY_SIZES.map((size) => (
          <Stack key={size} layGapSize="xs">
            <TokenName>txtSize=&quot;{size}&quot;</TokenName>
            <Heading hAs="h4" txtSize={size} txtIsTruncated>
              {t('designSystem.demo.displayText')}
            </Heading>
          </Stack>
        ))}
      </Stack>

      <Stack layGapSize="xs">
        {TEXT_SIZES.map((size) => (
          <HStack key={size} layGapSize="base" className="dsp-type-row">
            <TokenName>{size}</TokenName>
            <TextSection txtSize={size} txtIsTruncated>
              {t('designSystem.demo.pangram')}
            </TextSection>
          </HStack>
        ))}
      </Stack>

      <Grid grdColumns={{ base: 1, md: 2 }} layGapSize="base">
        <Stack layGapSize="xs">
          <TextSection txtAs="p" txtVariant="overline" txtColor="primary">
            {t('designSystem.demo.overline')}
          </TextSection>
          <Heading hAs="h4" txtSize="xl">
            {t('designSystem.demo.headline')}
          </Heading>
          <TextSection txtAs="p" txtVariant="lead" txtColor="muted">
            {t('designSystem.demo.lead')}
          </TextSection>
        </Stack>
        <Stack layGapSize="xs">
          {(['regular', 'medium', 'semibold', 'bold'] as const).map(
            (weight) => (
              <HStack key={weight} layJustify="space-between" layGapSize="sm">
                <TextSection
                  style={{ fontWeight: `var(--ms-font-weight-${weight})` }}
                >
                  {t(`designSystem.panel.weights.${weight}`)}
                </TextSection>
                <TokenName>--ms-font-weight-{weight}</TokenName>
              </HStack>
            ),
          )}
          <HStack layJustify="space-between" layGapSize="sm">
            <TextSection txtVariant="data">v0.3.0 · 12.48 MB</TextSection>
            <TokenName>txtVariant=&quot;data&quot;</TokenName>
          </HStack>
        </Stack>
      </Grid>
    </Stack>
  );
}

const SPACE_KEYS = ['1', '2', '3', '4', '6', '8', '12', '16', '24'] as const;

function SpacingDemo() {
  return (
    <Stack layGapSize="xs">
      {SPACE_KEYS.map((key) => (
        <HStack key={key} layGapSize="base" className="dsp-space-row">
          <TokenName>--ms-space-{key}</TokenName>
          <span
            className="dsp-space-row__bar"
            style={{ inlineSize: `var(--ms-space-${key})` }}
          />
        </HStack>
      ))}
    </Stack>
  );
}

const RADIUS_STEPS = [
  'xxs',
  'xs',
  'sm',
  'base',
  'lg',
  'xl',
  'xxl',
  'pill',
] as const;

function RadiusDemo() {
  return (
    <Grid grdColumns={{ base: 4, md: 8 }} layGapSize="sm">
      {RADIUS_STEPS.map((step) => (
        <Stack key={step} layGapSize="xs" layAlign="center">
          <div
            className="dsp-radius-box"
            style={{ borderRadius: `var(--ms-border-radius-${step})` }}
          />
          <TokenName>{step}</TokenName>
        </Stack>
      ))}
    </Grid>
  );
}

const SHADOWS = ['xs', 'sm', 'base', 'lg', 'xl'] as const;

function ElevationDemo() {
  return (
    <Grid grdColumns={{ base: 2, md: 5 }} layGapSize="base">
      {SHADOWS.map((shadow) => (
        <div
          key={shadow}
          className="dsp-shadow-box"
          style={{ boxShadow: `var(--ms-shadow-${shadow})` }}
        >
          <TokenName>--ms-shadow-{shadow}</TokenName>
        </div>
      ))}
    </Grid>
  );
}

export { ColorsDemo, ElevationDemo, RadiusDemo, SpacingDemo, TypographyDemo };
