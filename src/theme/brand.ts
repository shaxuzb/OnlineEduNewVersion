/**
 * Brand palette for the redesigned screens.
 *
 * `constants/theme.ts` keeps the generic surface/text colors every screen
 * already uses, the screen background included, so redesigned and older
 * screens share one canvas. This file adds the brand layer on top of it
 * (header gradient, glass surfaces, subject accents, tab bar) for both color
 * schemes.
 */

// Mutable because react-native-linear-gradient types `colors` as `(string | number)[]`.
export type GradientStops = string[];

export type SubjectAccentKey = "blue" | "violet" | "green" | "amber";

export type SubjectAccent = {
  /** Card and icon background. */
  gradient: GradientStops;
  /** Color used on white surfaces (arrow button, progress fill). */
  solid: string;
  /** Soft colored glow under the card. */
  glow: string;
};

export type BrandPalette = {
  headerGradient: GradientStops;
  glass: {
    fill: string;
    border: string;
    track: string;
  };
  onBrand: string;
  onBrandMuted: string;
  /** Section titles on the screen background. */
  heading: string;
  skeleton: string;
  ring: {
    halo: string;
    track: string;
    fill: string;
    core: GradientStops;
  };
  decoration: string;
  tabBar: {
    background: string;
    border: string;
    shadow: string;
    active: string;
    activeBackground: string;
    inactive: string;
    centerGradient: GradientStops;
  };
  subjects: Record<SubjectAccentKey, SubjectAccent>;
};

const lightPalette: BrandPalette = {
  headerGradient: ["#3F72FF", "#2F5BEA", "#2549D6"],
  glass: {
    fill: "rgba(255, 255, 255, 0.16)",
    border: "rgba(255, 255, 255, 0.32)",
    track: "rgba(255, 255, 255, 0.28)",
  },
  onBrand: "#FFFFFF",
  onBrandMuted: "rgba(255, 255, 255, 0.82)",
  heading: "#16245C",
  skeleton: "rgba(47, 91, 234, 0.12)",
  ring: {
    halo: "rgba(255, 255, 255, 0.18)",
    track: "rgba(255, 255, 255, 0.35)",
    fill: "#FFFFFF",
    core: ["#4B7BFF", "#2C55E4"],
  },
  decoration: "rgba(173, 196, 255, 0.85)",
  tabBar: {
    background: "#FFFFFF",
    border: "rgba(47, 91, 234, 0.08)",
    shadow: "rgba(31, 56, 140, 0.16)",
    active: "#2F5BEA",
    activeBackground: "#EAF0FF",
    inactive: "#5B6478",
    centerGradient: ["#4C7DFF", "#2A52E0"],
  },
  subjects: {
    blue: {
      gradient: ["#5A8BFF", "#2F5BEA"],
      solid: "#2F5BEA",
      glow: "rgba(47, 91, 234, 0.32)",
    },
    violet: {
      gradient: ["#A58BFF", "#7257F2"],
      solid: "#6E54EE",
      glow: "rgba(114, 87, 242, 0.32)",
    },
    green: {
      gradient: ["#5EDBAE", "#26AE7C"],
      solid: "#1F9E6F",
      glow: "rgba(38, 174, 124, 0.3)",
    },
    amber: {
      gradient: ["#FFCB57", "#F59E1B"],
      solid: "#E58A0C",
      glow: "rgba(245, 158, 27, 0.32)",
    },
  },
};

const darkPalette: BrandPalette = {
  headerGradient: ["#2A4FD1", "#1E3BA8", "#16297A"],
  glass: {
    fill: "rgba(255, 255, 255, 0.08)",
    border: "rgba(255, 255, 255, 0.16)",
    track: "rgba(255, 255, 255, 0.18)",
  },
  onBrand: "#FFFFFF",
  onBrandMuted: "rgba(255, 255, 255, 0.72)",
  heading: "#EEF2FF",
  skeleton: "rgba(255, 255, 255, 0.1)",
  ring: {
    halo: "rgba(255, 255, 255, 0.08)",
    track: "rgba(255, 255, 255, 0.2)",
    fill: "#DCE6FF",
    core: ["#2F5BEA", "#1C3699"],
  },
  decoration: "rgba(124, 152, 255, 0.55)",
  tabBar: {
    background: "#182033",
    border: "rgba(255, 255, 255, 0.06)",
    shadow: "rgba(0, 0, 0, 0.45)",
    active: "#8AA8FF",
    activeBackground: "rgba(138, 168, 255, 0.14)",
    inactive: "#98A2B8",
    centerGradient: ["#4C7DFF", "#2A52E0"],
  },
  subjects: {
    blue: {
      gradient: ["#3F6EEB", "#22409F"],
      solid: "#8AA8FF",
      glow: "rgba(0, 0, 0, 0.4)",
    },
    violet: {
      gradient: ["#8569EE", "#4F37B5"],
      solid: "#B5A3FF",
      glow: "rgba(0, 0, 0, 0.4)",
    },
    green: {
      gradient: ["#35B98A", "#18785A"],
      solid: "#6FE0B4",
      glow: "rgba(0, 0, 0, 0.4)",
    },
    amber: {
      gradient: ["#E9AE3A", "#B8700E"],
      solid: "#FFC963",
      glow: "rgba(0, 0, 0, 0.4)",
    },
  },
};

export const getBrandPalette = (isDark: boolean): BrandPalette =>
  isDark ? darkPalette : lightPalette;
