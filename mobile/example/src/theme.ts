/**
 * Design tokens — colors, spacing, typography used across all screens.
 */

export const Colors = {
  // Dark background palette
  bg: '#0f172a',
  bgCard: '#1e293b',
  bgInput: '#334155',
  border: '#475569',

  // Accent
  primary: '#6366f1',
  primaryDark: '#4f46e5',
  primaryLight: '#818cf8',

  // Status
  success: '#22c55e',
  warning: '#f59e0b',
  error: '#ef4444',
  errorDark: '#dc2626',

  // Text
  textPrimary: '#f1f5f9',
  textSecondary: '#94a3b8',
  textMuted: '#64748b',

  // Role badge colors
  roleBadge: '#312e81',
  roleBadgeText: '#a5b4fc',
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const FontSize = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 18,
  xl: 24,
  xxl: 32,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  full: 9999,
} as const;
