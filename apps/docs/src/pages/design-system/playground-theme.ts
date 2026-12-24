import type {
  CreateThemeOptions,
  ThemeCustomProperties,
  ThemePreset,
} from '@mainset/ui-core/theme';
import {
  THEME_STYLE_ID,
  THEME__PRESETS,
  createThemeTokens,
  formatHex,
  parseColor,
} from '@mainset/ui-core/theme';

// The playground's settings, and how they become a `createTheme()` theme. Only what differs from
// the built-in tokens goes into the theme, so the exported code is what a project would write.

type Scheme = 'light' | 'dark';

/** A brand color per scheme, as the presets have it: a dark page wants a lighter one */
interface ColorPair {
  light: string;
  dark: string;
}

/** The brand tones: one color each, the other roles derived (`base` `muted` `inverse` are neutral) */
const PLAYGROUND_TONES = [
  'primary',
  'secondary',
  'tertiary',
  'error',
  'info',
  'success',
  'warning',
] as const;
type PlaygroundTone = (typeof PLAYGROUND_TONES)[number];

/** A CSS color as the hex a native color input takes; one it can't read stays as it is */
const toHex = (color: string): string => {
  const parsed = parseColor(color);

  return parsed ? formatHex(parsed) : color;
};

/** ui-core's ready brand colors: `violet` is the built-in one, without a color of its own */
const PRESET_IDS = Object.keys(THEME__PRESETS) as ThemePreset[];

/** A preset's brand color per scheme, in hex */
function presetPrimary(preset: ThemePreset): ColorPair | undefined {
  const { tones }: CreateThemeOptions = THEME__PRESETS[preset];
  const primary = tones?.primary;

  if (!primary || typeof primary !== 'object' || !('light' in primary))
    return undefined;
  const { light, dark } = primary;

  return typeof light === 'string' && typeof dark === 'string'
    ? { light: toHex(light), dark: toHex(dark) }
    : undefined;
}

const PRESET__PRIMARY = Object.fromEntries(
  PRESET_IDS.map((preset) => [preset, presetPrimary(preset)]),
) as Record<ThemePreset, ColorPair | undefined>;

/**
 * The neutral tones: their solid differs per scheme (a dark fill in light, a light one in dark), so
 * they take one color per scheme. Like the brand tones, every other role is derived from it.
 */
const NEUTRAL_TONES = ['base', 'muted', 'inverse'] as const;
type NeutralTone = (typeof NEUTRAL_TONES)[number];

/** The color scheme's neutrals, by kind: `--ms-color-*` and the shadows' color */
const SURFACE_TOKEN_GROUPS = {
  backgrounds: [
    '--ms-color-bg-sunken',
    '--ms-color-bg-default',
    '--ms-color-bg-raised',
    '--ms-color-bg-fill',
  ],
  text: [
    '--ms-color-text-base',
    '--ms-color-text-muted',
    '--ms-color-text-subtle',
    '--ms-color-text-disabled',
    '--ms-color-text-inverse',
  ],
  borders: [
    '--ms-color-border-subtle',
    '--ms-color-border-default',
    '--ms-color-border-strong',
  ],
  focusAndShadow: ['--ms-color-focus-ring', '--ms-shadow-color'],
} as const;
type SurfaceTokenGroup = keyof typeof SURFACE_TOKEN_GROUPS;
const SURFACE_TOKENS: readonly string[] =
  Object.values(SURFACE_TOKEN_GROUPS).flat();

/** The colors of single components (Tier 3): they point at the neutrals until set */
const COMPONENT_COLOR_TOKENS = [
  '--ms-button-background',
  '--ms-button-border-color',
  '--ms-card-background',
  '--ms-card-border-color',
  '--ms-input-background',
  '--ms-input-border-color',
  '--ms-popover-background',
  '--ms-tooltip-background',
  '--ms-table-header-background',
  '--ms-code-bg',
] as const;

/**
 * Every scheme-dependent color with a picker: the ones set on their own. The rest of the
 * color tokens are derived from these (tone roles from a solid) or generated (palette steps).
 */
const SCHEME_COLOR_TOKENS: readonly string[] = [
  ...[...PLAYGROUND_TONES, ...NEUTRAL_TONES].map(
    (tone) => `--ms-color-${tone}-solid`,
  ),
  ...SURFACE_TOKENS,
  ...COMPONENT_COLOR_TOKENS,
];

/** `--ms-border-radius-{step}`, in px */
const RADIUS__PX_BY_STEP = {
  xxs: 4,
  xs: 6,
  sm: 8,
  base: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
} as const;
type RadiusStep = keyof typeof RADIUS__PX_BY_STEP;
const RADIUS_STEPS = Object.keys(RADIUS__PX_BY_STEP) as RadiusStep[];

