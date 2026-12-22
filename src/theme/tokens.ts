import { Platform, ViewStyle } from "react-native";
import { liteShadow } from "@/src/utils/devicePerformance";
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
  liteShadow(`0px ${offsetY}px ${blur}px 0px ${color}`);

const OUTER_SHADOW =
  /^(-?[\d.]+)(?:px)?\s+(-?[\d.]+)(?:px)?\s+([\d.]+)(?:px)?\s+0(?:px)?\s+(\S.*)$/;

/**
 * Style of one outer shadow, given as a CSS box shadow.
 *
 * iOS paints every `boxShadow` into a bitmap on the main thread, again each
 * time the view gets a new size. A screen full of cards freezes while it
 * opens. There the shadow becomes a native layer shadow, drawn by the GPU.
 * `fill` is the color under the content (the end of a gradient): with an
 * opaque background iOS knows the outline and does not have to trace it.
 */
export const castShadow = (css?: string, fill?: string): ViewStyle => {
  if (!css) return {};
  const parts = Platform.OS === "ios" ? OUTER_SHADOW.exec(css) : null;
  if (!parts) return { boxShadow: css };
  const [, x, y, blur, color] = parts;
  return {
    shadowColor: color,
    shadowOffset: { width: Number(x), height: Number(y) },
    shadowOpacity: 1,
    // A CSS blur is twice the radius of a layer shadow.
    shadowRadius: Number(blur) / 2,
    ...(fill ? { backgroundColor: fill } : null),
  };
};

/** `shadow` as a ready style. Not for views with `overflow: "hidden"`. */
export const dropShadow = (
  color: string,
  offsetY?: number,
  blur?: number,
  fill?: string,
): ViewStyle => castShadow(shadow(color, offsetY, blur), fill);

/** Lighter top edge that makes buttons and tiles look raised. */
export const gloss = (opacity = 0.45) =>
  `inset 0px 1.5px 1px 0px rgba(255, 255, 255, ${opacity})`;
