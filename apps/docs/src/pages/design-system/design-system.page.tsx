import type { DocsHeading } from '@mainset/docs-kit';
import {
  DOCS_MAIN__ID,
  DocsHead,
  DocsShell,
  DocsToc,
  DocsTocDisclosure,
  sectionPagePath,
  useDocs,
  useTranslation,
} from '@mainset/docs-kit';
import { Button, CloseButton, Drawer } from '@mainset/react/components';
import { useTheme } from '@mainset/react/containers';
import {
  CardBasic,
  Flex,
  HStack,
  Heading,
  Stack,
  Link as TextLink,
  TextSection,
} from '@mainset/react/elements';
import { useActiveSectionId } from '@mainset/react/hooks';
import React from 'react';
import { Link } from 'react-router';

import { ExportDialog, ThemeControls } from './ThemePanel';
import './design-system.scss';
import type { PlaygroundState } from './playground-theme';
import { DEFAULT_PLAYGROUND_STATE, toThemeOptions } from './playground-theme';
import {
  PageHeaderDemo,
  PricingDemo,
  SettingsSectionDemo,
  SignInDemo,
} from './showcase/blocks';
import {
  AccordionDemo,
  CodeBlockDemo,
  CommandPaletteDemo,
  ContextMenuDemo,
  CopyDemo,
  DisclosureDemo,
  NavigationDemo,
  OverlaysDemo,
  TabsDemo,
  ToastDemo,
} from './showcase/components';
import {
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
} from './showcase/elements';
import {
  ComboboxDemo,
  FileUploadDemo,
  NumbersAndDatesDemo,
} from './showcase/fields';
import {
  ColorsDemo,
  ElevationDemo,
  RadiusDemo,
  SpacingDemo,
  TypographyDemo,
} from './showcase/foundations';
import { SlidersIcon } from './showcase/icons';
import { SelectionDemo } from './showcase/selection';

// ========== What the page shows ==========

interface ShowcaseItem {
  /** The section's `id` (its anchor) and its texts' key, `designSystem.sections.{id}` */
  id: string;
  /** The ui-core docs page about it */
  docsPageKey?: string;
  Demo: React.ComponentType;
}

interface ShowcaseGroup {
  id: 'foundations' | 'elements' | 'components' | 'blocks';
  items: ShowcaseItem[];
}