/** The corners of single components: each points at a step of the radius scale until set */
const COMPONENT_RADIUS_TOKENS = [
  '--ms-control-radius',
  '--ms-card-radius',
  '--ms-popover-radius',
  '--ms-dialog-radius',
  '--ms-alert-radius',
  '--ms-tooltip-radius',
] as const;
type ComponentRadiusToken = (typeof COMPONENT_RADIUS_TOKENS)[number];
type RadiusChoice = 'none' | RadiusStep | 'pill';
const RADIUS_CHOICES: readonly RadiusChoice[] = [
  'none',
  ...RADIUS_STEPS,
  'pill',
];

/** `--ms-border-width-{step}` besides `base` (the Border width slider), in px */
const BORDER_WIDTH__PX_BY_STEP = {
  sm: 0.5,
  lg: 2,
  xl: 4,
} as const;
type BorderWidthStep = keyof typeof BORDER_WIDTH__PX_BY_STEP;
const BORDER_WIDTH_STEPS = Object.keys(
  BORDER_WIDTH__PX_BY_STEP,
) as BorderWidthStep[];

/** `--ms-font-size-text-{size}`, in px */
const FONT_SIZE__PX_BY_SIZE = {
  xxs: 10,
  xs: 12,
  sm: 14,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 36,
} as const;

/** `--ms-font-size-display-{size}`: fluid, `clamp(min, rem + vw, max)`; Text size scales all of it */
const DISPLAY_SIZE__CLAMP_BY_SIZE = {
  sm: [1.875, 1.5, 1.25, 2.25],
  base: [2.25, 1.25, 4, 3.75],
  lg: [3, 1.75, 5, 4.5],
} as const;

/** `--ms-letter-spacing-{size}`, in em: Letter spacing adds the same amount to each */
const LETTER_SPACING__EM_BY_SIZE = {
  'text-xxs': 0.02,
  'text-xs': 0,
  'text-sm': 0,
  'text-base': 0,
  'text-lg': -0.01,
  'text-xl': -0.018,
  'text-xxl': -0.024,
  'display-sm': -0.025,
  'display-base': -0.03,
  'display-lg': -0.035,
} as const;

/** `--ms-font-weight-{weight}`: what the weights the components ask for map to */
const FONT_WEIGHTS = {
  regular: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
} as const;
type FontWeight = keyof typeof FONT_WEIGHTS;
const FONT_WEIGHT_NAMES = Object.keys(FONT_WEIGHTS) as FontWeight[];

/** `--ms-space-{key}`: key × 4px */
const SPACE_KEYS = [
  '0_5',
  '1',
  '1_5',
  '2',
  '2_5',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '10',
  '12',
  '14',
  '16',
  '18',
  '20',
  '24',
  '28',
  '32',
] as const;

/** `--ms-spacing-scale-{group}-{size}`, in px */
const SPACING_SCALE__PX_BY_GROUP = {
  element: { xs: 2, sm: 4, base: 6, lg: 8, xl: 10 },
  component: { xs: 12, sm: 16, base: 20, lg: 24, xl: 28 },
  block: { xs: 32, sm: 40, base: 48, lg: 56, xl: 64 },
  section: { xs: 72, sm: 80, base: 96, lg: 112, xl: 128 },
} as const;
type SpacingGroup = keyof typeof SPACING_SCALE__PX_BY_GROUP;
const SPACING_GROUPS = Object.keys(
  SPACING_SCALE__PX_BY_GROUP,
) as SpacingGroup[];

/** `--ms-duration-{speed}`, in ms */
const DURATION__MS_BY_SPEED = {
  fast: 120,
  base: 200,
  slow: 300,
  slower: 500,
  slowest: 800,
} as const;

/** `--ms-easing-{name}`: a set of the four curves; `builtIn` keeps ui-core's */
const EASING_NAMES = ['standard', 'enter', 'exit', 'emphasized'] as const;
const EASING_PRESETS = {
  builtIn: null,
  gentle: [
    'cubic-bezier(0.45, 0, 0.55, 1)',
    'cubic-bezier(0.25, 0.1, 0.25, 1)',
    'cubic-bezier(0.42, 0, 1, 1)',
    'cubic-bezier(0.65, 0, 0.35, 1)',
  ],
  snappy: [
    'cubic-bezier(0.3, 0, 0, 1)',
    'cubic-bezier(0, 0, 0, 1)',
    'cubic-bezier(0.7, 0, 1, 1)',
    'cubic-bezier(0.16, 1, 0.3, 1)',
  ],
  springy: [
    'cubic-bezier(0.34, 1.56, 0.64, 1)',
    'cubic-bezier(0.34, 1.56, 0.64, 1)',
    'cubic-bezier(0.36, 0, 0.66, -0.56)',
    'cubic-bezier(0.34, 1.8, 0.64, 1)',
  ],
  linear: ['linear', 'linear', 'linear', 'linear'],
} as const;
type EasingPresetId = keyof typeof EASING_PRESETS;
const EASING_PRESET_IDS = Object.keys(EASING_PRESETS) as EasingPresetId[];

