export interface ThemeColors {
  // Background colors
  background: string;
  surface: string;
  card: string;

  // Text colors
  text: string;
  textSecondary: string;
  textMuted: string;

  // Primary colors
  primary: string;
  primarySecondary: string;
  primaryLight: string;
  primaryDark: string;

  // Status colors
  success: string;
  warning: string;
  error: string;
  info: string;

  // Border and divider colors
  border: string;
  divider: string;

  // Input colors
  inputBackground: string;
  inputBorder: string;
  placeholder: string;

  // Shadow colors
  shadow: string;

  // Navigation colors
  tabBarBackground: string;
  tabBarActive: string;
  tabBarInactive: string;

  ripple: string;
}

export interface Theme {
  colors: ThemeColors;
  isDark: boolean;
}

export type ThemeMode = "light" | "dark" | "system";
