import { useTranslation } from '@mainset/docs-kit';
import {
  PageHeader,
  Pricing,
  SettingsSection,
  SignIn,
} from '@mainset/react/blocks';
import { Button, Field } from '@mainset/react/components';
import { Badge, IconTile, Input, Link, Stack } from '@mainset/react/elements';
import React from 'react';

import { SparkIcon } from './icons';

/** The demos' forms go nowhere */
const preventSubmit = (event: React.FormEvent) => event.preventDefault();

function PageHeaderDemo() {
  const { t } = useTranslation();

  return (
    <PageHeader
      blPghTitleAs="h3"
      blPghTitleSize="xl"
      blPghTitle={t('designSystem.demo.projects')}
      blPghBadge={<Badge bdgSize="sm">4</Badge>}
      blPghActions={
        <>
          <Button>{t('designSystem.demo.settings')}</Button>
          <Button srfVariant="solid">
            {t('designSystem.demo.newProject')}
          </Button>
        </>
      }
    >
      {t('designSystem.demo.projectsLead')}
    </PageHeader>
  );
}

function SettingsSectionDemo() {
  const { t } = useTranslation();

  return (
    <Stack layGapSize="base">
      <SettingsSection
        blStsAs="form"
        onSubmit={preventSubmit}
        blStsTitleAs="h3"
        blStsTitle={t('designSystem.demo.drawerTitle')}
        blStsLead={t('designSystem.demo.settingsLead')}
        blStsNote={t('designSystem.demo.settingsNote')}
        blStsActions={
          <Button type="submit" srfVariant="solid">
            {t('designSystem.demo.save')}
          </Button>
        }
      >
        <Field fldLabel={t('designSystem.demo.projectName')}>
          <Input defaultValue="Storefront" />
        </Field>
      </SettingsSection>
      <SettingsSection
        blStsTitleAs="h3"
        blStsTitle={t('designSystem.demo.deleteProject')}
        blStsLead={t('designSystem.demo.confirmText')}
        blStsActions={
          <Button srfTheme="error">
            {t('designSystem.demo.deleteProject')}
          </Button>
        }
      />
    </Stack>
  );
}

function SignInDemo() {
  const { t } = useTranslation();

  return (
    <SignIn
      blSgnTitleAs="h2"
      blSgnLogo={
        <IconTile>
          <SparkIcon />
        </IconTile>
      }
      blSgnTitle={t('designSystem.demo.signIn')}
      blSgnProviders={
        <Button btnIsFullWidth>{t('designSystem.demo.withPasskey')}</Button>
      }
      blSgnDividerLabel={t('designSystem.demo.or')}
      blSgnFooter={
        <>
          {t('designSystem.demo.newHere')}{' '}
          <Link href="#sign-in">{t('designSystem.demo.createAccount')}</Link>
        </>
      }
    >
      <form onSubmit={preventSubmit}>
        <Stack layGapSize="base">
          <Field fldLabel={t('designSystem.demo.email')}>
            <Input type="email" placeholder="you@example.com" />
          </Field>
          <Button type="submit" srfVariant="solid" btnIsFullWidth>
            {t('designSystem.demo.continue')}
          </Button>
        </Stack>
      </form>
    </SignIn>
  );
}

function PricingDemo() {
  const { t } = useTranslation();

  const features = (plan: 'free' | 'team') =>
    (['first', 'second', 'third'] as const).map((feature) =>
      t(`designSystem.demo.plans.${plan}.${feature}`),
    );

  return (
    <Pricing>
      <Pricing.Plan
        blPrcTitleAs="h3"
        blPrcTitle="Free"
        blPrcPrice="€0"
        blPrcAction={
          <Button btnIsFullWidth>{t('designSystem.demo.plans.start')}</Button>
        }
        blPrcFeatures={features('free')}
      >
        {t('designSystem.demo.plans.free.lead')}
      </Pricing.Plan>
      <Pricing.Plan
        blPrcTitleAs="h3"
        blPrcTitle="Team"
        blPrcPrice="€24"
        blPrcPeriod={t('designSystem.demo.plans.period')}
        blPrcIsHighlighted
        blPrcAction={
          <Button btnIsFullWidth srfVariant="solid">
            {t('designSystem.demo.plans.try')}
          </Button>
        }
        blPrcFeatures={features('team')}
      >
        {t('designSystem.demo.plans.team.lead')}
      </Pricing.Plan>
    </Pricing>
  );
}

export { PageHeaderDemo, PricingDemo, SettingsSectionDemo, SignInDemo };
