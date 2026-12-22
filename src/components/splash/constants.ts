import type { ColorSchemeName } from "react-native";

/**
 * These three describe the native splash and must match the
 * `expo-splash-screen` plugin in app.json and android/app/src/main/res.
 */
export const NATIVE_LOGO_WIDTH = 180;
const NATIVE_COLOR_LIGHT = "#1B5AEB";
const NATIVE_COLOR_DARK = "#173B98";

/** Height of the logo art for a width of 1. */
export const LOGO_RATIO = 112 / 720;

/** The native splash fades over an identical frame, then motion starts. */
export const NATIVE_FADE_MS = 120;
/** Never keep the native splash for a logo that does not load. */
export const LOGO_TIMEOUT_MS = 700;
/** Shortest time on screen, so the entrance is not cut off. */
export const MIN_VISIBLE_MS = 1100;
/** Only a slow start gets a spinner. */
export const LOADER_DELAY_MS = 1600;
export const EXIT_MS = 320;

export const nativeSplashColor = (scheme: ColorSchemeName) =>
  scheme === "dark" ? NATIVE_COLOR_DARK : NATIVE_COLOR_LIGHT;
