import { useTranslation } from '@mainset/docs-kit';
import {
  Accordion,
  Breadcrumb,
  Button,
  ConfirmDialog,
  CopyButton,
  CopyField,
  Dialog,
  Disclosure,
  Drawer,
  Field,
  Menu,
  NavList,
  Pagination,
  Popover,
  SVGIcon,
  Steps,
  Tabs,
  Tooltip,
} from '@mainset/react/components';
import { useToast } from '@mainset/react/containers';
import {
  CardBasic,
  Cluster,
  Input,
  Stack,
  TextSection,
} from '@mainset/react/elements';
import React from 'react';

import {
  BELL_SVG,
  FOLDER_SVG,
  HEART_SVG,
  SETTINGS_SVG,
  SPARK_SVG,
  SparkIcon,
} from './icons';

function TabsDemo() {
  const { t } = useTranslation();

  return (
    <Tabs tbsDefaultId="profile">
      <Tabs.List aria-label={t('designSystem.demo.account')}>
        <Tabs.Trigger tbsId="profile">
          {t('designSystem.demo.profile')}
        </Tabs.Trigger>
        <Tabs.Trigger tbsId="billing">
          {t('designSystem.demo.billing')}
        </Tabs.Trigger>
        <Tabs.Trigger tbsId="team">{t('designSystem.demo.team')}</Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content tbsId="profile">
        <TextSection txtAs="p" txtSize="base" txtColor="muted">
          {t('designSystem.demo.profileText')}
        </TextSection>
      </Tabs.Content>
      <Tabs.Content tbsId="billing">
        <TextSection txtAs="p" txtSize="base" txtColor="muted">
          {t('designSystem.demo.billingText')}
        </TextSection>
      </Tabs.Content>
      <Tabs.Content tbsId="team">
        <TextSection txtAs="p" txtSize="base" txtColor="muted">
          {t('designSystem.demo.teamText')}
        </TextSection>
      </Tabs.Content>
    </Tabs>
  );
}

function AccordionDemo() {
  const { t } = useTranslation();

  return (
    <CardBasic crdIsFlush>
      <Accordion accDefaultOpenIds={['shipping']} accHeadingAs="h4">
        {(['shipping', 'returns', 'warranty'] as const).map((id) => (
          <Accordion.Item key={id} accId={id}>
            <Accordion.Trigger>
              {t(`designSystem.demo.faq.${id}`)}
            </Accordion.Trigger>
            <Accordion.Panel>
              <TextSection txtAs="p" txtSize="base" txtColor="muted">
                {t(`designSystem.demo.faq.${id}Text`)}
              </TextSection>
            </Accordion.Panel>
          </Accordion.Item>
        ))}
      </Accordion>
    </CardBasic>
  );
}

function DisclosureDemo() {
  const { t } = useTranslation();

  return (
    <Disclosure dscSummary={t('designSystem.demo.faq.shipping')}>
      <TextSection txtAs="p" txtSize="base" txtColor="muted">
        {t('designSystem.demo.faq.shippingText')}
      </TextSection>
    </Disclosure>
  );
}

