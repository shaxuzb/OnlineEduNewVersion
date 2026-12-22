import { useMemo } from "react";
import { useTheme } from "@/src/context/ThemeContext";
import { getPalette, Palette } from "./palette";

export * from "./illustrations";
export * from "./palette";
export * from "./scale";
export * from "./subjects";
export * from "./tokens";

/** Colors for the active color scheme. */
export const usePalette = (): Palette => getPalette(useTheme().isDark);

/**
 * Styles built from the palette, rebuilt only when the scheme changes.
 * Declare the factory outside the component.
 */
export const useStyles = <T>(factory: (palette: Palette) => T): T => {
  const palette = usePalette();
  return useMemo(() => factory(palette), [factory, palette]);
};