/** `--ms-font-family-text-sans`: the built-in Onest, or a system font stack (nothing to load) */
const FONT_FAMILIES = {
  onest: null,
  system: 'system-ui, -apple-system, "Segoe UI", roboto, sans-serif',
  geometric:
    'avenir, montserrat, corbel, "URW Gothic", source-sans-pro, sans-serif',
  humanist:
    'seravek, "Gill Sans Nova", ubuntu, calibri, "DejaVu Sans", source-sans-pro, sans-serif',
  rounded:
    'ui-rounded, "Hiragino Maru Gothic ProN", quicksand, comfortaa, manjari, "Arial Rounded MT", calibri, source-sans-pro, sans-serif',
  serif: 'charter, "Bitstream Charter", "Sitka Text", cambria, georgia, serif',
  mono: 'var(--ms-font-family-text-mono)',
} as const;
type FontFamilyId = keyof typeof FONT_FAMILIES;
const FONT_FAMILY_IDS = Object.keys(FONT_FAMILIES) as FontFamilyId[];

/** `--ms-font-family-text-mono`: the built-in JetBrains Mono, or the system's */
const MONO_FAMILIES = {
  jetbrains: null,
  system: 'ui-monospace, sfmono-regular, menlo, monaco, consolas, monospace',
} as const;
type MonoFamilyId = keyof typeof MONO_FAMILIES;
const MONO_FAMILY_IDS = Object.keys(MONO_FAMILIES) as MonoFamilyId[];

/** Number tokens with a slider of their own: `{value}{unit}`, written when off the default */
const NUMBER_TOKENS = {
  '--ms-line-height-tight': {
    value: 1.2,
    min: 1,
    max: 1.5,
    step: 0.05,
    unit: '',
  },
  '--ms-line-height-relaxed': {
    value: 1.625,
    min: 1.3,
    max: 2,
    step: 0.025,
    unit: '',
  },
  '--ms-text-readable-width': {
    value: 33,
    min: 24,
    max: 48,
    step: 1,
    unit: 'em',
  },
  '--ms-focus-ring-width': { value: 2, min: 1, max: 5, step: 0.5, unit: 'px' },
  '--ms-focus-ring-offset': { value: 2, min: 0, max: 6, step: 0.5, unit: 'px' },
  '--ms-opacity-disabled': {
    value: 0.5,
    min: 0.3,
    max: 1,
    step: 0.05,
    unit: '',
  },
  '--ms-opacity-backdrop': {
    value: 0.4,
    min: 0.1,
    max: 0.9,
    step: 0.05,
    unit: '',
  },
  '--ms-button-press-scale': {
    value: 0.98,
    min: 0.9,
    max: 1,
    step: 0.01,
    unit: '',
  },
  '--ms-hover-lift-distance': {
    value: 4,
    min: 0,
    max: 12,
    step: 1,
    unit: 'px',
  },
  '--ms-hover-zoom-scale': {
    value: 1.05,
    min: 1,
    max: 1.25,
    step: 0.01,
    unit: '',
  },
  '--ms-hover-nudge-distance': {
    value: 2,
    min: 0,
    max: 8,
    step: 1,
    unit: 'px',
  },
} as const;
type NumberToken = keyof typeof NUMBER_TOKENS;
const TYPOGRAPHY_NUMBER_TOKENS: readonly NumberToken[] = [
  '--ms-line-height-tight',
  '--ms-line-height-relaxed',
  '--ms-text-readable-width',
];
const STATE_NUMBER_TOKENS: readonly NumberToken[] = [
  '--ms-focus-ring-width',
  '--ms-focus-ring-offset',
  '--ms-opacity-disabled',
  '--ms-opacity-backdrop',
];
const PRESS_NUMBER_TOKENS: readonly NumberToken[] = ['--ms-button-press-scale'];
const HOVER_NUMBER_TOKENS: readonly NumberToken[] = [
  '--ms-hover-lift-distance',
  '--ms-hover-zoom-scale',
  '--ms-hover-nudge-distance',
];

