import { useDocs, useTranslation } from '@mainset/docs-kit';
import type { FileUploadRejection } from '@mainset/react/components';
import {
  Combobox,
  DatePicker,
  Field,
  FileUpload,
  NumberInput,
  OneTimeCodeInput,
} from '@mainset/react/components';
import { Grid, Stack } from '@mainset/react/elements';
import React from 'react';

const PERIODS = [
  { id: 'month', start: '2027-01-01', end: '2027-01-31' },
  { id: 'quarter', start: '2027-01-01', end: '2027-03-31' },
  { id: 'year', start: '2027-01-01', end: '2027-12-31' },
] as const;

function NumbersAndDatesDemo() {
  const { t } = useTranslation();
  const { locale } = useDocs();

  const numberLabels = {
    nmbLocale: locale,
    nmbDecrementLabel: t('designSystem.demo.decrease'),
    nmbIncrementLabel: t('designSystem.demo.increase'),
  };
  const dateLabels = {
    choose: t('designSystem.demo.dates.choose'),
    previousMonth: t('designSystem.demo.dates.previousMonth'),
    nextMonth: t('designSystem.demo.dates.nextMonth'),
    presets: t('designSystem.demo.dates.presets'),
    invalid: t('designSystem.demo.dates.invalid'),
    unavailable: t('designSystem.demo.dates.unavailable'),
    day: t('designSystem.demo.dates.day'),
    month: t('designSystem.demo.dates.month'),
    year: t('designSystem.demo.dates.year'),
  };

  return (
    <Grid grdColumns={{ base: 1, md: 2 }} layGapSize="base">
      <Field
        fldLabel={t('designSystem.demo.seats')}
        fldHint={t('designSystem.demo.seatsHint')}
      >
        <NumberInput
          nmbDefaultValue={8}
          nmbMin={1}
          nmbMax={25}
          {...numberLabels}
        />
      </Field>
      <Field fldLabel={t('designSystem.demo.budget')}>
        <NumberInput
          nmbDefaultValue={1250}
          nmbMin={0}
          nmbStep={50}
          nmbFormatOptions={{ style: 'currency', currency: 'EUR' }}
          {...numberLabels}
        />
      </Field>
      <Field fldLabel={t('designSystem.demo.dueDate')}>
        <DatePicker
          dtpLocale={locale}
          dtpDefaultValue="2027-01-14"
          dtpLabels={dateLabels}
        />
      </Field>
      <Field fldLabel={t('designSystem.demo.period')}>
        <DatePicker
          dtpMode="range"
          dtpLocale={locale}
          dtpDefaultValue={{ start: '2027-01-01', end: '2027-01-31' }}
          dtpPresets={PERIODS.map(({ id, start, end }) => ({
            label: t(`designSystem.demo.periods.${id}`),
            value: { start, end },
          }))}
          dtpLabels={dateLabels}
        />
      </Field>
      <Field
        fldLabel={t('designSystem.demo.code')}
        fldHint={t('designSystem.demo.codeHint')}
      >
        <OneTimeCodeInput otcIsSplit />
      </Field>
    </Grid>
  );
}

const TIME_ZONES = [
  { value: 'Europe/Kyiv', id: 'kyiv', offset: 'UTC+2', group: 'europe' },
  { value: 'Europe/Warsaw', id: 'warsaw', offset: 'UTC+1', group: 'europe' },
  { value: 'Europe/Lisbon', id: 'lisbon', offset: 'UTC+0', group: 'europe' },
  {
    value: 'America/New_York',
    id: 'newYork',
    offset: 'UTC−5',
    group: 'america',
  },
  {
    value: 'America/Vancouver',
    id: 'vancouver',
    offset: 'UTC−8',
    group: 'america',
  },
] as const;

