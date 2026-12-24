import { useTranslation } from '@mainset/docs-kit';
import {
  Accordion,
  Alert,
  Button,
  CodeBlock,
  Dialog,
  Disclosure,
  Field,
  Fieldset,
  SegmentedControl,
  Tabs,
} from '@mainset/react/components';
import { useTheme } from '@mainset/react/containers';
import {
  Badge,
  Cluster,
  HStack,
  Heading,
  Select,
  Slider,
  Stack,
  Switch,
  TextSection,
} from '@mainset/react/elements';
import type { ColorScheme } from '@mainset/react/hooks';
import { useColorScheme } from '@mainset/react/hooks';
import type { ThemePreset } from '@mainset/ui-core/theme';
import { createTheme, formatHex, parseColor } from '@mainset/ui-core/theme';
import React from 'react';

import type {
  BorderWidthStep,
  ButtonWeight,
  ComponentRadiusToken,
  EasingPresetId,
  FontFamilyId,
  FontWeight,
  MonoFamilyId,
  NeutralTone,
  NumberToken,
  PanelSectionId,
  PlaygroundState,
  PlaygroundTone,
  RadiusChoice,
  Scheme,
  SchemeColors,
  SurfaceTokenGroup,
} from './playground-theme';
import {
  BORDER_WIDTH_STEPS,
  BORDER_WIDTH__PX_BY_STEP,
  BUTTON_EDGE__PERCENT,
  BUTTON_WEIGHTS,
  COMPONENT_COLOR_TOKENS,
  COMPONENT_RADIUS_TOKENS,
  EASING_PRESET_IDS,
  FONT_FAMILY_IDS,
  FONT_WEIGHTS,
  FONT_WEIGHT_NAMES,
  HOVER_NUMBER_TOKENS,
  MONO_FAMILY_IDS,
  NEUTRAL_TONES,
  NUMBER_TOKENS,
  PLAYGROUND_TONES,
  PRESET_IDS,
  PRESET__PRIMARY,
  PRESS_NUMBER_TOKENS,
  RADIUS_CHOICES,
  RADIUS_STEPS,
  RADIUS__PX_BY_STEP,
  SCHEME_COLOR_TOKENS,
  SPACING_GROUPS,
  STATE_NUMBER_TOKENS,
  SURFACE_TOKEN_GROUPS,
  TYPOGRAPHY_NUMBER_TOKENS,
  countChanges,
  currentPreset,
  formatCss,
  readBuiltInColors,
  readPageColors,
  readThemeTokens,
  toCreateThemeCode,
  toReactCode,
  toThemeOptions,
  toThemeParts,
  toneColor,
} from './playground-theme';

type SetPlaygroundState = React.Dispatch<React.SetStateAction<PlaygroundState>>;

/** The step each component radius points at, built in */
const COMPONENT_RADIUS__BUILT_IN_STEP: Record<ComponentRadiusToken, string> = {
  '--ms-control-radius': 'sm',
  '--ms-card-radius': 'base',
  '--ms-popover-radius': 'base',
  '--ms-dialog-radius': 'lg',
  '--ms-alert-radius': 'sm',
  '--ms-tooltip-radius': 'xs',
};

const SURFACE_GROUPS = Object.keys(SURFACE_TOKEN_GROUPS) as SurfaceTokenGroup[];

// NOTE: like the settings, "Show all tokens" outlives a visit to another page (not a reload)
let lastIsShowingAllTokens = false;

/** `--ms-card-radius` → `card-radius`: the token's key in `designSystem.tokens` */
const tokenKey = (token: string) => token.replace('--ms-', '');

function ResetIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2.5 8a5.5 5.5 0 1 0 1.6-3.9" />
      <path d="M2.5 2.5v3h3" />
    </svg>
  );
}

/** A setting's own reset: shown while it differs from the built-in value */
function ResetButton({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <Button
      btnSize="xs"
      btnIsIcon
      srfTheme="muted"
      srfVariant="ghost"
      aria-label={label}
      title={label}
      onClick={onClick}
    >
      <ResetIcon />
    </Button>
  );
}