const SHOWCASE: ShowcaseGroup[] = [
  {
    id: 'foundations',
    items: [
      { id: 'colors', docsPageKey: 'theming/tokens', Demo: ColorsDemo },
      {
        id: 'typography',
        docsPageKey: 'elements/typography/text',
        Demo: TypographyDemo,
      },
      { id: 'spacing', docsPageKey: 'theming/tokens', Demo: SpacingDemo },
      { id: 'radius', docsPageKey: 'theming/tokens', Demo: RadiusDemo },
      { id: 'elevation', docsPageKey: 'theming/tokens', Demo: ElevationDemo },
    ],
  },
  {
    id: 'elements',
    items: [
      {
        id: 'buttons',
        docsPageKey: 'elements/actions/button',
        Demo: ButtonsDemo,
      },
      {
        id: 'text-and-links',
        docsPageKey: 'elements/typography/link',
        Demo: TextDemo,
      },
      {
        id: 'badges',
        docsPageKey: 'elements/data-display/badge',
        Demo: BadgesDemo,
      },
      { id: 'inputs', docsPageKey: 'elements/forms/field', Demo: InputsDemo },
      {
        id: 'choices',
        docsPageKey: 'elements/forms/choice',
        Demo: ChoicesDemo,
      },
      {
        id: 'segmented-control-and-slider',
        docsPageKey: 'elements/forms/segmented-control',
        Demo: SegmentedAndSliderDemo,
      },
      {
        id: 'alerts',
        docsPageKey: 'elements/feedback/alert',
        Demo: AlertsDemo,
      },
      { id: 'cards', docsPageKey: 'elements/layout/card', Demo: CardsDemo },
      {
        id: 'stats',
        docsPageKey: 'elements/data-display/stat',
        Demo: StatsDemo,
      },
      {
        id: 'progress',
        docsPageKey: 'elements/data-display/progress',
        Demo: ProgressDemo,
      },
      {
        id: 'table',
        docsPageKey: 'elements/data-display/table',
        Demo: TableDemo,
      },
      {
        id: 'details',
        docsPageKey: 'elements/data-display/description-list',
        Demo: DetailsDemo,
      },
      {
        id: 'empty-state',
        docsPageKey: 'elements/data-display/empty-state',
        Demo: EmptyStateDemo,
      },
      {
        id: 'avatars',
        docsPageKey: 'elements/data-display/avatar',
        Demo: AvatarsDemo,
      },
    ],
  },
  {
    id: 'components',
    items: [
      {
        id: 'numbers-and-dates',
        docsPageKey: 'elements/forms/date-picker',
        Demo: NumbersAndDatesDemo,
      },
      {
        id: 'combobox',
        docsPageKey: 'elements/forms/combobox',
        Demo: ComboboxDemo,
      },
      {
        id: 'file-upload',
        docsPageKey: 'elements/forms/file-upload',
        Demo: FileUploadDemo,
      },
      {
        id: 'selection',
        docsPageKey: 'elements/data-display/selection-bar',
        Demo: SelectionDemo,
      },
      { id: 'tabs', docsPageKey: 'elements/disclosure/tabs', Demo: TabsDemo },
      {
        id: 'accordion',
        docsPageKey: 'elements/disclosure/accordion',
        Demo: AccordionDemo,
      },
      {
        id: 'disclosure',
        docsPageKey: 'elements/disclosure/details',
        Demo: DisclosureDemo,
      },
      {
        id: 'overlays',
        docsPageKey: 'elements/overlays/dialog',
        Demo: OverlaysDemo,
      },
      {
        id: 'context-menu',
        docsPageKey: 'elements/overlays/menu',
        Demo: ContextMenuDemo,
      },
      {
        id: 'command-palette',
        docsPageKey: 'elements/overlays/command-palette',
        Demo: CommandPaletteDemo,
      },
      { id: 'toasts', Demo: ToastDemo },
      {
        id: 'code-block',
        docsPageKey: 'elements/typography/code-block',
        Demo: CodeBlockDemo,
      },
      { id: 'copy', Demo: CopyDemo },
      {
        id: 'navigation',
        docsPageKey: 'elements/navigation/pagination',
        Demo: NavigationDemo,
      },
    ],
  },
  {
    id: 'blocks',
    items: [
      {
        id: 'page-header',
        docsPageKey: 'blocks/page-header',
        Demo: PageHeaderDemo,
      },
      {
        id: 'settings-section',
        docsPageKey: 'blocks/settings-section',
        Demo: SettingsSectionDemo,
      },
      { id: 'sign-in', docsPageKey: 'blocks/sign-in', Demo: SignInDemo },
      { id: 'pricing', docsPageKey: 'blocks/pricing', Demo: PricingDemo },
    ],
  },
];

// ========== The playground's state ==========

// NOTE: the settings survive a visit to another docs page in the same tab (the theme does too,
// it lives in the app's `MainSetProvider`), not a reload. Only the browser ever changes it.
let lastPlaygroundState = DEFAULT_PLAYGROUND_STATE;

