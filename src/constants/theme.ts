// Приложение только в тёмной теме — палитра снята с референсного видео.
export const Colors = {
  background: '#0B0C0E',
  surface: '#17181B',
  surfaceRaised: '#1F2024',
  border: '#26282D',
  text: '#FFFFFF',
  textSecondary: '#8E929B',
  textMuted: '#5C6069',

  accent: '#4FC3F7', // основной голубой (кнопки, активный таб)
  accentText: '#062430', // текст на голубой кнопке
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
} as const;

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

// Высота плавающего таб-бара + отступ — чтобы контент не уезжал под него
export const TabBarHeight = 64;