// ========== Controls ==========

interface ColorRowProps {
  label: string;
  token: string;
  /** `#rrggbb`, or `#rrggbbaa` (the picker shows the color, the text the whole value) */
  value: string;
  isChanged: boolean;
  onChange: (color: string) => void;
  onReset: () => void;
  children?: React.ReactNode;
}

/** A native color picker, its name, its value and its reset */
function ColorRow({
  label,
  token,
  value,
  isChanged,
  onChange,
  onReset,
  children,
}: ColorRowProps) {
  const { t } = useTranslation();
  const id = React.useId();

  return (
    <Stack layGapSize="xs">
      <HStack layGapSize="sm" className="dsp-color-row">
        <input
          id={id}
          type="color"
          className="dsp-color-row__swatch"
          value={value.slice(0, 7)}
          onChange={(event) => onChange(event.target.value)}
        />
        <Stack layGapSize="xs" className="dsp-color-row__text">
          <TextSection
            txtAs="label"
            htmlFor={id}
            txtSize="sm"
            txtWeight="medium"
          >
            {label}
          </TextSection>
          <TextSection
            txtSize="xs"
            txtColor="subtle"
            txtVariant="data"
            txtIsTruncated
            title={token}
          >
            {value}
          </TextSection>
        </Stack>
        {isChanged && (
          <ResetButton
            label={t('designSystem.panel.resetToken', { name: label })}
            onClick={onReset}
          />
        )}
      </HStack>
      {children}
    </Stack>
  );
}

interface SliderRowProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  format: (value: number) => string;
  onChange: (value: number) => void;
}

/** A labeled slider, its value, and its reset while it's off the built-in value */
function SliderRow({
  label,
  value,
  min,
  max,
  step,
  defaultValue,
  format,
  onChange,
}: SliderRowProps) {
  const { t } = useTranslation();
  const id = React.useId();

  return (
    <Stack layGapSize="xs">
      <HStack layJustify="space-between" layGapSize="xs">
        <TextSection txtAs="label" htmlFor={id} txtSize="sm" txtWeight="medium">
          {label}
        </TextSection>
        <HStack layGapSize="xs">
          <TextSection txtSize="xs" txtColor="muted" txtVariant="data">
            {format(value)}
          </TextSection>
          {value !== defaultValue && (
            <ResetButton
              label={t('designSystem.panel.resetToken', { name: label })}
              onClick={() => onChange(defaultValue)}
            />
          )}
        </HStack>
      </HStack>
      <Slider
        id={id}
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={format(value)}
        onChange={(event) => onChange(event.target.valueAsNumber)}
      />
    </Stack>
  );
}

/** The built-in brand color isn't in the presets: it's the theme without one */
const PRESET__BUILT_IN_COLOR: Record<Scheme, string> = {
  light: 'var(--ms-palette-violet-700)',
  dark: 'var(--ms-palette-violet-475)',
};

/** ui-core's ready brand colors, a dot each: a native radio, so the arrow keys move between them */
function PresetChoice({
  scheme,
  value,
  onChange,
}: {
  scheme: Scheme;
  value: ThemePreset | undefined;
  onChange: (preset: ThemePreset) => void;
}) {
  const { t } = useTranslation();
  const name = React.useId();

  return (
    <Fieldset fdsLegend={t('designSystem.panel.presets')}>
      <Cluster layGapSize="xs">
        {PRESET_IDS.map((preset) => {
          const label = t(`designSystem.panel.presetNames.${preset}`);
          const colors = PRESET__PRIMARY[preset];

          return (
            <label key={preset} className="dsp-preset" title={label}>
              <input
                type="radio"
                name={name}
                className="ms-visually-hidden"
                checked={value === preset}
                onChange={() => onChange(preset)}
              />
              <span
                className="dsp-preset__dot"
                style={{
                  backgroundColor:
                    colors?.[scheme] ?? PRESET__BUILT_IN_COLOR[scheme],
                }}
                aria-hidden="true"
              />
              <span className="ms-visually-hidden">{label}</span>
            </label>
          );
        })}
      </Cluster>
    </Fieldset>
  );
}

