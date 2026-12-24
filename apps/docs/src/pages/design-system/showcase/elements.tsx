import { useDocs, useTranslation } from '@mainset/docs-kit';
import {
  Alert,
  Avatar,
  AvatarGroup,
  Button,
  ButtonGroup,
  EmptyState,
  Field,
  Fieldset,
  InputGroup,
  Menu,
  Meter,
  RadioCard,
  SegmentedControl,
  Stat,
  Tag,
  Timeline,
} from '@mainset/react/components';
import {
  Badge,
  CardBasic,
  Checkbox,
  Cluster,
  Code,
  DescriptionList,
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

import {
  ArrowRightIcon,
  ChevronDownIcon,
  FolderIcon,
  SearchIcon,
  SparkIcon,
} from './icons';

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
      <Cluster layGapSize="sm" layAlign="center">
        <Button srfVariant="solid">{t('designSystem.demo.save')}</Button>
        <Button>{t('designSystem.demo.cancel')}</Button>
        <Button
          hvrIsGroup
          btnIconEnd={
            <ArrowRightIcon
              className={hoverRecipe({ hvrEffect: 'nudge-end' })}
            />
          }
        >
          {t('designSystem.demo.continue')}
        </Button>
        <Button srfTheme="error">{t('designSystem.demo.delete')}</Button>
        <Button btnIsPending>{t('designSystem.demo.saving')}</Button>
        <Button btnIsDisabled>{t('designSystem.demo.disabled')}</Button>
        <Button btnIsIcon aria-label={t('designSystem.demo.favorite')}>
          <SparkIcon />
        </Button>
      </Cluster>
      <Cluster layGapSize="sm">
        <Button>{t('designSystem.variants.plain')}</Button>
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
          <Button key={size} btnSize={size}>
            {size}
          </Button>
        ))}
      </Cluster>
      <Cluster layGapSize="sm">
        <ButtonGroup aria-label={t('designSystem.demo.actions')}>
          <Button>{t('designSystem.demo.rename')}</Button>
          <Button>{t('designSystem.demo.duplicate')}</Button>
        </ButtonGroup>
        <ButtonGroup aria-label={t('designSystem.demo.publish')}>
          <Button srfVariant="solid">{t('designSystem.demo.publish')}</Button>
          <Menu mnuAlign="end">
            <Menu.Trigger>
              <Button
                btnIsIcon
                srfVariant="solid"
                aria-label={t('designSystem.demo.publishMore')}
              >
                <ChevronDownIcon />
              </Button>
            </Menu.Trigger>
            <Menu.List>
              <Menu.Item>{t('designSystem.demo.publishLater')}</Menu.Item>
              <Menu.Item>{t('designSystem.demo.saveDraft')}</Menu.Item>
            </Menu.List>
          </Menu>
        </ButtonGroup>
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

const TAGS = ['design', 'remote', 'kyiv'] as const;

function BadgesDemo() {
  const { t } = useTranslation();
  const [tags, setTags] =
    React.useState<readonly (typeof TAGS)[number][]>(TAGS);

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
      <Cluster layGapSize="xs" layAlign="center">
        {tags.map((tag) => (
          <Tag
            key={tag}
            tagRemoveLabel={t('designSystem.demo.remove')}
            tagOnRemove={() => setTags(tags.filter((other) => other !== tag))}
          >
            {t(`designSystem.demo.tags.${tag}`)}
          </Tag>
        ))}
        {tags.length < TAGS.length && (
          <Button btnSize="xs" onClick={() => setTags(TAGS)}>
            {t('designSystem.demo.restore')}
          </Button>
        )}
      </Cluster>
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
      <Grid grdColumns={{ base: 1, md: 2 }} layGapSize="base">
        <Field fldLabel={t('designSystem.demo.search')}>
          <InputGroup
            ingStart={<SearchIcon />}
            ingClearLabel={t('designSystem.demo.clear')}
            ingOnClear={() => undefined}
          >
            <Input placeholder={t('designSystem.demo.searchHint')} />
          </InputGroup>
        </Field>
        <Field fldLabel={t('designSystem.demo.address')}>
          <InputGroup ingStart="https://" ingEnd=".kolvane.example">
            <Input defaultValue="shop" />
          </InputGroup>
        </Field>
      </Grid>
    </Stack>
  );
}