/** The opacity of a solid button's lit top edge, in %, and of its shadow while it's pressed */
const BUTTON_EDGE__PERCENT = 16;

const BUTTON_WEIGHTS = ['medium', 'semibold', 'bold'] as const;
type ButtonWeight = (typeof BUTTON_WEIGHTS)[number];

interface PlaygroundState {
  /** `#rrggbb` per brand tone: one for both schemes, or (from a preset) one for each */
  tones: Partial<Record<PlaygroundTone, string | ColorPair>>;
  /** `#rrggbb` per neutral tone, per scheme (the other scheme keeps its built-in color) */
  neutralTones: Record<Scheme, Partial<Record<NeutralTone, string>>>;
  /** Neutrals and component colors, per scheme */
  schemeColors: Record<Scheme, Partial<Record<string, string>>>;
  /** Number tokens off their default */
  numbers: Partial<Record<NumberToken, number>>;
  /** Every radius step × this (1: built-in) */
  roundness: number;
  /** A step's own radius in px, over `roundness` */
  radii: Partial<Record<RadiusStep, number>>;
  /** A component's own corner, a step of the scale */
  componentRadii: Partial<Record<ComponentRadiusToken, RadiusChoice>>;
  /** `--ms-border-width-base` in px (1: built-in) */
  borderWidth: number;
  /** The other border widths' own px */
  borderWidths: Partial<Record<BorderWidthStep, number>>;
  fontFamily: FontFamilyId;
  monoFamily: MonoFamilyId;
  /** Every text size × this (1: built-in) */
  typeScale: number;
  /** `null`: built-in (`medium`) */
  buttonWeight: ButtonWeight | null;
  /** Added to every letter spacing, in em (0: built-in) */
  letterSpacing: number;
  /** A font weight's own value (100–900) */
  fontWeights: Partial<Record<FontWeight, number>>;
  /** The button edge's opacity in % (`null`: built-in) */
  buttonEdge: number | null;
  /** Every `--ms-space-*` primitive × this (1: built-in) */
  density: number;
  /** A spacing scale's own factor, over `density` */
  spacingScales: Partial<Record<SpacingGroup, number>>;
  /** Every duration × this (1: built-in, 0: no animation) */
  motion: number;
  easing: EasingPresetId;
}

const DEFAULT_PLAYGROUND_STATE: PlaygroundState = {
  tones: {},
  neutralTones: { light: {}, dark: {} },
  schemeColors: { light: {}, dark: {} },
  numbers: {},
  roundness: 1,
  radii: {},
  componentRadii: {},
  borderWidth: 1,
  borderWidths: {},
  fontFamily: 'onest',
  monoFamily: 'jetbrains',
  typeScale: 1,
  buttonWeight: null,
  letterSpacing: 0,
  fontWeights: {},
  buttonEdge: null,
  density: 1,
  spacingScales: {},
  motion: 1,
  easing: 'builtIn',
};

// NOTE: 3 decimals of a rem keep the exported CSS short, a 1/60 px is invisible
const round = (value: number, decimals = 3) =>
  Math.round(value * 10 ** decimals) / 10 ** decimals;
const toRem = (px: number) => `${round(px / 16)}rem`;

function isSet<T>(value: T | undefined | null): value is T {
  return value !== undefined && value !== null;
}

/** The entries whose value is set: a token reset in the panel is `undefined`, not left out */
function withoutUnset<Value>(
  record: Partial<Record<string, Value>>,
): Record<string, Value> {
  return Object.fromEntries(
    Object.entries(record).filter((entry): entry is [string, Value] =>
      isSet(entry[1]),
    ),
  );
}

const isEmpty = (record: object) => Object.keys(record).length === 0;

function toShapeTokens(state: PlaygroundState): ThemeCustomProperties {
  const tokens: ThemeCustomProperties = {};

  for (const step of RADIUS_STEPS) {
    const px = state.radii[step] ?? RADIUS__PX_BY_STEP[step] * state.roundness;

    if (px !== RADIUS__PX_BY_STEP[step]) {
      tokens[`--ms-border-radius-${step}`] = toRem(px);
    }
  }

  for (const [token, choice] of Object.entries(state.componentRadii)) {
    if (!choice) continue;

    tokens[token as ComponentRadiusToken] =
      choice === 'none' ? '0' : `var(--ms-border-radius-${choice})`;
  }

  if (state.borderWidth !== 1) {
    tokens['--ms-border-width-base'] = `${state.borderWidth}px`;
  }

  for (const [step, px] of Object.entries(withoutUnset(state.borderWidths))) {
    tokens[`--ms-border-width-${step}`] = `${px}px`;
  }

  return tokens;
}