function Hint({ children }: { children: React.ReactNode }) {
  return (
    <TextSection txtAs="p" txtSize="xs" txtColor="muted">
      {children}
    </TextSection>
  );
}

const formatTimes = (value: number) => `× ${value.toFixed(2)}`;
const formatPx = (value: number) => `${value}px`;
const formatEm = (value: number) =>
  `${value > 0 ? '+' : ''}${Number(value.toFixed(3))}em`;

/** `value`, or `undefined` when it's the default: a setting back at its default isn't a change */
const unlessDefault = (value: number, defaultValue: number) =>
  value === defaultValue ? undefined : value;

// ========== Sections ==========

interface PanelSectionProps {
  id: PanelSectionId;
  title: string;
  changeCount: number;
  children: React.ReactNode;
}

/** A collapsible group of settings; its header counts the settings changed in it */
function PanelSection({ id, title, changeCount, children }: PanelSectionProps) {
  const { t } = useTranslation();

  return (
    <Accordion.Item accId={id}>
      <Accordion.Trigger>
        <HStack stkAs="span" layGapSize="xs">
          <span>{title}</span>
          {changeCount > 0 && (
            <Badge
              srfTheme="primary"
              srfVariant="soft"
              bdgSize="sm"
              title={t('designSystem.panel.changed', { count: changeCount })}
            >
              {changeCount}
            </Badge>
          )}
        </HStack>
      </Accordion.Trigger>
      <Accordion.Panel>
        <Stack layGapSize="base">{children}</Stack>
      </Accordion.Panel>
    </Accordion.Item>
  );
}

interface ThemeControlsProps {
  state: PlaygroundState;
  setState: SetPlaygroundState;
  isReducedMotion: boolean;
}