function ChoicesDemo() {
  const { t } = useTranslation();
  const name = React.useId();
  const cardName = React.useId();

  return (
    <Stack layGapSize="lg">
      <Grid grdColumns={{ base: 1, md: 3 }} layGapSize="base">
        <Stack layGapSize="sm">
          <Checkbox defaultChecked>
            {t('designSystem.demo.newsletter')}
          </Checkbox>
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
      <Fieldset
        fdsLegend={t('designSystem.demo.visibility')}
        fdsHint={t('designSystem.demo.visibilityHint')}
      >
        <Grid grdColumns={{ base: 1, md: 2 }} layGapSize="sm">
          <RadioCard
            name={cardName}
            value="team"
            defaultChecked
            rdcHint={t('designSystem.demo.visibilityTeamHint')}
          >
            {t('designSystem.demo.visibilityTeam')}
          </RadioCard>
          <RadioCard
            name={cardName}
            value="link"
            rdcHint={t('designSystem.demo.visibilityLinkHint')}
          >
            {t('designSystem.demo.visibilityLink')}
          </RadioCard>
        </Grid>
      </Fieldset>
    </Stack>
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
          <Button btnSize="sm">{t('designSystem.demo.retry')}</Button>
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

function EmptyStateDemo() {
  const { t } = useTranslation();

  return (
    <EmptyState
      empIcon={<FolderIcon />}
      empTitle={t('designSystem.demo.emptyTitle')}
      empActions={
        <Button srfVariant="solid">{t('designSystem.demo.newProject')}</Button>
      }
    >
      {t('designSystem.demo.emptyText')}
    </EmptyState>
  );
}

const EUR = { style: 'currency', currency: 'EUR' } as const;

function StatsDemo() {
  const { t } = useTranslation();
  const { locale } = useDocs();

  return (
    <Grid grdColumns={{ base: 1, md: 3 }} layGapSize="base">
      <CardBasic>
        <Stat
          sttLabel={t('designSystem.demo.revenue')}
          sttValue={18_420}
          sttLocale={locale}
          sttFormatOptions={{ ...EUR, maximumFractionDigits: 0 }}
          sttHint={t('designSystem.demo.revenueHint')}
          sttHintTone="success"
        />
      </CardBasic>
      <CardBasic>
        <Stat
          sttLabel={t('designSystem.demo.openInvoices')}
          sttValue={12}
          sttLocale={locale}
          sttHint={t('designSystem.demo.openInvoicesHint')}
        />
      </CardBasic>
      <CardBasic>
        <Stack layGapSize="sm">
          <Meter
            mtrLabel={t('designSystem.demo.seats')}
            mtrValue={18}
            mtrLimit={25}
            mtrLocale={locale}
          />
          <Meter
            mtrLabel={t('designSystem.demo.storage')}
            mtrValue={4.6}
            mtrLimit={5}
            mtrLocale={locale}
            mtrFormatOptions={{ style: 'unit', unit: 'gigabyte' }}
          />
        </Stack>
      </CardBasic>
    </Grid>
  );
}

const formatEuros = (amount: number, locale: string) =>
  new Intl.NumberFormat(locale, EUR).format(amount);

const INVOICES = [
  { id: 'INV-1042', customer: 'Studio Vlna', status: 'paid', amount: 1240 },
  {
    id: 'INV-1043',
    customer: 'Pekarnia Rano',
    status: 'pending',
    amount: 380.5,
  },
  { id: 'INV-1044', customer: 'Hafen & Söhne', status: 'overdue', amount: 92 },
] as const;

const STATUS_TONE = {
  paid: 'success',
  pending: 'warning',
  overdue: 'error',
} as const;

function TableDemo() {
  const { t } = useTranslation();
  const { locale } = useDocs();

  return (
    <Table
      tblIsHoverable
      tblIsFramed
      tblStackedBelow="sm"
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
            <Table.Cell tblLabel={t('designSystem.demo.customer')}>
              {invoice.customer}
            </Table.Cell>
            <Table.Cell tblLabel={t('designSystem.demo.status')}>
              <Badge
                srfTheme={STATUS_TONE[invoice.status]}
                srfVariant="soft"
                bdgSize="sm"
              >
                {t(`designSystem.demo.statuses.${invoice.status}`)}
              </Badge>
            </Table.Cell>
            <Table.Cell tblAlign="end" tblLabel={t('designSystem.demo.amount')}>
              {formatEuros(invoice.amount, locale)}
            </Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table>
  );
}

function DetailsDemo() {
  const { t } = useTranslation();

  return (
    <Grid grdColumns={{ base: 1, md: 2 }} layGapSize="lg">
      <DescriptionList dlsIsDivided>
        <DescriptionList.Item dlsTerm={t('designSystem.demo.customer')}>
          Studio Vlna
        </DescriptionList.Item>
        <DescriptionList.Item dlsTerm={t('designSystem.demo.status')}>
          <Badge srfTheme="success" srfVariant="soft" bdgSize="sm">
            {t('designSystem.demo.statuses.paid')}
          </Badge>
        </DescriptionList.Item>
        <DescriptionList.Item dlsTerm={t('designSystem.demo.reference')}>
          <Code>INV-1042</Code>
        </DescriptionList.Item>
      </DescriptionList>
      <Timeline aria-label={t('designSystem.demo.history')}>
        <Timeline.Item
          tmlTitle={t('designSystem.demo.statuses.paid')}
          tmlTone="success"
          tmlTime="09:12"
        >
          {t('designSystem.demo.paidText')}
        </Timeline.Item>
        <Timeline.Item
          tmlTitle={t('designSystem.demo.opened')}
          tmlTime="08:47"
        />
        <Timeline.Item tmlTitle={t('designSystem.demo.sent')} tmlTime="08:30" />
      </Timeline>
    </Grid>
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
  DetailsDemo,
  EmptyStateDemo,
  InputsDemo,
  ProgressDemo,
  SegmentedAndSliderDemo,
  StatsDemo,
  TableDemo,
  TextDemo,
};
