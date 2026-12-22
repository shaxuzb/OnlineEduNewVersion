import { Theme, ThemeColors } from "@/src/types";

// Light theme colors
export const lightColors: ThemeColors = {
  // Background colors
  background: "#F3F6FE",
  surface: "#FFFFFF",
  card: "#FFFFFF",

  // Text colors
  text: "#1F2D63",
  textSecondary: "#56628C",
  textMuted: "#6B769C",

  // Primary colors
  primary: "#1F5CF5",
  primarySecondary: "#E4EDFF",
  primaryLight: "#4A8BFF",
  primaryDark: "#1F4FD0",

  // Status colors
  success: "#12805F",
  warning: "#B06000",
  error: "#BD2632",
  info: "#0F7A82",

  // Border and divider colors
  border: "#E0E8FA",
  divider: "#E6ECFA",

  // Input colors
  inputBackground: "#FFFFFF",
  inputBorder: "#DFE7FB",
  placeholder: "#6B769C",

  // Shadow colors
  shadow: "#000000",

  // Navigation colors
  tabBarBackground: "#FFFFFF",
  tabBarActive: "#1F5CF5",
  tabBarInactive: "#4A57A8",

  ripple: "#0000001F",
};

// Dark theme colors
export const darkColors: ThemeColors = {
  // Background colors
  background: "#10172F",
  surface: "#1C274B",
  card: "#1C274B",

  // Text colors
  text: "#DCE5FF",
  textSecondary: "#9FADD8",
  textMuted: "#8492BF",

  // Primary colors
  primary: "#7FA9FF",
  primarySecondary: "#243A78",
  primaryLight: "#A9C4FF",
  primaryDark: "#4A8BFF",

  // Status colors
  success: "#5FD9AE",
  warning: "#FFC55C",
  error: "#FF8C92",
  info: "#5FD8DE",

  // Border and divider colors
  border: "#2B3866",
  divider: "#2A3661",

  // Input colors
  inputBackground: "#16203F",
  inputBorder: "#2F3D70",
  placeholder: "#8492BF",

  // Shadow colors
  shadow: "#000000",

  // Navigation colors
  tabBarBackground: "#19234A",
  tabBarActive: "#7FA9FF",
  tabBarInactive: "#A9B6E2",

  ripple: "#FFFFFF3D",
};

// Theme objects
export const lightTheme: Theme = {
  colors: lightColors,
  isDark: false,
};

export const darkTheme: Theme = {
  colors: darkColors,
  isDark: true,
};

// Common styles that work with both themes
export const commonStyles = {
  // Border radius values
  borderRadius: {
    small: 8,
    medium: 12,
    large: 16,
    full: 50,
  },

  // Spacing values
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },

  // Font sizes
  fontSize: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 32,
  },

  // Shadow configurations
  shadow: {
    small: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
      elevation: 2,
    },
    medium: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 4,
    },
    large: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 6,
      elevation: 6,
    },
  },
};
