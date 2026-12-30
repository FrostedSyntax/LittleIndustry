import { Platform } from 'react-native';

// Template compatibility exports
export const Colors = {
  light: {
    text: '#000000',
    background: '#ffffff',
    backgroundElement: '#F0F0F3',
    backgroundSelected: '#E0E1E6',
    textSecondary: '#60646C',
    tint: '#0a7ea4',
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: '#0a7ea4',
  },
  dark: {
    text: '#ffffff',
    background: '#000000',
    backgroundElement: '#212225',
    backgroundSelected: '#2E3135',
    textSecondary: '#B0B4BA',
    tint: '#fff',
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: '#fff',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
    regular: 'system-ui',
    bold: 'system-ui',
    semiBold: 'system-ui',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
    regular: 'normal',
    bold: 'normal',
    semiBold: 'normal',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
    regular: 'var(--font-display)',
    bold: 'var(--font-display)',
    semiBold: 'var(--font-display)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  inset: 16,
  gap: 8,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80, default: 60 });
export const MaxContentWidth = 800;

// Game Tokens
export const COLORS = {
  BACKGROUND: '#0B0F17',
  SURFACE: '#151D2A',
  SURFACE_CARD: '#1A2434',
  SURFACE_CARD_HOVER: '#233044',
  SURFACE_BORDER: '#2B394F',
  SURFACE_DIVIDER: '#1F2A3D',

  GOLD: '#F59E0B',
  GOLD_MUTED: '#D97706',
  GOLD_BG: '#451A03',
  PRIMARY: '#3B82F6',
  PRIMARY_LIGHT: '#60A5FA',
  PRIMARY_DARK: '#1D4ED8',

  ACTION_BUILD: '#1E3A8A',
  ACTION_HIRE: '#543014',
  ACTION_UPGRADE: '#4C1D95',
  ACTION_SELL: '#14532D',

  SUCCESS: '#10B981',
  SUCCESS_BG: '#064E3B',
  WARNING: '#F97316',
  WARNING_BG: '#7C2D12',
  DANGER: '#EF4444',
  DANGER_BG: '#7F1D1D',
  INFO: '#06B6D4',

  TEXT_MAIN: '#F8FAFC',
  TEXT_MUTED: '#94A3B8',
  TEXT_SUBTLE: '#64748B',

  SECTOR_LOGGING: '#10B981',
  SECTOR_MASONRY: '#94A3B8',
  SECTOR_SMITHING: '#F97316',
  SECTOR_FARMING: '#EAB308',

  RES_WOOD: '#B45309',
  RES_PLANKS: '#D97706',
  RES_STONE: '#64748B',
  RES_BRICKS: '#EA580C',
  RES_METAL: '#94A3B8',
  RES_BEAMS: '#38BDF8',
  RES_CROPS: '#84CC16',
  RES_FOOD: '#EAB308',
};

export const SPACING = {
  XS: 4,
  SM: 8,
  MD: 12,
  LG: 16,
  XL: 24,
  XXL: 32,
};

export const RADIUS = {
  SM: 6,
  MD: 10,
  LG: 14,
  XL: 20,
  FULL: 9999,
};

export const TYPOGRAPHY = {
  TITLE_HERO: {
    fontSize: 26,
    fontWeight: '800' as const,
    color: COLORS.TEXT_MAIN,
  },
  TITLE_LARGE: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: COLORS.TEXT_MAIN,
  },
  TITLE_MEDIUM: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: COLORS.TEXT_MAIN,
  },
  BODY_REGULAR: {
    fontSize: 14,
    fontWeight: '400' as const,
    color: COLORS.TEXT_MAIN,
  },
  BODY_MUTED: {
    fontSize: 13,
    fontWeight: '400' as const,
    color: COLORS.TEXT_MUTED,
  },
  CAPTION: {
    fontSize: 11,
    fontWeight: '500' as const,
    color: COLORS.TEXT_SUBTLE,
  },
  NUMBER_STAT: {
    fontSize: 18,
    fontWeight: '800' as const,
    color: COLORS.TEXT_MAIN,
  },
};
