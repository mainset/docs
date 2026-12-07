import { useTranslation } from '@mainset/docs-kit';
import {
  Alert,
  AvatarGroup,
  Button,
  Field,
  SegmentedControl,
} from '@mainset/react/components';
import { Avatar } from '@mainset/react/containers';
import {
  Badge,
  CardBasic,
  Checkbox,
  Cluster,
  Code,
  Grid,
  HStack,
  Heading,
  IconTile,
  Input,
  KeyboardKey,
  Link,
  Progress,
  Radio,
  Select,
  Skeleton,
  Slider,
  Spinner,
  Stack,
  Switch,
  Table,
  TextSection,
  Textarea,
} from '@mainset/react/elements';
import { hoverRecipe } from '@mainset/ui-core';
import React from 'react';

import { ArrowRightIcon, SparkIcon } from './icons';

const VARIANTS = ['solid', 'soft', 'outlined', 'ghost'] as const;
const TONES = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'base',
] as const;
const SIZES = ['xs', 'sm', 'base', 'lg', 'xl'] as const;

function ButtonsDemo() {
  const { t } = useTranslation();

  return (
    <Stack layGapSize="base">
      <Cluster layGapSize="sm">
        {VARIANTS.map((variant) => (
          <Button key={variant} srfVariant={variant}>
            {t(`designSystem.variants.${variant}`)}
          </Button>
        ))}
      </Cluster>
      <Cluster layGapSize="sm">
        {TONES.map((tone) => (
          <Button key={tone} srfTheme={tone} srfVariant="solid">
            {t(`designSystem.tones.${tone}`)}
          </Button>
        ))}
      </Cluster>
      <Cluster layGapSize="sm">
        {TONES.map((tone) => (
          <Button key={tone} srfTheme={tone} srfVariant="soft">
            {t(`designSystem.tones.${tone}`)}
          </Button>
        ))}
      </Cluster>
      <Cluster layGapSize="sm" layAlign="center">
        {SIZES.map((size) => (
          <Button key={size} btnSize={size} srfVariant="outlined">
            {size}
          </Button>
        ))}
      </Cluster>
      <Cluster layGapSize="sm" layAlign="center">
        <Button
          srfVariant="solid"
          hvrIsGroup
          btnIconEnd={
            <ArrowRightIcon
              className={hoverRecipe({ hvrEffect: 'nudge-end' })}
            />
          }
        >
          {t('designSystem.demo.continue')}
        </Button>
        <Button srfVariant="soft" btnIsPending>
          {t('designSystem.demo.saving')}
        </Button>
        <Button srfVariant="solid" btnIsDisabled>
          {t('designSystem.demo.disabled')}
        </Button>
        <Button
          btnIsIcon
          srfVariant="outlined"
          srfTheme="base"
          aria-label={t('designSystem.demo.favorite')}
        >
          <SparkIcon />
        </Button>
      </Cluster>
    </Stack>
  );
}

function TextDemo() {
  const { t } = useTranslation();

  return (
    <Stack layGapSize="sm">
      <TextSection txtAs="p" txtSize="base">
        {t('designSystem.demo.textBefore')}{' '}
        <Link href="#text-and-links">{t('designSystem.demo.link')}</Link>,{' '}
        <Code>pnpm build</Code>, <KeyboardKey>⌘</KeyboardKey>{' '}
        <KeyboardKey>K</KeyboardKey>.
      </TextSection>
      <Cluster layGapSize="base">
        <Link href="#text-and-links" lnkUnderline="always">
          lnkUnderline=&quot;always&quot;
        </Link>
        <Link href="#text-and-links" lnkUnderline="hover">
          lnkUnderline=&quot;hover&quot;
        </Link>
        <Link href="#text-and-links" lnkUnderline="none" txtColor="success">
          txtColor=&quot;success&quot;
        </Link>
      </Cluster>
    </Stack>
  );
}

function BadgesDemo() {
  const { t } = useTranslation();

  return (
    <Stack layGapSize="sm">
      {(['soft', 'solid', 'outlined'] as const).map((variant) => (
        <Cluster key={variant} layGapSize="xs">
          {TONES.map((tone) => (
            <Badge key={tone} srfTheme={tone} srfVariant={variant} bdgSize="sm">
              {t(`designSystem.tones.${tone}`)}
            </Badge>
          ))}
        </Cluster>
      ))}
    </Stack>
  );
}

function InputsDemo() {
  const { t } = useTranslation();

  return (
    <Stack layGapSize="base">
      <Grid grdColumns={{ base: 1, md: 2 }} layGapSize="base">
        <Field
          fldLabel={t('designSystem.demo.email')}
          fldHint={t('designSystem.demo.emailHint')}
          fldIsRequired
        >
          <Input type="email" placeholder="you@example.com" />
        </Field>
        <Field
          fldLabel={t('designSystem.demo.workspace')}
          fldError={t('designSystem.demo.workspaceError')}
        >
          <Input defaultValue="my workspace!" />
        </Field>
        <Field fldLabel={t('designSystem.demo.plan')}>
          <Select defaultValue="pro">
            <option value="free">Free</option>
            <option value="pro">Pro</option>
            <option value="team">Team</option>
          </Select>
        </Field>
        <Field fldLabel={t('designSystem.demo.message')}>
          <Textarea rows={2} placeholder={t('designSystem.demo.messageHint')} />
        </Field>
      </Grid>
      <HStack layGapSize="sm">
        <Input
          ctlSize="sm"
          placeholder={t('designSystem.demo.search')}
          aria-label={t('designSystem.demo.search')}
        />
        <Button btnSize="sm" srfVariant="solid">
          {t('designSystem.demo.search')}
        </Button>
      </HStack>
    </Stack>
  );
}

