import { DynamicColorIOS, type ColorValue } from 'react-native';

// Two palettes with the same keys. Light is the primary one (blue and white, as in the reference).
const light = {
  background: '#F2F2F7', // iOS grouped background
  groupedBackground: '#F2F2F7',
  surface: '#FFFFFF',
  separator: '#E5E5EA',
  track: '#E9ECF1', // empty part of rings and meters
  surfaceRaised: '#F1F4F8',
  thumb: '#FFFFFF', // selected capsule of SegmentedControl, on track
  border: '#DCE2EA',
  text: '#0F1B2D',
  textSecondary: '#5A6577',
  textMuted: '#97A1B1',

  accent: '#2B6CB0', // primary blue (buttons, active tab)
  accentText: '#FFFFFF', // text on the blue button
  accentSoft: 'rgba(43, 108, 176, 0.12)',

  pro: '#6D4AE0',
  proSoft: 'rgba(109, 74, 224, 0.10)',

  green: '#16935A',
  greenSoft: 'rgba(22, 147, 90, 0.12)',
  orange: '#C97A06',
  orangeSoft: 'rgba(201, 122, 6, 0.12)',
  red: '#D33244',
  redSoft: 'rgba(211, 50, 68, 0.10)',
  purple: '#7B5BE0',
  purpleSoft: 'rgba(123, 91, 224, 0.12)',
  blue: '#3B6FD8',
  blueSoft: 'rgba(59, 111, 216, 0.12)',
};

export type Palette = typeof light;

const dark: Palette = {
  background: '#000000',
  groupedBackground: '#000000',
  surface: '#1C1C1E',
  separator: '#38383A',
  track: '#2C2C2E',
  surfaceRaised: '#1F2024',
  thumb: '#636366',
  border: '#26282D',
  text: '#FFFFFF',
  textSecondary: '#8E929B',
  textMuted: '#5C6069',

  accent: '#4FC3F7',
  accentText: '#062430',
  accentSoft: 'rgba(79, 195, 247, 0.14)',

  pro: '#B39DFF',
  proSoft: 'rgba(179, 157, 255, 0.12)',

  green: '#34D399',
  greenSoft: 'rgba(52, 211, 153, 0.14)',
  orange: '#F5A524',
  orangeSoft: 'rgba(245, 165, 36, 0.14)',
  red: '#F0566A',
  redSoft: 'rgba(240, 86, 106, 0.14)',
  purple: '#A78BFA',
  purpleSoft: 'rgba(167, 139, 250, 0.14)',
  blue: '#7CA8FF',
  blueSoft: 'rgba(124, 168, 255, 0.14)',
};

export const Palettes = { light, dark } as const;

/**
 * Colors for styles. The app is iOS-only, so every color is a DynamicColorIOS:
 * the system picks the light or dark value for the current scheme (set by
 * Appearance.setColorScheme in useApplyTheme). No manual re-render is needed.
 * When a plain string is required (navigation theme, etc.), use Palettes[scheme].
 */
export const Colors = Object.fromEntries(
  (Object.keys(light) as (keyof Palette)[]).map((key) => [
    key,
    DynamicColorIOS({ light: light[key], dark: dark[key] }),
  ]),
) as Record<keyof Palette, ColorValue>;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;
