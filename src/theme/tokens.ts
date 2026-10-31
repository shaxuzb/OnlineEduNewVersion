import { moderateScale } from "react-native-size-matters";

/** Spacing scale for the redesigned screens; scales gently with the device. */
export const space = {
  xxs: moderateScale(4),
  xs: moderateScale(8),
  sm: moderateScale(12),
  md: moderateScale(16),
  lg: moderateScale(20),
  xl: moderateScale(24),
  xxl: moderateScale(32),
} as const;

export const radius = {
  sm: moderateScale(12),
  md: moderateScale(18),
  lg: moderateScale(24),
  xl: moderateScale(32),
  pill: 999,
} as const;

export const fontSize = {
  caption: moderateScale(12),
  body: moderateScale(14),
  label: moderateScale(16),
  title: moderateScale(18),
  cardTitle: moderateScale(22),
  heading: moderateScale(28),
} as const;

/**
 * Colored soft shadow. `boxShadow` renders the same on iOS and Android under
 * the New Architecture, unlike `elevation`, which cannot be tinted.
 */
export const softShadow = (color: string, offsetY = 10, blur = 24) =>
  `0px ${offsetY}px ${blur}px 0px ${color}`;