function ChoicesDemo() {
  const { t } = useTranslation();
  const name = React.useId();

  return (
    <Grid grdColumns={{ base: 1, md: 3 }} layGapSize="base">
      <Stack layGapSize="sm">
        <Checkbox defaultChecked>{t('designSystem.demo.newsletter')}</Checkbox>
        <Checkbox>{t('designSystem.demo.updates')}</Checkbox>
        <Checkbox disabled>{t('designSystem.demo.disabled')}</Checkbox>
      </Stack>
      <Stack
        layGapSize="sm"
        role="radiogroup"
        aria-label={t('designSystem.demo.plan')}
      >
        <Radio name={name} defaultChecked>
          Free
        </Radio>
        <Radio name={name}>Pro</Radio>
        <Radio name={name}>Team</Radio>
      </Stack>
      <Stack layGapSize="sm">
        <Switch defaultChecked>{t('designSystem.demo.notifications')}</Switch>
        <Switch>{t('designSystem.demo.darkPreview')}</Switch>
        <span className="ms-tone-success">
          <Switch defaultChecked>{t('designSystem.demo.autosave')}</Switch>
        </span>
      </Stack>
    </Grid>
  );
}

function SegmentedAndSliderDemo() {
  const { t } = useTranslation();
  const [view, setView] = React.useState<'list' | 'board' | 'calendar'>(
    'board',
  );
  const [volume, setVolume] = React.useState(60);

  return (
    <Stack layGapSize="base">
      <SegmentedControl<'list' | 'board' | 'calendar'>
        aria-label={t('designSystem.demo.view')}
        sgcOptions={[
          { value: 'list', label: t('designSystem.demo.list') },
          { value: 'board', label: t('designSystem.demo.board') },
          { value: 'calendar', label: t('designSystem.demo.calendar') },
        ]}
        sgcValue={view}
        sgcOnChange={setView}
      />
      <Stack layGapSize="xs" className="dsp-narrow">
        <HStack layJustify="space-between">
          <TextSection txtSize="sm">
            {t('designSystem.demo.volume')}
          </TextSection>
          <TextSection txtSize="sm" txtVariant="data" txtColor="muted">
            {volume}%
          </TextSection>
        </HStack>
        <Slider
          aria-label={t('designSystem.demo.volume')}
          value={volume}
          onChange={(event) => setVolume(event.target.valueAsNumber)}
        />
      </Stack>
    </Stack>
  );
}

function AlertsDemo() {
  const { t } = useTranslation();

  return (
    <Stack layGapSize="sm">
      <Alert srfTheme="info" alrtTitle={t('designSystem.demo.alertInfo')}>
        {t('designSystem.demo.alertInfoText')}
      </Alert>
      <Alert srfTheme="success" alrtTitle={t('designSystem.demo.alertSuccess')}>
        {t('designSystem.demo.alertSuccessText')}
      </Alert>
      <Alert
        srfTheme="warning"
        alrtTitle={t('designSystem.demo.alertWarning')}
        alrtActions={
          <Button btnSize="sm" srfVariant="solid">
            {t('designSystem.demo.retry')}
          </Button>
        }
      >
        {t('designSystem.demo.alertWarningText')}
      </Alert>
      <Alert
        srfTheme="error"
        srfVariant="solid"
        alrtTitle={t('designSystem.demo.alertError')}
      >
        {t('designSystem.demo.alertErrorText')}
      </Alert>
    </Stack>
  );
}

function CardsDemo() {
  const { t } = useTranslation();

  return (
    <Grid grdColumns={{ base: 1, md: 3 }} layGapSize="base">
      <CardBasic>
        <Stack layGapSize="xs">
          <Heading hAs="h4" txtSize="base">
            {t('designSystem.demo.cardTitle')}
          </Heading>
          <TextSection txtAs="p" txtSize="sm" txtColor="muted">
            {t('designSystem.demo.cardText')}
          </TextSection>
        </Stack>
      </CardBasic>
      <CardBasic srfTheme="primary" srfVariant="soft">
        <Stack layGapSize="xs">
          <Heading hAs="h4" txtSize="base">
            {t('designSystem.demo.cardToned')}
          </Heading>
          <TextSection txtAs="p" txtSize="sm">
            srfTheme=&quot;primary&quot; srfVariant=&quot;soft&quot;
          </TextSection>
        </Stack>
      </CardBasic>
      <CardBasic srfHover="border" crdIsInteractive hvrEffect="lift">
        <Stack layGapSize="sm">
          <IconTile className={hoverRecipe({ hvrEffect: 'zoom' })}>
            <SparkIcon />
          </IconTile>
          <Heading hAs="h4" txtSize="base">
            <Link
              href="#cards"
              lnkIsStretched
              lnkUnderline="none"
              txtColor="base"
            >
              {t('designSystem.demo.cardInteractive')}
            </Link>
          </Heading>
          <TextSection txtAs="p" txtSize="sm" txtColor="muted">
            {t('designSystem.demo.cardInteractiveText')}
          </TextSection>
        </Stack>
      </CardBasic>
    </Grid>
  );
}