function OverlaysDemo() {
  const { t } = useTranslation();
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = React.useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = React.useState(false);
  const [isDeleting, setIsDeleting] = React.useState(false);

  // NOTE: a stand-in for the real action: the dialog spins, then closes.
  const deleteProject = () => {
    setIsDeleting(true);
    window.setTimeout(() => {
      setIsDeleting(false);
      setIsConfirmOpen(false);
    }, 1200);
  };

  return (
    <Cluster layGapSize="sm">
      <Menu>
        <Menu.Trigger>
          <Button srfVariant="outlined" srfTheme="base">
            {t('designSystem.demo.actions')}
          </Button>
        </Menu.Trigger>
        <Menu.List>
          <Menu.Item>{t('designSystem.demo.rename')}</Menu.Item>
          <Menu.Item>{t('designSystem.demo.duplicate')}</Menu.Item>
          <Menu.Separator />
          <Menu.Group mnuLabel={t('designSystem.demo.dangerZone')}>
            <Menu.Item mnuTone="error">
              {t('designSystem.demo.delete')}
            </Menu.Item>
          </Menu.Group>
        </Menu.List>
      </Menu>

      <Popover popPlacement="bottom" popAlign="start">
        <Popover.Trigger>
          <Button srfVariant="outlined" srfTheme="base">
            {t('designSystem.demo.filters')}
          </Button>
        </Popover.Trigger>
        <Popover.Content aria-label={t('designSystem.demo.filters')}>
          <Stack layGapSize="sm">
            <TextSection txtWeight="semibold">
              {t('designSystem.demo.filters')}
            </TextSection>
            <TextSection txtSize="sm" txtColor="muted">
              {t('designSystem.demo.popoverText')}
            </TextSection>
          </Stack>
        </Popover.Content>
      </Popover>

      <Tooltip tipContent={t('designSystem.demo.favorite')}>
        <Button
          btnIsIcon
          srfVariant="outlined"
          srfTheme="base"
          aria-label={t('designSystem.demo.favorite')}
        >
          <SparkIcon />
        </Button>
      </Tooltip>

      <Button srfVariant="soft" onClick={() => setIsDialogOpen(true)}>
        {t('designSystem.demo.openDialog')}
      </Button>
      <Button srfVariant="soft" onClick={() => setIsDrawerOpen(true)}>
        {t('designSystem.demo.openDrawer')}
      </Button>
      <Button
        srfVariant="soft"
        srfTheme="error"
        onClick={() => setIsConfirmOpen(true)}
      >
        {t('designSystem.demo.openConfirm')}
      </Button>

      <ConfirmDialog
        cfmIsOpen={isConfirmOpen}
        cfmTitle={t('designSystem.demo.confirmTitle')}
        cfmConfirmLabel={t('designSystem.demo.delete')}
        cfmCancelLabel={t('designSystem.demo.cancel')}
        cfmTypeToConfirm="mainset"
        cfmTypeToConfirmLabel={t('designSystem.demo.typeToConfirm', {
          name: 'mainset',
        })}
        cfmIsPending={isDeleting}
        cfmOnConfirm={deleteProject}
        cfmOnCancel={() => setIsConfirmOpen(false)}
      >
        {t('designSystem.demo.confirmText')}
      </ConfirmDialog>

      <Dialog
        dlgIsOpen={isDialogOpen}
        dlgOnOpenChange={setIsDialogOpen}
        dlgRole="alertdialog"
        dlgSize="sm"
      >
        <Dialog.Header>
          <Dialog.Title>{t('designSystem.demo.dialogTitle')}</Dialog.Title>
        </Dialog.Header>
        <Dialog.Body>{t('designSystem.demo.dialogText')}</Dialog.Body>
        <Dialog.Footer>
          <Button onClick={() => setIsDialogOpen(false)}>
            {t('designSystem.demo.cancel')}
          </Button>
          <Button
            srfTheme="error"
            srfVariant="solid"
            onClick={() => setIsDialogOpen(false)}
          >
            {t('designSystem.demo.delete')}
          </Button>
        </Dialog.Footer>
      </Dialog>

      <Drawer
        drwIsOpen={isDrawerOpen}
        drwOnOpenChange={setIsDrawerOpen}
        drwSize="sm"
      >
        <Drawer.Header>
          <Drawer.Title>{t('designSystem.demo.drawerTitle')}</Drawer.Title>
          <Drawer.CloseButton />
        </Drawer.Header>
        <Drawer.Body>
          <Stack layGapSize="base">
            <Field fldLabel={t('designSystem.demo.workspace')}>
              <Input defaultValue="mainset" />
            </Field>
          </Stack>
        </Drawer.Body>
        <Drawer.Footer>
          <Button srfVariant="solid" onClick={() => setIsDrawerOpen(false)}>
            {t('designSystem.demo.save')}
          </Button>
        </Drawer.Footer>
      </Drawer>
    </Cluster>
  );
}

function ToastDemo() {
  const { t } = useTranslation();
  const { toast } = useToast();

  return (
    <Cluster layGapSize="sm">
      <Button
        srfVariant="soft"
        srfTheme="success"
        onClick={() =>
          toast({ tstTitle: t('designSystem.demo.saved'), srfTheme: 'success' })
        }
      >
        {t('designSystem.tones.success')}
      </Button>
      <Button
        srfVariant="soft"
        srfTheme="error"
        onClick={() =>
          toast({
            tstTitle: t('designSystem.demo.alertError'),
            tstDescription: t('designSystem.demo.alertErrorText'),
            srfTheme: 'error',
          })
        }
      >
        {t('designSystem.tones.error')}
      </Button>
      <Button
        srfVariant="soft"
        srfTheme="base"
        onClick={() =>
          toast({
            tstTitle: t('designSystem.demo.archived'),
            tstAction: {
              label: t('designSystem.demo.undo'),
              onClick() {},
            },
          })
        }
      >
        {t('designSystem.tones.base')}
      </Button>
    </Cluster>
  );
}