function toFontTokens(state: PlaygroundState): ThemeCustomProperties {
  const tokens: ThemeCustomProperties = {};
  const fontFamily = FONT_FAMILIES[state.fontFamily];
  const monoFamily = MONO_FAMILIES[state.monoFamily];

  if (fontFamily) tokens['--ms-font-family-text-sans'] = fontFamily;
  if (monoFamily) tokens['--ms-font-family-text-mono'] = monoFamily;

  for (const [weight, value] of Object.entries(
    withoutUnset(state.fontWeights),
  )) {
    tokens[`--ms-font-weight-${weight}`] = String(value);
  }

  if (state.buttonWeight) {
    tokens['--ms-button-font-weight'] =
      `var(--ms-font-weight-${state.buttonWeight})`;
  }

  return tokens;
}

/** Text size scales every text and display size; Letter spacing shifts every step's tracking */
function toTypeScaleTokens(state: PlaygroundState): ThemeCustomProperties {
  const tokens: ThemeCustomProperties = {};
  const scale = state.typeScale;

  if (scale !== 1) {
    for (const [size, px] of Object.entries(FONT_SIZE__PX_BY_SIZE)) {
      tokens[`--ms-font-size-text-${size}`] = toRem(px * scale);
    }

    for (const [size, clamp] of Object.entries(DISPLAY_SIZE__CLAMP_BY_SIZE)) {
      const [min, base, fluid, max] = clamp.map((value) =>
        round(value * scale),
      );

      tokens[`--ms-font-size-display-${size}`] =
        `clamp(${min}rem, ${base}rem + ${fluid}vw, ${max}rem)`;
    }
  }

  if (state.letterSpacing !== 0) {
    for (const [size, em] of Object.entries(LETTER_SPACING__EM_BY_SIZE)) {
      tokens[`--ms-letter-spacing-${size}`] =
        `${round(em + state.letterSpacing, 4)}em`;
    }
  }

  return tokens;
}

function toSpacingTokens(state: PlaygroundState): ThemeCustomProperties {
  const tokens: ThemeCustomProperties = {};

  if (state.density !== 1) {
    for (const key of SPACE_KEYS) {
      const px = Number(key.replace('_', '.')) * 4;

      tokens[`--ms-space-${key}`] = toRem(px * state.density);
    }
  }

  for (const group of SPACING_GROUPS) {
    const factor = state.spacingScales[group];

    if (!isSet(factor) || factor === 1) continue;

    for (const [size, px] of Object.entries(
      SPACING_SCALE__PX_BY_GROUP[group],
    )) {
      tokens[`--ms-spacing-scale-${group}-${size}`] = toRem(
        px * state.density * factor,
      );
    }
  }

  return tokens;
}

/** The number tokens with a slider of their own, and the button's edge */
function toNumberTokens(state: PlaygroundState): ThemeCustomProperties {
  const tokens: ThemeCustomProperties = {};

  if (isSet(state.buttonEdge)) {
    const edge = state.buttonEdge;

    tokens['--ms-button-edge-shadow'] =
      `inset 0 0.0625rem 0 0 rgb(255 255 255 / ${edge}%)`;
    tokens['--ms-button-pressed-shadow'] =
      `inset 0 0.0625rem 0.125rem 0 rgb(0 0 0 / ${edge}%)`;
  }

  for (const [token, value] of Object.entries(state.numbers)) {
    const definition = NUMBER_TOKENS[token as NumberToken];

    if (isSet(value) && value !== definition.value) {
      tokens[token as NumberToken] = `${value}${definition.unit}`;
    }
  }

  return tokens;
}

function toMotionTokens(
  state: PlaygroundState,
  isReducedMotion: boolean,
): ThemeCustomProperties {
  const tokens: ThemeCustomProperties = {};

  // NOTE: a theme outranks ui-core's `prefers-reduced-motion` reset (durations of 0), so for a
  // visitor who asked for less motion the setting is left out of the page (not of the export)
  if (state.motion !== 1 && !isReducedMotion) {
    for (const [speed, ms] of Object.entries(DURATION__MS_BY_SPEED)) {
      tokens[`--ms-duration-${speed}`] = `${Math.round(ms * state.motion)}ms`;
    }
  }

  const easings = EASING_PRESETS[state.easing];

  if (easings) {
    EASING_NAMES.forEach((name, index) => {
      tokens[`--ms-easing-${name}`] = easings[index];
    });
  }

  return tokens;
}

