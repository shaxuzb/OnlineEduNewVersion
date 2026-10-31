import { useMemo } from "react";
import { useTheme } from "../context/ThemeContext";
import { getBrandPalette } from "./brand";

export * from "./brand";
export * from "./tokens";

/** Brand palette for the active color scheme. */
export const useBrandPalette = () => {
  const { isDark } = useTheme();
  return useMemo(() => getBrandPalette(isDark), [isDark]);
};
