import { useTranslation } from '@mainset/docs-kit';
import { Button, SelectionBar } from '@mainset/react/components';
import { Table } from '@mainset/react/elements';
import { useRowSelection } from '@mainset/react/hooks';
import React from 'react';

const PROJECTS = [
  { name: 'Storefront', owner: 'Olena Kovalenko' },
  { name: 'Billing', owner: 'Taras Shevchuk' },
  { name: 'Newsletter', owner: 'Iryna Melnyk' },
  { name: 'Status page', owner: 'Andrii Bondar' },
] as const;

const PROJECT_NAMES = PROJECTS.map(({ name }) => name);

function SelectionDemo() {
  const { t } = useTranslation();
  const selection = useRowSelection({ ids: PROJECT_NAMES });

  return (
    <div>
      <Table
        tblIsFramed
        tblIsHoverable
        aria-label={t('designSystem.demo.projects')}
      >
        <Table.Head>
          <Table.Row>
            <Table.SelectionHeaderCell
              tblLabel={t('designSystem.demo.selectAll')}
              tblIsChecked={selection.isAllSelected}
              tblIsIndeterminate={selection.isSomeSelected}
              tblOnCheckedChange={selection.toggleAll}
            />
            <Table.HeaderCell>
              {t('designSystem.demo.project')}
            </Table.HeaderCell>
            <Table.HeaderCell>{t('designSystem.demo.owner')}</Table.HeaderCell>
          </Table.Row>
        </Table.Head>
        <Table.Body>
          {PROJECTS.map(({ name, owner }) => (
            <Table.Row key={name} tblIsSelected={selection.isSelected(name)}>
              <Table.SelectionCell
                tblLabel={t('designSystem.demo.select', { name })}
                tblIsChecked={selection.isSelected(name)}
                tblOnCheckedChange={(_isChecked, isShiftKey) =>
                  selection.toggle(name, isShiftKey)
                }
              />
              <Table.HeaderCell scope="row">{name}</Table.HeaderCell>
              <Table.Cell>{owner}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
      <SelectionBar
        slbCount={selection.selectedIds.length}
        slbGetLabel={(count) => t('designSystem.demo.selected', { count })}
        slbOnClear={selection.clear}
        slbClearLabel={t('designSystem.demo.clearSelection')}
      >
        <Button btnSize="sm">{t('designSystem.demo.archive')}</Button>
        <Button btnSize="sm" srfTheme="error">
          {t('designSystem.demo.delete')}
        </Button>
      </SelectionBar>
    </div>
  );
}

export { SelectionDemo };