/** The scheme-independent tokens of the settings: shape, type, spacing, states, motion */
function toGlobalTokens(
  state: PlaygroundState,
  { isReducedMotion = false }: { isReducedMotion?: boolean } = {},
): ThemeCustomProperties {
  return {
    ...toShapeTokens(state),
    ...toFontTokens(state),
    ...toTypeScaleTokens(state),
    ...toSpacingTokens(state),
    ...toNumberTokens(state),
    ...toMotionTokens(state, isReducedMotion),
  };
}

/** The theme of the settings, in parts: what's shared by both schemes kept apart for the export */
interface PlaygroundThemeParts {
  tones: Record<string, string | ColorPair>;
  /** Shape, type, spacing, states, motion: the same in light and dark */
  shared: ThemeCustomProperties;
  light: ThemeCustomProperties;
  dark: ThemeCustomProperties;
}

/**
 * A scheme's neutral tones, every role derived from the solid. `createTheme()` takes a tone for
 * both schemes or for neither, so the roles of a tone set in one scheme only are written as
 * that scheme's tokens: the other scheme keeps its built-in tone.
 */
function toNeutralToneTokens(
  state: PlaygroundState,
  scheme: Scheme,
): ThemeCustomProperties {
  const tones = withoutUnset(state.neutralTones[scheme]);

  return isEmpty(tones) ? {} : createThemeTokens({ tones })[scheme];
}

function toThemeParts(
  state: PlaygroundState,
  options?: { isReducedMotion?: boolean },
): PlaygroundThemeParts {
  return {
    tones: withoutUnset(state.tones),
    shared: toGlobalTokens(state, options),
    light: {
      ...toNeutralToneTokens(state, 'light'),
      ...withoutUnset(state.schemeColors.light),
    },
    dark: {
      ...toNeutralToneTokens(state, 'dark'),
      ...withoutUnset(state.schemeColors.dark),
    },
  };
}

/** The `createTheme()` options of the settings; `undefined` when nothing differs (built-in) */
function toThemeOptions(
  state: PlaygroundState,
  options?: { isReducedMotion?: boolean },
): CreateThemeOptions | undefined {
  const { tones, shared, light, dark } = toThemeParts(state, options);
  const theme: CreateThemeOptions = {
    ...(!isEmpty(tones) && { tones }),
    ...(!isEmpty(shared) || !isEmpty(light)
      ? { light: { ...shared, ...light } }
      : {}),
    ...(!isEmpty(shared) || !isEmpty(dark)
      ? { dark: { ...shared, ...dark } }
      : {}),
  };

  return isEmpty(theme) ? undefined : theme;
}

// ========== Export ==========

const IDENTIFIER__REGEX = /^[A-Za-z_$][\w$]*$/;

/** A JS object literal in the repository's style: bare keys, single quotes, 2 spaces */
function toObjectLiteral(value: unknown, indent = ''): string {
  if (typeof value === 'string') return `'${value.replace(/'/g, "\\'")}'`;
  if (typeof value !== 'object' || value === null) return String(value);

  const entries = Object.entries(value);

  if (entries.length === 0) return '{}';

  const innerIndent = `${indent}  `;
  const lines = entries.map(([key, entry]) => {
    const name = IDENTIFIER__REGEX.test(key) ? key : `'${key}'`;

    return `${innerIndent}${name}: ${toObjectLiteral(entry, innerIndent)},`;
  });

  return `{\n${lines.join('\n')}\n${indent}}`;
}

/**
 * The theme as code: the scheme-independent tokens once, as `sharedTokens`, spread into both
 * schemes (`createTheme()` takes tokens per scheme)
 */
function toThemeDeclarations(
  parts: PlaygroundThemeParts,
  themeDeclaration: string,
): string[] {
  const hasShared = !isEmpty(parts.shared);
  const schemeLiteral = (tokens: ThemeCustomProperties) => {
    if (!hasShared) return toObjectLiteral(tokens, '  ');
    if (isEmpty(tokens)) return 'sharedTokens';

    return toObjectLiteral(tokens, '  ').replace(
      '{\n',
      '{\n    ...sharedTokens,\n',
    );
  };

  const themeLines = [
    !isEmpty(parts.tones) && `  tones: ${toObjectLiteral(parts.tones, '  ')},`,
    (hasShared || !isEmpty(parts.light)) &&
      `  light: ${schemeLiteral(parts.light)},`,
    (hasShared || !isEmpty(parts.dark)) &&
      `  dark: ${schemeLiteral(parts.dark)},`,
  ].filter(Boolean);

  return [
    ...(hasShared
      ? [
          '// Shape, type, spacing, states and motion: the same in light and dark',
          `const sharedTokens = ${toObjectLiteral(parts.shared)};`,
          '',
        ]
      : []),
    `${themeDeclaration} = {`,
    ...(themeLines as string[]),
    '};',
  ];
}