const MEMBERS = [
  { value: 'olena', label: 'Olena Kovalenko' },
  { value: 'taras', label: 'Taras Shevchuk' },
  { value: 'iryna', label: 'Iryna Melnyk' },
  { value: 'andrii', label: 'Andrii Bondar' },
  { value: 'sofia', label: 'Sofia Lysenko' },
];

function ComboboxDemo() {
  const { t } = useTranslation();

  const timeZones = React.useMemo(
    () =>
      TIME_ZONES.map(({ value, id, offset, group }) => ({
        value,
        label: t(`designSystem.demo.cities.${id}`),
        description: offset,
        group: t(`designSystem.demo.continents.${group}`),
      })),
    [t],
  );
  const labels = {
    cmbEmptyLabel: t('designSystem.demo.noResults'),
    cmbClearLabel: t('designSystem.demo.clear'),
    cmbRemoveLabel: t('designSystem.demo.remove'),
    cmbGetResultsLabel: (count: number) =>
      t('designSystem.demo.results', { count }),
  };

  return (
    <Grid grdColumns={{ base: 1, md: 2 }} layGapSize="base">
      <Field fldLabel={t('designSystem.demo.timeZone')}>
        <Combobox
          cmbOptions={timeZones}
          cmbDefaultValue="Europe/Kyiv"
          cmbIsClearable
          {...labels}
        />
      </Field>
      <Field
        fldLabel={t('designSystem.demo.notify')}
        fldHint={t('designSystem.demo.notifyHint')}
      >
        <Combobox
          cmbIsMultiple
          cmbOptions={MEMBERS}
          cmbDefaultValue={['olena', 'iryna']}
          {...labels}
        />
      </Field>
    </Grid>
  );
}

interface DemoFile {
  id: string;
  name: string;
  size: number;
  progress?: number;
  hasFailed?: boolean;
}

const FILES: DemoFile[] = [
  { id: 'photos', name: 'photos.zip', size: 48_200_000, progress: 64 },
  { id: 'clients', name: 'clients.csv', size: 12_400 },
  { id: 'contract', name: 'contract.pdf', size: 3_140_000, hasFailed: true },
];

const FILE__MAX_SIZE = 50_000_000;

function FileUploadDemo() {
  const { t } = useTranslation();
  const { locale } = useDocs();
  const [files, setFiles] = React.useState(FILES);
  const [rejection, setRejection] = React.useState<FileUploadRejection>();
  const label = t('designSystem.demo.files');

  // NOTE: nothing leaves the browser: the list keeps a file's name and size, not the file
  const addFiles = (added: File[]) => {
    setRejection(undefined);
    setFiles((current) => [
      ...current,
      ...added.map(({ name, size }) => ({
        id: `${name}-${size}-${Date.now()}`,
        name,
        size,
      })),
    ]);
  };

  return (
    <Stack layGapSize="sm">
      <Field
        fldLabel={label}
        fldError={
          rejection &&
          t('designSystem.demo.fileTooLarge', { name: rejection.file.name })
        }
      >
        <FileUpload
          multiple
          fluTitle={t('designSystem.demo.filesTitle')}
          fluHint={t('designSystem.demo.filesHint')}
          fluMaxSize={FILE__MAX_SIZE}
          fluOnFilesAdd={addFiles}
          fluOnFilesReject={([first]) => setRejection(first)}
        />
      </Field>
      <FileUpload.List aria-label={label}>
        {files.map((file) => (
          <FileUpload.Item
            key={file.id}
            fluName={file.name}
            fluSize={file.size}
            fluProgress={file.progress}
            fluError={
              file.hasFailed ? t('designSystem.demo.fileFailed') : undefined
            }
            fluLocale={locale}
            fluRemoveLabel={t('designSystem.demo.remove')}
            fluOnRemove={() =>
              setFiles((current) => current.filter(({ id }) => id !== file.id))
            }
          />
        ))}
      </FileUpload.List>
    </Stack>
  );
}

export { ComboboxDemo, FileUploadDemo, NumbersAndDatesDemo };