function ProgressDemo() {
  const { t } = useTranslation();

  return (
    <Stack layGapSize="base">
      <Cluster layGapSize="base" layAlign="center">
        {SIZES.map((size) => (
          <Spinner key={size} spnSize={size} />
        ))}
        <TextSection txtColor="success">
          <Spinner />
        </TextSection>
      </Cluster>
      <Stack layGapSize="sm">
        <Progress aria-label={t('designSystem.demo.upload')} prgValue={64} />
        <Progress
          aria-label={t('designSystem.demo.upload')}
          prgValue={100}
          prgTone="success"
          prgSize="sm"
        />
        <Progress aria-label={t('designSystem.demo.loading')} />
      </Stack>
      <HStack layGapSize="base" layAlign="flex-start" aria-hidden="true">
        <Skeleton sklVariant="circle" />
        <Stack layGapSize="xs" className="dsp-grow">
          <Skeleton sklVariant="text" sklLines={3} />
        </Stack>
      </HStack>
    </Stack>
  );
}

const INVOICES = [
  { id: 'INV-1042', customer: 'Acme', status: 'paid', amount: '1 240,00 €' },
  { id: 'INV-1043', customer: 'Globex', status: 'pending', amount: '380,50 €' },
  { id: 'INV-1044', customer: 'Initech', status: 'overdue', amount: '92,00 €' },
] as const;

const STATUS_TONE = {
  paid: 'success',
  pending: 'warning',
  overdue: 'error',
} as const;

function TableDemo() {
  const { t } = useTranslation();

  return (
    <Table
      tblIsHoverable
      tblIsFramed
      aria-label={t('designSystem.demo.invoices')}
    >
      <Table.Head>
        <Table.Row>
          <Table.HeaderCell>{t('designSystem.demo.invoice')}</Table.HeaderCell>
          <Table.HeaderCell>{t('designSystem.demo.customer')}</Table.HeaderCell>
          <Table.HeaderCell>{t('designSystem.demo.status')}</Table.HeaderCell>
          <Table.HeaderCell tblAlign="end">
            {t('designSystem.demo.amount')}
          </Table.HeaderCell>
        </Table.Row>
      </Table.Head>
      <Table.Body>
        {INVOICES.map((invoice, index) => (
          <Table.Row key={invoice.id} tblIsSelected={index === 1}>
            <Table.HeaderCell scope="row">{invoice.id}</Table.HeaderCell>
            <Table.Cell>{invoice.customer}</Table.Cell>
            <Table.Cell>
              <Badge
                srfTheme={STATUS_TONE[invoice.status]}
                srfVariant="soft"
                bdgSize="sm"
              >
                {t(`designSystem.demo.statuses.${invoice.status}`)}
              </Badge>
            </Table.Cell>
            <Table.Cell tblAlign="end">{invoice.amount}</Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table>
  );
}

const PEOPLE = [
  'Olena Kovalenko',
  'Taras Shevchuk',
  'Iryna Melnyk',
  'Andrii Bondar',
  'Sofia Lysenko',
];

function AvatarsDemo() {
  return (
    <Stack layGapSize="base">
      <Cluster layGapSize="sm" layAlign="center">
        {SIZES.map((size, index) => (
          <Avatar
            key={size}
            avtName={PEOPLE[index]}
            avtSize={size}
            avtTone={TONES[index]}
          />
        ))}
        <Avatar avtName={PEOPLE[0]} avtShape="square" />
      </Cluster>
      <Cluster layGapSize="base" layAlign="center">
        <AvatarGroup aria-label="Team" avtSize="sm" avtMax={3}>
          {PEOPLE.map((person) => (
            <Avatar key={person} avtName={person} />
          ))}
        </AvatarGroup>
        {(['outlined', 'soft', 'solid'] as const).map((variant) => (
          <IconTile key={variant} ictVariant={variant}>
            <SparkIcon />
          </IconTile>
        ))}
        <IconTile ictShape="circle" ictTheme="tertiary" ictVariant="soft">
          <SparkIcon />
        </IconTile>
      </Cluster>
    </Stack>
  );
}

export {
  AlertsDemo,
  AvatarsDemo,
  BadgesDemo,
  ButtonsDemo,
  CardsDemo,
  ChoicesDemo,
  InputsDemo,
  ProgressDemo,
  SegmentedAndSliderDemo,
  TableDemo,
  TextDemo,
};