function toCreateThemeCode(parts: PlaygroundThemeParts): string {
  return [
    "import { createTheme } from '@mainset/ui-core/theme';",
    '',
    ...toThemeDeclarations(parts, 'const appTheme'),
    '',
    '// The CSS text: render it in a <style> in <head>, or write it to a stylesheet',
    'const appThemeCss = createTheme(appTheme);',
  ].join('\n');
}

function toReactCode(parts: PlaygroundThemeParts): string {
  return [
    "import { MainSetProvider } from '@mainset/react/containers';",
    "import type { MainSetTheme } from '@mainset/react/containers';",
    '',
    ...toThemeDeclarations(parts, 'const APP_THEME: MainSetTheme'),
    '',
    'function App({ children }: { children: React.ReactNode }) {',
    '  return <MainSetProvider theme={APP_THEME}>{children}</MainSetProvider>;',
    '}',
  ].join('\n');
}

/** `createTheme()`'s minified CSS, one declaration per line, for reading */
function formatCss(css: string): string {
  let formatted = '';
  let depth = 0;
  const indent = () => '  '.repeat(depth);

  for (const character of css) {
    if (character === '{') {
      depth += 1;
      formatted += ` {\n${indent()}`;
    } else if (character === '}') {
      depth -= 1;
      formatted = `${formatted.trimEnd()}\n${indent()}}\n${depth === 0 ? '\n' : indent()}`;
    } else if (character === ';') {
      formatted += `;\n${indent()}`;
    } else {
      formatted += character;
    }
  }

  return formatted
    .split('\n')
    .map((line) =>
      line.trimStart().startsWith('--') ? line.replace(':', ': ') : line,
    )
    .filter((line) => line.trim() !== '')
    .join('\n')
    .replace(/\n}\n(?=\S)/g, '\n}\n\n');
}

// ========== The page's values (what the pickers show) ==========

type SchemeColors = Record<Scheme, Partial<Record<string, string>>>;

/**
 * The page's colors of these tokens in both schemes, as `#rrggbb` (`#rrggbbaa` when translucent),
 * read from an element of each scheme: what no setting changed but a theme moved is among them, as
 * the grays, which take a trace of the brand's hue.
 */
function readPageColors(names: readonly string[]): SchemeColors {
  const colors: SchemeColors = { light: {}, dark: {} };

  for (const scheme of ['light', 'dark'] as const) {
    const probe = document.createElement('div');

    probe.dataset.theme = scheme;
    probe.hidden = true;
    document.body.append(probe);

    const computed = getComputedStyle(probe);

    for (const name of names) {
      const color = parseColor(computed.getPropertyValue(name).trim());

      if (color) colors[scheme][name] = formatHex(color);
    }

    probe.remove();
  }

  return colors;
}

/**
 * The same without the runtime theme, whose `<style>` is switched off for the moment: a color
 * already changed in the playground still has its built-in value here.
 */
function readBuiltInColors(names: readonly string[]): SchemeColors {
  // NOTE: `MainSetProvider` marks its `<style>` with an attribute, `applyTheme()` with the id
  const themeStyle = document.querySelector<HTMLStyleElement>(
    `style[data-ms-theme], #${THEME_STYLE_ID}`,
  );

  if (!themeStyle) return readPageColors(names);

  const wasDisabled = themeStyle.disabled;

  themeStyle.disabled = true;
  const colors = readPageColors(names);
  themeStyle.disabled = wasDisabled;

  return colors;
}

/** The color of a brand tone in a scheme, if it's set */
function toneColor(
  state: PlaygroundState,
  tone: PlaygroundTone,
  scheme: Scheme,
): string | undefined {
  const color = state.tones[tone];

  return typeof color === 'object' ? color[scheme] : color;
}

/** The preset whose brand color is set; `undefined`: a color of the visitor's own */
function currentPreset(state: PlaygroundState): ThemePreset | undefined {
  const { primary } = state.tones;

  return PRESET_IDS.find((id) => {
    const preset = PRESET__PRIMARY[id];

    if (!preset || !primary) return !preset && !primary;

    return (
      preset.light === toneColor(state, 'primary', 'light') &&
      preset.dark === toneColor(state, 'primary', 'dark')
    );
  });
}

/** The tokens the settings' theme sets, per scheme (derived tone roles included) */
function readThemeTokens(
  state: PlaygroundState,
): Record<Scheme, ThemeCustomProperties> {
  return createThemeTokens(toThemeOptions(state) ?? {});
}

