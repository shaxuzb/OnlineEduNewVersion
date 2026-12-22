import { s } from "./scale";

export const space = {
  xxs: s(4),
  xs: s(8),
  sm: s(12),
  md: s(16),
  lg: s(20),
  xl: s(24),
  xxl: s(32),
} as const;

/** Gap between the screen edge and its content. */
export const GUTTER = s(16);

export const radius = {
  sm: s(12),
  md: s(16),
  lg: s(22),
  xl: s(30),
  pill: 999,
} as const;

/** One file per weight. Never combine these with `fontWeight`. */
export const font = {
  medium: "Figtree-Medium",
  semibold: "Figtree-SemiBold",
  bold: "Figtree-Bold",
} as const;

/** `boxShadow` can be tinted and looks the same on both platforms. */
export const shadow = (color: string, offsetY = 8, blur = 18) =>
  `0px ${offsetY}px ${blur}px 0px ${color}`;

/** Lighter top edge that makes buttons and tiles look raised. */
export const gloss = (opacity = 0.45) =>
  `inset 0px 1.5px 1px 0px rgba(255, 255, 255, ${opacity})`;