/** Every setting: the color scheme on top, then a collapsible section per kind */
function ThemeControls({
  state,
  setState,
  isReducedMotion,
}: ThemeControlsProps) {
  const { t } = useTranslation();
  const { colorScheme, resolvedColorScheme, setColorScheme } = useColorScheme();
  const scheme: Scheme = resolvedColorScheme ?? 'light';
  const schemeLabel = t(
    scheme === 'dark'
      ? 'designSystem.panel.schemeDark'
      : 'designSystem.panel.schemeLight',
  );

  // NOTE: the built-in colors of both schemes, read from the page's CSS once (until changed, they
  // are the pickers' values), and the colors the settings derive (the focus ring follows the
  // primary tone): a picker shows what the page shows
  const [builtInColors, setBuiltInColors] = React.useState<SchemeColors>({
    light: {},
    dark: {},
  });

  React.useEffect(() => {
    setBuiltInColors(readBuiltInColors(SCHEME_COLOR_TOKENS));
  }, []);

  // NOTE: the grays take a trace of the primary tone's hue, so once a theme is on the page they
  // aren't the built-in ones: read again each time the page gets a theme
  const { theme: pageTheme } = useTheme();
  const [pageColors, setPageColors] = React.useState<SchemeColors | null>(null);

  React.useEffect(() => {
    setPageColors(pageTheme ? readPageColors(SCHEME_COLOR_TOKENS) : null);
  }, [pageTheme]);

  // NOTE: off, the panel keeps to a dozen controls: the brand tones and one control per kind
  const [isShowingAll, setIsShowingAll] = React.useState(
    () => lastIsShowingAllTokens,
  );

  React.useEffect(() => {
    lastIsShowingAllTokens = isShowingAll;
  }, [isShowingAll]);

  const themeTokens = React.useMemo(() => readThemeTokens(state), [state]);
  const { bySection: changeCounts, hidden: hiddenChangeCount } =
    countChanges(state);
  const currentColor = (token: string) =>
    state.schemeColors[scheme][token] ??
    themeTokens[scheme][token as `--ms-${string}`] ??
    pageColors?.[scheme][token] ??
    builtInColors[scheme][token] ??
    '#000000';

  const setTone = (
    tone: PlaygroundTone,
    color: PlaygroundState['tones'][PlaygroundTone],
  ) =>
    setState((current) => ({
      ...current,
      tones: { ...current.tones, [tone]: color },
    }));

  const setNeutralTone = (tone: NeutralTone, color: string | undefined) =>
    setState((current) => ({
      ...current,
      neutralTones: {
        ...current.neutralTones,
        [scheme]: { ...current.neutralTones[scheme], [tone]: color },
      },
    }));

  const setSchemeColor = (token: string, color: string | undefined) =>
    setState((current) => ({
      ...current,
      schemeColors: {
        ...current.schemeColors,
        [scheme]: { ...current.schemeColors[scheme], [token]: color },
      },
    }));

  const setValue = <Key extends keyof PlaygroundState>(
    key: Key,
    value: PlaygroundState[Key],
  ) => setState((current) => ({ ...current, [key]: value }));

  const setNumber = (token: NumberToken, value: number) =>
    setState((current) => ({
      ...current,
      numbers: {
        ...current.numbers,
        [token]: unlessDefault(value, NUMBER_TOKENS[token].value),
      },
    }));

  // NOTE: the shadows' color is translucent: the picker sets its color, the slider its opacity
  const shadowOpacity = Math.round(
    (parseColor(currentColor('--ms-shadow-color'))?.alpha ?? 1) * 100,
  );
  const setShadow = (color: string, opacity: number) => {
    const parsed = parseColor(color);

    if (parsed) {
      setSchemeColor(
        '--ms-shadow-color',
        formatHex({ ...parsed, alpha: opacity / 100 }),
      );
    }
  };

  const colorRow = (token: string) => (
    <ColorRow
      key={token}
      label={t(`designSystem.tokens.${tokenKey(token)}`)}
      token={token}
      value={currentColor(token)}
      isChanged={Boolean(state.schemeColors[scheme][token])}
      onChange={(color) =>
        token === '--ms-shadow-color'
          ? setShadow(color, shadowOpacity)
          : setSchemeColor(token, color)
      }
      onReset={() => setSchemeColor(token, undefined)}
    >
      {token === '--ms-shadow-color' && (
        <SliderRow
          label={t('designSystem.panel.shadowOpacity')}
          value={shadowOpacity}
          min={0}
          max={100}
          step={1}
          defaultValue={shadowOpacity}
          format={(value) => `${value}%`}
          onChange={(value) => setShadow(currentColor(token), value)}
        />
      )}
    </ColorRow>
  );

  const numberSlider = (token: NumberToken) => {
    const definition = NUMBER_TOKENS[token];

    return (
      <SliderRow
        key={token}
        label={t(`designSystem.tokens.${tokenKey(token)}`)}
        value={state.numbers[token] ?? definition.value}
        min={definition.min}
        max={definition.max}
        step={definition.step}
        defaultValue={definition.value}
        format={(value) => `${value}${definition.unit}`}
        onChange={(value) => setNumber(token, value)}
      />
    );
  };

  const schemeOptions: { value: ColorScheme; label: string }[] = [
    { value: 'light', label: t('designSystem.panel.schemeLight') },
    { value: 'dark', label: t('designSystem.panel.schemeDark') },
    { value: 'system', label: t('designSystem.panel.schemeSystem') },
  ];

  return (
    <Stack layGapSize="base">
      <Stack layGapSize="xs">
        <Heading hAs="h3" txtVariant="overline" txtColor="subtle">
          {t('designSystem.panel.scheme')}
        </Heading>
        <SegmentedControl<ColorScheme>
          aria-label={t('designSystem.panel.scheme')}
          sgcOptions={schemeOptions}
          sgcValue={colorScheme}
          sgcOnChange={setColorScheme}
          sgcSize="sm"
          sgcIsFullWidth
        />
      </Stack>

      <Stack layGapSize="xs">
        <Switch
          checked={isShowingAll}
          onChange={(event) => setIsShowingAll(event.target.checked)}
        >
          {t('designSystem.panel.showAll')}
        </Switch>
        <Hint>
          {isShowingAll || hiddenChangeCount === 0
            ? t('designSystem.panel.showAllHint')
            : t('designSystem.panel.hiddenChanges', {
                count: hiddenChangeCount,
              })}
        </Hint>
      </Stack>

      <Accordion
        accType="multiple"
        accDefaultOpenIds={['tones']}
        accHeadingAs="h3"
      >
        <PanelSection
          id="tones"
          title={t('designSystem.panel.sections.tones')}
          changeCount={changeCounts.tones}
        >
          <PresetChoice
            scheme={scheme}
            value={currentPreset(state)}
            onChange={(preset) => setTone('primary', PRESET__PRIMARY[preset])}
          />
          <Hint>{t('designSystem.panel.tonesHint')}</Hint>
          {PLAYGROUND_TONES.map((tone) => (
            <ColorRow
              key={tone}
              label={t(`designSystem.tones.${tone}`)}
              token={`--ms-color-${tone}-solid`}
              value={
                toneColor(state, tone, scheme) ??
                builtInColors[scheme][`--ms-color-${tone}-solid`] ??
                '#000000'
              }
              isChanged={Boolean(state.tones[tone])}
              onChange={(color) => setTone(tone, color)}
              onReset={() => setTone(tone, undefined)}
            />
          ))}
        </PanelSection>

        {isShowingAll && (
          <>
            <PanelSection
              id="neutralTones"
              title={t('designSystem.panel.sections.neutralTones')}
              changeCount={changeCounts.neutralTones}
            >
              <Hint>
                {t('designSystem.panel.neutralTonesHint', {
                  scheme: schemeLabel,
                })}
              </Hint>
              {NEUTRAL_TONES.map((tone) => (
                <ColorRow
                  key={tone}
                  label={t(`designSystem.tones.${tone}`)}
                  token={`--ms-color-${tone}-solid`}
                  value={
                    state.neutralTones[scheme][tone] ??
                    currentColor(`--ms-color-${tone}-solid`)
                  }
                  isChanged={Boolean(state.neutralTones[scheme][tone])}
                  onChange={(color) => setNeutralTone(tone, color)}
                  onReset={() => setNeutralTone(tone, undefined)}
                />
              ))}
            </PanelSection>

            <PanelSection
              id="surfaces"
              title={t('designSystem.panel.sections.surfaces')}
              changeCount={changeCounts.surfaces}
            >
              <Hint>
                {t('designSystem.panel.schemeColorsHint', {
                  scheme: schemeLabel,
                })}
              </Hint>
              {SURFACE_GROUPS.map((group) => (
                <Stack key={group} layGapSize="sm">
                  <Heading hAs="h4" txtVariant="overline" txtColor="subtle">
                    {t(`designSystem.panel.surfaceGroups.${group}`)}
                  </Heading>
                  {SURFACE_TOKEN_GROUPS[group].map(colorRow)}
                </Stack>
              ))}
            </PanelSection>

            <PanelSection
              id="components"
              title={t('designSystem.panel.sections.components')}
              changeCount={changeCounts.components}
            >
              <Hint>
                {t('designSystem.panel.componentsHint', {
                  scheme: schemeLabel,
                })}
              </Hint>
              {COMPONENT_COLOR_TOKENS.map(colorRow)}
            </PanelSection>
          </>
        )}

        <PanelSection
          id="shape"
          title={t('designSystem.panel.sections.shape')}
          changeCount={changeCounts.shape}
        >
          <SliderRow
            label={t('designSystem.panel.roundness')}
            value={state.roundness}
            min={0}
            max={2.5}
            step={0.05}
            defaultValue={1}
            format={formatTimes}
            onChange={(value) => setValue('roundness', value)}
          />
          <SliderRow
            label={t('designSystem.panel.borderWidth')}
            value={state.borderWidth}
            min={0.5}
            max={3}
            step={0.5}
            defaultValue={1}
            format={formatPx}
            onChange={(value) => setValue('borderWidth', value)}
          />
          {isShowingAll && (
            <>
              <Disclosure dscSummary={t('designSystem.panel.eachBorderWidth')}>
                <Stack layGapSize="sm">
                  {BORDER_WIDTH_STEPS.map((step: BorderWidthStep) => (
                    <SliderRow
                      key={step}
                      label={`--ms-border-width-${step}`}
                      value={
                        state.borderWidths[step] ??
                        BORDER_WIDTH__PX_BY_STEP[step]
                      }
                      min={0}
                      max={8}
                      step={0.5}
                      defaultValue={BORDER_WIDTH__PX_BY_STEP[step]}
                      format={formatPx}
                      onChange={(value) =>
                        setState((current) => ({
                          ...current,
                          borderWidths: {
                            ...current.borderWidths,
                            [step]: unlessDefault(
                              value,
                              BORDER_WIDTH__PX_BY_STEP[step],
                            ),
                          },
                        }))
                      }
                    />
                  ))}
                </Stack>
              </Disclosure>
              <Disclosure dscSummary={t('designSystem.panel.eachRadius')}>
                <Stack layGapSize="sm">
                  {RADIUS_STEPS.map((step) => {
                    const scaled =
                      Math.round(
                        RADIUS__PX_BY_STEP[step] * state.roundness * 2,
                      ) / 2;

                    return (
                      <SliderRow
                        key={step}
                        label={`--ms-border-radius-${step}`}
                        value={state.radii[step] ?? scaled}
                        min={0}
                        max={48}
                        step={1}
                        defaultValue={scaled}
                        format={formatPx}
                        onChange={(value) =>
                          setState((current) => ({
                            ...current,
                            radii: {
                              ...current.radii,
                              [step]: value === scaled ? undefined : value,
                            },
                          }))
                        }
                      />
                    );
                  })}
                </Stack>
              </Disclosure>
              <Disclosure dscSummary={t('designSystem.panel.componentRadii')}>
                <Stack layGapSize="sm">
                  {COMPONENT_RADIUS_TOKENS.map((token) => (
                    <Field
                      key={token}
                      fldLabel={t(`designSystem.tokens.${tokenKey(token)}`)}
                    >
                      <Select
                        ctlSize="sm"
                        value={state.componentRadii[token] ?? ''}
                        onChange={(event) =>
                          setState((current) => ({
                            ...current,
                            componentRadii: {
                              ...current.componentRadii,
                              [token]:
                                (event.target.value as RadiusChoice) ||
                                undefined,
                            },
                          }))
                        }
                      >
                        <option value="">
                          {t('designSystem.panel.radiusBuiltIn', {
                            step: COMPONENT_RADIUS__BUILT_IN_STEP[token],
                          })}
                        </option>
                        {RADIUS_CHOICES.map((choice) => (
                          <option key={choice} value={choice}>
                            {choice === 'none'
                              ? t('designSystem.panel.radiusNone')
                              : choice}
                          </option>
                        ))}
                      </Select>
                    </Field>
                  ))}
                </Stack>
              </Disclosure>
            </>
          )}
        </PanelSection>

        <PanelSection
          id="typography"
          title={t('designSystem.panel.sections.typography')}
          changeCount={changeCounts.typography}
        >
          <Field fldLabel={t('designSystem.panel.fontFamily')}>
            <Select
              ctlSize="sm"
              value={state.fontFamily}
              onChange={(event) =>
                setValue('fontFamily', event.target.value as FontFamilyId)
              }
            >
              {FONT_FAMILY_IDS.map((id) => (
                <option key={id} value={id}>
                  {t(`designSystem.panel.fonts.${id}`)}
                </option>
              ))}
            </Select>
          </Field>
          <SliderRow
            label={t('designSystem.panel.typeScale')}
            value={state.typeScale}
            min={0.8}
            max={1.3}
            step={0.025}
            defaultValue={1}
            format={formatTimes}
            onChange={(value) => setValue('typeScale', value)}
          />
          {isShowingAll && (
            <>
              <Field fldLabel={t('designSystem.panel.monoFamily')}>
                <Select
                  ctlSize="sm"
                  value={state.monoFamily}
                  onChange={(event) =>
                    setValue('monoFamily', event.target.value as MonoFamilyId)
                  }
                >
                  {MONO_FAMILY_IDS.map((id) => (
                    <option key={id} value={id}>
                      {t(`designSystem.panel.monoFonts.${id}`)}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field fldLabel={t('designSystem.panel.buttonWeight')}>
                <Select
                  ctlSize="sm"
                  value={state.buttonWeight ?? 'medium'}
                  onChange={(event) => {
                    const weight = event.target.value as ButtonWeight;

                    setValue(
                      'buttonWeight',
                      weight === 'medium' ? null : weight,
                    );
                  }}
                >
                  {BUTTON_WEIGHTS.map((weight) => (
                    <option key={weight} value={weight}>
                      {t(`designSystem.panel.weights.${weight}`)}
                    </option>
                  ))}
                </Select>
              </Field>
              {TYPOGRAPHY_NUMBER_TOKENS.map(numberSlider)}
              <SliderRow
                label={t('designSystem.panel.letterSpacing')}
                value={state.letterSpacing}
                min={-0.03}
                max={0.08}
                step={0.005}
                defaultValue={0}
                format={formatEm}
                onChange={(value) => setValue('letterSpacing', value)}
              />
              <Disclosure dscSummary={t('designSystem.panel.eachFontWeight')}>
                <Stack layGapSize="sm">
                  {FONT_WEIGHT_NAMES.map((weight: FontWeight) => (
                    <SliderRow
                      key={weight}
                      label={t(`designSystem.panel.weights.${weight}`)}
                      value={state.fontWeights[weight] ?? FONT_WEIGHTS[weight]}
                      min={100}
                      max={900}
                      step={100}
                      defaultValue={FONT_WEIGHTS[weight]}
                      format={String}
                      onChange={(value) =>
                        setState((current) => ({
                          ...current,
                          fontWeights: {
                            ...current.fontWeights,
                            [weight]: unlessDefault(
                              value,
                              FONT_WEIGHTS[weight],
                            ),
                          },
                        }))
                      }
                    />
                  ))}
                </Stack>
              </Disclosure>
            </>
          )}
        </PanelSection>

        <PanelSection
          id="spacing"
          title={t('designSystem.panel.sections.spacing')}
          changeCount={changeCounts.spacing}
        >
          <SliderRow
            label={t('designSystem.panel.density')}
            value={state.density}
            min={0.75}
            max={1.5}
            step={0.05}
            defaultValue={1}
            format={formatTimes}
            onChange={(value) => setValue('density', value)}
          />
          {isShowingAll && (
            <Disclosure dscSummary={t('designSystem.panel.eachSpacingScale')}>
              <Stack layGapSize="sm">
                {SPACING_GROUPS.map((group) => (
                  <SliderRow
                    key={group}
                    label={`--ms-spacing-scale-${group}-*`}
                    value={state.spacingScales[group] ?? 1}
                    min={0.5}
                    max={2}
                    step={0.05}
                    defaultValue={1}
                    format={formatTimes}
                    onChange={(value) =>
                      setState((current) => ({
                        ...current,
                        spacingScales: {
                          ...current.spacingScales,
                          [group]: value === 1 ? undefined : value,
                        },
                      }))
                    }
                  />
                ))}
              </Stack>
            </Disclosure>
          )}
        </PanelSection>

        {isShowingAll && (
          <PanelSection
            id="states"
            title={t('designSystem.panel.sections.states')}
            changeCount={changeCounts.states}
          >
            <Heading hAs="h4" txtVariant="overline" txtColor="subtle">
              {t('designSystem.panel.focusGroup')}
            </Heading>
            {STATE_NUMBER_TOKENS.map(numberSlider)}
            <Heading hAs="h4" txtVariant="overline" txtColor="subtle">
              {t('designSystem.panel.pressGroup')}
            </Heading>
            {PRESS_NUMBER_TOKENS.map(numberSlider)}
            <SliderRow
              label={t('designSystem.panel.buttonEdge')}
              value={state.buttonEdge ?? BUTTON_EDGE__PERCENT}
              min={0}
              max={40}
              step={1}
              defaultValue={BUTTON_EDGE__PERCENT}
              format={(value) => `${value}%`}
              onChange={(value) =>
                setValue(
                  'buttonEdge',
                  unlessDefault(value, BUTTON_EDGE__PERCENT) ?? null,
                )
              }
            />
            <Heading hAs="h4" txtVariant="overline" txtColor="subtle">
              {t('designSystem.panel.hoverGroup')}
            </Heading>
            {HOVER_NUMBER_TOKENS.map(numberSlider)}
          </PanelSection>
        )}

        <PanelSection
          id="motion"
          title={t('designSystem.panel.sections.motion')}
          changeCount={changeCounts.motion}
        >
          <SliderRow
            label={t('designSystem.panel.motion')}
            value={state.motion}
            min={0}
            max={3}
            step={0.25}
            defaultValue={1}
            format={(value) =>
              value === 0
                ? t('designSystem.panel.motionOff')
                : formatTimes(value)
            }
            onChange={(value) => setValue('motion', value)}
          />
          {isShowingAll && (
            <Field fldLabel={t('designSystem.panel.easing')}>
              <Select
                ctlSize="sm"
                value={state.easing}
                onChange={(event) =>
                  setValue('easing', event.target.value as EasingPresetId)
                }
              >
                {EASING_PRESET_IDS.map((id) => (
                  <option key={id} value={id}>
                    {t(`designSystem.panel.easings.${id}`)}
                  </option>
                ))}
              </Select>
            </Field>
          )}
          {isReducedMotion && (
            <Hint>{t('designSystem.panel.reducedMotion')}</Hint>
          )}
        </PanelSection>
      </Accordion>
    </Stack>
  );
}

// ========== Export ==========

function ThemeCode({ code }: { code: string }) {
  const { t } = useTranslation();

  return (
    <CodeBlock
      className="dsp-export-code"
      cdbCode={code}
      cpyLabel={t('designSystem.export.copy')}
      cpyCopiedLabel={t('designSystem.export.copied')}
      cpyFailedLabel={t('designSystem.export.copyFailed')}
    />
  );
}

interface ExportDialogProps {
  state: PlaygroundState;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

/** The settings as code: `createTheme()`, `<MainSetProvider theme>`, or the CSS itself */
function ExportDialog({ state, isOpen, onOpenChange }: ExportDialogProps) {
  const { t } = useTranslation();
  // NOTE: everything that's set, motion too (the page may leave it out for reduced motion)
  const theme = toThemeOptions(state);
  const parts = toThemeParts(state);

  return (
    <Dialog dlgIsOpen={isOpen} dlgOnOpenChange={onOpenChange} dlgSize="lg">
      <Dialog.Header>
        <Dialog.Title>{t('designSystem.export.title')}</Dialog.Title>
        <Dialog.CloseButton />
      </Dialog.Header>
      <Dialog.Body>
        {theme ? (
          <Stack layGapSize="base">
            <TextSection txtAs="p" txtSize="base" txtColor="muted">
              {t('designSystem.export.lead')}
            </TextSection>
            <Tabs tbsDefaultId="react">
              <Tabs.List aria-label={t('designSystem.export.format')}>
                <Tabs.Trigger tbsId="react">React</Tabs.Trigger>
                <Tabs.Trigger tbsId="js">createTheme()</Tabs.Trigger>
                <Tabs.Trigger tbsId="css">CSS</Tabs.Trigger>
              </Tabs.List>
              <Tabs.Content tbsId="react">
                <ThemeCode code={toReactCode(parts)} />
              </Tabs.Content>
              <Tabs.Content tbsId="js">
                <ThemeCode code={toCreateThemeCode(parts)} />
              </Tabs.Content>
              <Tabs.Content tbsId="css">
                <ThemeCode code={formatCss(createTheme(theme))} />
              </Tabs.Content>
            </Tabs>
          </Stack>
        ) : (
          <Alert srfTheme="info">{t('designSystem.export.empty')}</Alert>
        )}
      </Dialog.Body>
    </Dialog>
  );
}

export { ExportDialog, ThemeControls };
export type { SetPlaygroundState };