/**
 * Changes per panel section, for the count on its header (`bySection`), and how many of them
 * are in the controls shown only with "Show all tokens" (`hidden`)
 */
function countChanges(state: PlaygroundState) {
  const schemeColorNames = [
    ...Object.keys(withoutUnset(state.schemeColors.light)),
    ...Object.keys(withoutUnset(state.schemeColors.dark)),
  ];
  const countColors = (isInGroup: (name: string) => boolean) =>
    schemeColorNames.filter(isInGroup).length;
  const count = (...isChanged: boolean[]) => isChanged.filter(Boolean).length;
  const countSet = (record: object) =>
    Object.keys(withoutUnset(record as Record<string, unknown>)).length;
  const countNumbers = (tokens: readonly NumberToken[]) =>
    tokens.filter((token) => {
      const value = state.numbers[token];

      return isSet(value) && value !== NUMBER_TOKENS[token].value;
    }).length;

  // NOTE: per section, the changes in its first controls (always shown) and in the rest
  const sections = {
    tones: [countSet(state.tones), 0],
    neutralTones: [
      0,
      countSet(state.neutralTones.light) + countSet(state.neutralTones.dark),
    ],
    surfaces: [0, countColors((name) => SURFACE_TOKENS.includes(name))],
    components: [
      0,
      countColors((name) =>
        (COMPONENT_COLOR_TOKENS as readonly string[]).includes(name),
      ),
    ],
    shape: [
      count(state.roundness !== 1, state.borderWidth !== 1),
      countSet(state.radii) +
        countSet(state.componentRadii) +
        countSet(state.borderWidths),
    ],
    typography: [
      count(state.fontFamily !== 'onest', state.typeScale !== 1),
      count(
        state.monoFamily !== 'jetbrains',
        state.buttonWeight !== null,
        state.letterSpacing !== 0,
      ) +
        countSet(state.fontWeights) +
        countNumbers(TYPOGRAPHY_NUMBER_TOKENS),
    ],
    spacing: [count(state.density !== 1), countSet(state.spacingScales)],
    states: [
      0,
      count(isSet(state.buttonEdge)) +
        countNumbers([
          ...STATE_NUMBER_TOKENS,
          ...PRESS_NUMBER_TOKENS,
          ...HOVER_NUMBER_TOKENS,
        ]),
    ],
    motion: [count(state.motion !== 1), count(state.easing !== 'builtIn')],
  } satisfies Record<string, [number, number]>;

  type SectionId = keyof typeof sections;
  const entries = Object.entries(sections) as [SectionId, [number, number]][];

  return {
    bySection: Object.fromEntries(
      entries.map(([id, [shown, more]]) => [id, shown + more]),
    ) as Record<SectionId, number>,
    hidden: entries.reduce((sum, [, [, more]]) => sum + more, 0),
  };
}

type PanelSectionId = keyof ReturnType<typeof countChanges>['bySection'];

export {
  BORDER_WIDTH_STEPS,
  BORDER_WIDTH__PX_BY_STEP,
  BUTTON_EDGE__PERCENT,
  BUTTON_WEIGHTS,
  EASING_PRESET_IDS,
  FONT_WEIGHTS,
  FONT_WEIGHT_NAMES,
  HOVER_NUMBER_TOKENS,
  PRESS_NUMBER_TOKENS,
  COMPONENT_COLOR_TOKENS,
  COMPONENT_RADIUS_TOKENS,
  DEFAULT_PLAYGROUND_STATE,
  FONT_FAMILY_IDS,
  MONO_FAMILY_IDS,
  PLAYGROUND_TONES,
  PRESET_IDS,
  PRESET__PRIMARY,
  RADIUS__PX_BY_STEP,
  RADIUS_CHOICES,
  RADIUS_STEPS,
  NEUTRAL_TONES,
  NUMBER_TOKENS,
  STATE_NUMBER_TOKENS,
  TYPOGRAPHY_NUMBER_TOKENS,
  SCHEME_COLOR_TOKENS,
  SPACING_GROUPS,
  SURFACE_TOKEN_GROUPS,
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
};
export type {
  BorderWidthStep,
  ButtonWeight,
  EasingPresetId,
  FontWeight,
  ComponentRadiusToken,
  FontFamilyId,
  MonoFamilyId,
  PanelSectionId,
  RadiusChoice,
  NeutralTone,
  NumberToken,
  SurfaceTokenGroup,
  PlaygroundState,
  PlaygroundThemeParts,
  PlaygroundTone,
  RadiusStep,
  Scheme,
  SchemeColors,
  SpacingGroup,
};