function useMediaQuery(query: string): boolean {
  return React.useSyncExternalStore(
    (onChange) => {
      const mediaQueryList = window.matchMedia(query);

      mediaQueryList.addEventListener('change', onChange);

      return () => mediaQueryList.removeEventListener('change', onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

// NOTE: a color picker fires on every move, and each theme re-derives the tones and restyles the
// whole page. So a change is applied once the input pauses (debounce), and at least every
// `MAX_WAIT` while it keeps changing, so the page still follows a drag
const THEME_APPLY__DEBOUNCE_MS = 120;
const THEME_APPLY__MAX_WAIT_MS = 300;

/**
 * The settings, applied to the whole page as the app's runtime theme. The panel shows a change
 * at once; the page gets it debounced.
 */
function usePlayground() {
  const { setTheme } = useTheme();
  const [state, setState] = React.useState<PlaygroundState>(
    () => lastPlaygroundState,
  );
  const isReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const lastAppliedAtRef = React.useRef(0);

  React.useEffect(() => {
    lastPlaygroundState = state;

    const sinceLastApplied = Date.now() - lastAppliedAtRef.current;
    const timeout = window.setTimeout(
      () => {
        lastAppliedAtRef.current = Date.now();
        setTheme(toThemeOptions(state, { isReducedMotion }));
      },
      Math.max(
        0,
        Math.min(
          THEME_APPLY__DEBOUNCE_MS,
          THEME_APPLY__MAX_WAIT_MS - sinceLastApplied,
        ),
      ),
    );

    return () => window.clearTimeout(timeout);
  }, [state, isReducedMotion, setTheme]);

  return { state, setState, isReducedMotion };
}

// ========== Page parts ==========

/** A link to a page of the ui-core docs, in the current locale */
function UiCoreDocsLink({
  pageKey,
  children,
  ...props
}: {
  pageKey: string;
  children: React.ReactNode;
} & Omit<React.ComponentProps<typeof TextLink>, 'lnkAs' | 'to'>) {
  const { site, locale } = useDocs();
  const uiCore = site.sections.find((section) => section.id === 'ui-core');

  if (!uiCore) return <>{children}</>;

  return (
    <TextLink
      lnkAs={Link}
      to={sectionPagePath(site, uiCore, locale, pageKey)}
      {...props}
    >
      {children}
    </TextLink>
  );
}

function ShowcaseSection({ id, docsPageKey, Demo }: ShowcaseItem) {
  const { t } = useTranslation();

  return (
    <Stack stkAs="section" aria-labelledby={id} layGapSize="sm">
      <HStack layJustify="space-between" layGapSize="sm" layAlign="baseline">
        <Heading hAs="h3" id={id} txtSize="lg">
          {t(`designSystem.sections.${id}.title`)}
        </Heading>
        {docsPageKey && (
          <UiCoreDocsLink
            pageKey={docsPageKey}
            lnkUnderline="hover"
            txtSize="sm"
          >
            {t('designSystem.docsLink')}
          </UiCoreDocsLink>
        )}
      </HStack>
      <TextSection txtAs="p" txtSize="base" txtColor="muted" txtWrap="pretty">
        {t(`designSystem.sections.${id}.description`)}
      </TextSection>
      <CardBasic className="dsp-preview">
        <Demo />
      </CardBasic>
    </Stack>
  );
}

function PanelActions({
  onReset,
  onExport,
}: {
  onReset: () => void;
  onExport: () => void;
}) {
  const { t } = useTranslation();

  return (
    <HStack layGapSize="sm" layJustify="flex-end">
      <Button srfVariant="ghost" srfTheme="base" onClick={onReset}>
        {t('designSystem.panel.reset')}
      </Button>
      <Button srfVariant="solid" onClick={onExport}>
        {t('designSystem.panel.export')}
      </Button>
    </HStack>
  );
}

/**
 * `/{lang}/docs/ui-core/design-system`: every foundation, element and component on one page, and
 * a panel that re-themes the page live (`useTheme()`), then exports the theme as code.
 */
function DesignSystemPage() {
  const { t } = useTranslation();
  const { siteTitle } = useDocs();
  const { state, setState, isReducedMotion } = usePlayground();
  const [isPanelOpen, setIsPanelOpen] = React.useState(false);
  const [isExportOpen, setIsExportOpen] = React.useState(false);
  // NOTE: docked next to the page where there's room for both, else a drawer over it
  const isWide = useMediaQuery('(min-width: 75rem)');
  const isDocked = isPanelOpen && isWide;
  const panelRef = React.useRef<HTMLElement>(null);

  const headings = React.useMemo<DocsHeading[]>(
    () =>
      SHOWCASE.flatMap((group) => [
        {
          depth: 2,
          id: group.id,
          text: t(`designSystem.groups.${group.id}.title`),
        },
        ...group.items.map((item): DocsHeading => ({
          depth: 3,
          id: item.id,
          text: t(`designSystem.sections.${item.id}.title`),
        })),
      ]),
    [t],
  );
  const headingIds = React.useMemo(
    () => headings.map(({ id }) => id),
    [headings],
  );
  const activeHeadingId = useActiveSectionId(headingIds);

  React.useEffect(() => {
    if (isDocked) panelRef.current?.focus();
  }, [isDocked]);

  const reset = () => setState(DEFAULT_PLAYGROUND_STATE);
  const openExport = () => setIsExportOpen(true);
  const panelTitle = t('designSystem.panel.title');

  const toc = (
    <DocsToc
      headings={headings}
      activeHeadingId={activeHeadingId}
      label={t('designSystem.onThisPage')}
    />
  );

  return (
    <DocsShell navigation={toc}>
      <DocsHead
        title={`${t('designSystem.title')} | UI Core | ${siteTitle}`}
        description={t('designSystem.description')}
      />

      <div className="dsp-layout" data-panel={isDocked ? 'docked' : undefined}>
        <aside className="dsp-layout__toc">{toc}</aside>

        <main id={DOCS_MAIN__ID} className="dsp-layout__main" tabIndex={-1}>
          <DocsTocDisclosure
            headings={headings}
            activeHeadingId={activeHeadingId}
            label={t('designSystem.onThisPage')}
          />

          <Stack layGapSize="xl" className="dsp-content">
            <Stack stkAs="header" layGapSize="base">
              <Stack layGapSize="xs">
                <TextSection txtAs="p" txtVariant="overline" txtColor="primary">
                  UI Core
                </TextSection>
                <Heading hAs="h1" txtSize="display-sm" txtWrap="balance">
                  {t('designSystem.title')}
                </Heading>
                <TextSection
                  txtAs="p"
                  txtVariant="lead"
                  txtColor="muted"
                  txtWrap="pretty"
                >
                  {t('designSystem.lead')}
                </TextSection>
              </Stack>

              <CardBasic srfTheme="primary" srfVariant="soft">
                <Flex
                  flxDirection={{ base: 'column', md: 'row' }}
                  layJustify="space-between"
                  layAlign={{ base: 'flex-start', md: 'center' }}
                  layGapSize="base"
                >
                  <Stack layGapSize="xs">
                    <Heading hAs="h2" txtSize="base">
                      {t('designSystem.cta.title')}
                    </Heading>
                    <TextSection txtAs="p" txtSize="sm" txtWrap="pretty">
                      {t('designSystem.cta.text')}
                    </TextSection>
                  </Stack>
                  <Button
                    srfVariant="solid"
                    btnIconStart={<SlidersIcon />}
                    aria-expanded={isPanelOpen}
                    onClick={() => setIsPanelOpen(true)}
                  >
                    {t('designSystem.cta.button')}
                  </Button>
                </Flex>
              </CardBasic>
            </Stack>

            {SHOWCASE.map((group) => (
              <Stack
                key={group.id}
                stkAs="section"
                aria-labelledby={group.id}
                layGapSize="xl"
              >
                <Stack layGapSize="xs" className="dsp-group-header">
                  <Heading hAs="h2" id={group.id} txtSize="xl">
                    {t(`designSystem.groups.${group.id}.title`)}
                  </Heading>
                  <TextSection
                    txtAs="p"
                    txtSize="base"
                    txtColor="muted"
                    txtWrap="pretty"
                  >
                    {t(`designSystem.groups.${group.id}.description`)}
                  </TextSection>
                </Stack>
                {group.items.map((item) => (
                  <ShowcaseSection key={item.id} {...item} />
                ))}
              </Stack>
            ))}

            <TextSection txtAs="p" txtColor="muted" txtSize="sm">
              {t('designSystem.footer')}{' '}
              <UiCoreDocsLink pageKey="theming/live-theming">
                {t('designSystem.footerLink')}
              </UiCoreDocsLink>
            </TextSection>
          </Stack>
        </main>

        {isDocked && (
          <aside
            ref={panelRef}
            className="dsp-layout__panel"
            aria-label={panelTitle}
            tabIndex={-1}
          >
            <HStack layJustify="space-between" className="dsp-panel__header">
              <Heading hAs="h2" txtSize="base">
                {panelTitle}
              </Heading>
              <CloseButton
                aria-label={t('designSystem.panel.close')}
                onClick={() => setIsPanelOpen(false)}
              />
            </HStack>
            <div className="dsp-panel__body">
              <ThemeControls
                state={state}
                setState={setState}
                isReducedMotion={isReducedMotion}
              />
            </div>
            <div className="dsp-panel__footer">
              <PanelActions onReset={reset} onExport={openExport} />
            </div>
          </aside>
        )}
      </div>

      <Drawer
        drwIsOpen={isPanelOpen && !isWide}
        drwOnOpenChange={setIsPanelOpen}
        drwSize="sm"
      >
        <Drawer.Header>
          <Drawer.Title>{panelTitle}</Drawer.Title>
          <Drawer.CloseButton />
        </Drawer.Header>
        <Drawer.Body>
          <ThemeControls
            state={state}
            setState={setState}
            isReducedMotion={isReducedMotion}
          />
        </Drawer.Body>
        <Drawer.Footer>
          <PanelActions onReset={reset} onExport={openExport} />
        </Drawer.Footer>
      </Drawer>

      {!isPanelOpen && (
        <Button
          srfVariant="solid"
          btnIconStart={<SlidersIcon />}
          className="dsp-customize-button"
          aria-expanded={false}
          onClick={() => setIsPanelOpen(true)}
        >
          {t('designSystem.cta.button')}
        </Button>
      )}

      <ExportDialog
        state={state}
        isOpen={isExportOpen}
        onOpenChange={setIsExportOpen}
      />
    </DocsShell>
  );
}

export { DesignSystemPage };
