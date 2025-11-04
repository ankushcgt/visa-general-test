export type ColorScheme = {
  // Primary colors
  primary: string;
  primaryDark: string;
  primaryLight: string;

  // Secondary colors
  secondary: string;
  secondaryDark: string;
  secondaryLight: string;

  // Status colors
  success: string;
  error: string;
  warning: string;
  info: string;

  // Neutral colors
  background: string;
  surface: string;
  surfaceElevated: string;

  // Text colors
  textPrimary: string;
  textSecondary: string;
  textTertiary: string;
  textInverse: string;

  // Border colors
  border: string;
  borderFocus: string;
  borderError: string;

  // Input colors
  inputBackground: string;
  inputBorder: string;
  inputPlaceholder: string;
  inputFocus: string;

  // Shadow colors
  shadowLight: string;
  shadowMedium: string;
  shadowDark: string;

  // Disabled state
  disabled: string;
  disabledText: string;
};

const lightColors: ColorScheme = {
  // Primary colors
  primary: '#2563EB', // Vibrant blue
  primaryDark: '#1E40AF',
  primaryLight: '#3B82F6',

  // Secondary colors
  secondary: '#7C3AED', // Purple
  secondaryDark: '#6D28D9',
  secondaryLight: '#8B5CF6',

  // Status colors
  success: '#10B981', // Green
  error: '#EF4444', // Red
  warning: '#F59E0B', // Amber
  info: '#3B82F6', // Blue

  // Neutral colors
  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',

  // Text colors
  textPrimary: '#1E293B',
  textSecondary: '#64748B',
  textTertiary: '#94A3B8',
  textInverse: '#FFFFFF',

  // Border colors
  border: '#E2E8F0',
  borderFocus: '#2563EB',
  borderError: '#EF4444',

  // Input colors
  inputBackground: '#FFFFFF',
  inputBorder: '#CBD5E1',
  inputPlaceholder: '#94A3B8',
  inputFocus: '#2563EB',

  // Shadow colors
  shadowLight: 'rgba(0, 0, 0, 0.05)',
  shadowMedium: 'rgba(0, 0, 0, 0.1)',
  shadowDark: 'rgba(0, 0, 0, 0.15)',

  // Disabled state
  disabled: '#CBD5E1',
  disabledText: '#94A3B8',
};

const darkColors: ColorScheme = {
  // Primary colors
  primary: '#3B82F6', // Lighter blue for dark mode
  primaryDark: '#2563EB',
  primaryLight: '#60A5FA',

  // Secondary colors
  secondary: '#8B5CF6', // Lighter purple
  secondaryDark: '#7C3AED',
  secondaryLight: '#A78BFA',

  // Status colors
  success: '#10B981', // Green
  error: '#EF4444', // Red
  warning: '#F59E0B', // Amber
  info: '#3B82F6', // Blue

  // Neutral colors
  background: '#0F172A', // Dark slate
  surface: '#1E293B', // Darker slate
  surfaceElevated: '#334155', // Even darker for elevated surfaces

  // Text colors
  textPrimary: '#F1F5F9', // Light gray
  textSecondary: '#CBD5E1', // Medium gray
  textTertiary: '#94A3B8', // Darker gray
  textInverse: '#0F172A', // Dark for light text on dark bg

  // Border colors
  border: '#334155', // Dark border
  borderFocus: '#3B82F6', // Blue focus
  borderError: '#EF4444', // Red error

  // Input colors
  inputBackground: '#1E293B', // Dark surface
  inputBorder: '#334155', // Dark border
  inputPlaceholder: '#64748B', // Medium gray
  inputFocus: '#3B82F6', // Blue focus

  // Shadow colors
  shadowLight: 'rgba(0, 0, 0, 0.3)',
  shadowMedium: 'rgba(0, 0, 0, 0.4)',
  shadowDark: 'rgba(0, 0, 0, 0.5)',

  // Disabled state
  disabled: '#475569', // Dark gray
  disabledText: '#64748B', // Medium gray
};

// Default export for backward compatibility (light theme)
export const colors = lightColors;

// Function to get colors based on theme
export const getColors = (theme: 'light' | 'dark'): ColorScheme => {
  return theme === 'dark' ? darkColors : lightColors;
};