function NavigationDemo() {
  const { t } = useTranslation();
  const [page, setPage] = React.useState(4);
  const [step, setStep] = React.useState(2);

  return (
    <Stack layGapSize="lg">
      <Stack layGapSize="sm">
        <Steps
          stpCurrent={step}
          stpCompletedLabel={t('designSystem.demo.completed')}
          aria-label={t('designSystem.demo.setup')}
        >
          <Steps.Item>{t('designSystem.demo.stepName')}</Steps.Item>
          <Steps.Item>{t('designSystem.demo.stepWorkspace')}</Steps.Item>
          <Steps.Item>{t('designSystem.demo.stepApp')}</Steps.Item>
        </Steps>
        <Cluster layGapSize="sm">
          <Button
            srfVariant="outlined"
            srfTheme="base"
            btnSize="sm"
            disabled={step === 1}
            onClick={() => setStep(step - 1)}
          >
            {t('designSystem.demo.back')}
          </Button>
          <Button
            srfVariant="soft"
            btnSize="sm"
            disabled={step === 4}
            onClick={() => setStep(step + 1)}
          >
            {t('designSystem.demo.next')}
          </Button>
        </Cluster>
      </Stack>
      <Breadcrumb>
        <Breadcrumb.Item href="#navigation">
          {t('designSystem.demo.home')}
        </Breadcrumb.Item>
        <Breadcrumb.Item href="#navigation">
          {t('designSystem.demo.projects')}
        </Breadcrumb.Item>
        <Breadcrumb.Item brcIsCurrent>mainset</Breadcrumb.Item>
      </Breadcrumb>
      <Pagination pgnPage={page} pgnPageCount={12} pgnOnPageChange={setPage} />
      <nav aria-label={t('designSystem.demo.projects')} className="dsp-narrow">
        <NavList>
          <NavList.Item>
            <NavList.Link href="#navigation" aria-current="page">
              {t('designSystem.demo.overview')}
            </NavList.Link>
          </NavList.Item>
          <NavList.Item>
            <NavList.Link href="#navigation">
              {t('designSystem.demo.team')}
            </NavList.Link>
          </NavList.Item>
          <NavList.Item>
            <NavList.Group navLabel={t('designSystem.demo.settings')} open>
              <NavList>
                <NavList.Item>
                  <NavList.Link href="#navigation">
                    {t('designSystem.demo.profile')}
                  </NavList.Link>
                </NavList.Item>
                <NavList.Item>
                  <NavList.Link href="#navigation">
                    {t('designSystem.demo.billing')}
                  </NavList.Link>
                </NavList.Item>
              </NavList>
            </NavList.Group>
          </NavList.Item>
        </NavList>
      </nav>
    </Stack>
  );
}

function CopyDemo() {
  const { t } = useTranslation();
  const labels = {
    cpyCopiedLabel: t('designSystem.demo.copied'),
    cpyFailedLabel: t('designSystem.demo.copyFailed'),
  };

  return (
    <Stack layGapSize="lg" className="dsp-narrow">
      <Cluster layGapSize="sm">
        <CopyButton
          cpyText="ms_sk_example"
          cpyLabel={t('designSystem.demo.copyKey')}
          srfVariant="outlined"
          srfTheme="base"
          {...labels}
        />
        <CopyButton
          cpyText="ms_sk_example"
          cpyLabel={t('designSystem.demo.copyKey')}
          btnIsIcon
          srfVariant="outlined"
          srfTheme="base"
          {...labels}
        />
      </Cluster>
      <CopyField
        cpfLabel={t('designSystem.demo.appId')}
        cpfValue="hap_3k9w2m7q4x1z"
        cpfHint={t('designSystem.demo.appIdHint')}
        cpyLabel={t('designSystem.demo.copyAppId')}
        {...labels}
      />
    </Stack>
  );
}

const ICONS = [SPARK_SVG, HEART_SVG, BELL_SVG, FOLDER_SVG, SETTINGS_SVG];
const ICON_TONES = [
  'primary',
  'tertiary',
  'success',
  'error',
  'muted',
] as const;

function SVGIconDemo() {
  return (
    <Stack layGapSize="base">
      <Cluster layGapSize="base" layAlign="center">
        {ICONS.map((svg, index) => (
          <SVGIcon
            key={svg}
            svgSource={svg}
            txtSize="xl"
            txtColor={ICON_TONES[index]}
            aria-hidden="true"
          />
        ))}
      </Cluster>
      <Cluster layGapSize="base" layAlign="center">
        {(['sm', 'base', 'lg', 'xl', 'xxl'] as const).map((size) => (
          <SVGIcon
            key={size}
            svgSource={SPARK_SVG}
            txtSize={size}
            aria-hidden="true"
          />
        ))}
      </Cluster>
    </Stack>
  );
}

export {
  AccordionDemo,
  CopyDemo,
  DisclosureDemo,
  NavigationDemo,
  OverlaysDemo,
  SVGIconDemo,
  TabsDemo,
  ToastDemo,
};
