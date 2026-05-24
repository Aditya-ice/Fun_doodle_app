export const colors = {
  cream: '#FFF8F2',
  creamDeep: '#FDE8E0',
  creamDark: '#F5DDD3',

  blush: '#E8A0B4',
  blushLight: '#F4C8D4',
  blushDeep: '#D4537E',
  blushMuted: '#C4899A',

  espresso: '#3A2030',
  mocha: '#6A4A5A',
  latte: '#8A6878',
  dust: '#B09AA8',
  silk: '#E8D8E0',

  palette: {
    ember: '#E8593C',
    honey: '#F2A623',
    sage: '#5DCAA5',
    ocean: '#378ADD',
    rose: '#D4537E',
    lavender: '#7F77DD',
    charcoal: '#2C2C2A',
    stone: '#B4B2A9',
  },

  online: '#5DCAA5',
  drawing: '#D4537E',
  offline: '#B4B2A9',
  error: '#D94D4D',
  white: '#FFFFFF',
  canvasPaper: '#FFFCFA',
  overlay: 'rgba(58, 32, 48, 0.4)',
};

export const darkColors = {
  cream: '#1A1014',
  creamDeep: '#241820',
  creamDark: '#2E1E28',

  blush: '#C4899A',
  blushLight: '#3A2030',
  blushDeep: '#E8A0B4',
  blushMuted: '#8A6070',

  espresso: '#F0E4E8',
  mocha: '#C4AAB8',
  latte: '#9A7888',
  dust: '#6A5060',
  silk: '#3A2832',

  online: '#5DCAA5',
  drawing: '#D4537E',
  offline: '#B4B2A9',
  error: '#D94D4D',
  white: '#FFFFFF',
  canvasPaper: '#2A2024',
  overlay: 'rgba(10, 6, 8, 0.6)',
};

export const gradientColors = ['#FFF5F0', '#FDE8E0', '#F5E6F0', '#EDE4F8'] as const;
export const darkGradientColors = ['#1A1014', '#201418', '#1E1620', '#1A1422'] as const;

export const typography = {
  displayLarge: {
    fontFamily: 'PlayfairDisplay_600SemiBold',
    fontSize: 32,
    lineHeight: 40,
    letterSpacing: -0.5,
  },
  displayMedium: {
    fontFamily: 'PlayfairDisplay_500Medium',
    fontSize: 26,
    lineHeight: 34,
    letterSpacing: -0.3,
  },
  displaySmall: {
    fontFamily: 'PlayfairDisplay_500Medium',
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -0.2,
  },
  titleLarge: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 18,
    lineHeight: 24,
  },
  titleMedium: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 16,
    lineHeight: 22,
  },
  body: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 15,
    lineHeight: 22,
  },
  bodySmall: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 13,
    lineHeight: 18,
  },
  caption: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 11,
    lineHeight: 16,
  },
  label: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 13,
    lineHeight: 16,
    letterSpacing: 0.3,
  },
  code: {
    fontFamily: 'DMMono_400Regular',
    fontSize: 28,
    lineHeight: 36,
    letterSpacing: 8,
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
};

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,
};

export const shadows = {
  card: {
    shadowColor: '#5A283C',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 3,
  },
  elevated: {
    shadowColor: '#5A283C',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 32,
    elevation: 8,
  },
  subtle: {
    shadowColor: '#5A283C',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  glow: (color: string) => ({
    shadowColor: color,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 4,
  }),
};

export const springs = {
  default: { damping: 20, stiffness: 300, mass: 0.8 },
  gentle: { damping: 25, stiffness: 200, mass: 1 },
  bouncy: { damping: 12, stiffness: 400, mass: 0.6 },
  quick: { damping: 30, stiffness: 500, mass: 0.5 },
};

export const DRAWING_PALETTE = Object.values(colors.palette);
export const BRUSH_SIZES = [2, 4, 8, 12] as const;
export const MAX_UNDO_DEPTH = 30;
