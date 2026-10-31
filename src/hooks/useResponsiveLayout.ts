import { useMemo } from "react";
import { useWindowDimensions } from "react-native";

const COMPACT_MAX_WIDTH = 360;
const TABLET_MIN_WIDTH = 600;
const WIDE_TABLET_MIN_WIDTH = 900;
/** Content stops growing past this width so tablets keep phone proportions. */
const MAX_CONTENT_WIDTH = 820;

export type ResponsiveLayout = {
  width: number;
  isCompact: boolean;
  isTablet: boolean;
  /** Width the screen content should use, capped on tablets. */
  contentWidth: number;
  /** Columns for card grids. */
  gridColumns: 2 | 3 | 4;
};

export const useResponsiveLayout = (): ResponsiveLayout => {
  const { width } = useWindowDimensions();

  return useMemo(() => {
    const isTablet = width >= TABLET_MIN_WIDTH;
    let gridColumns: ResponsiveLayout["gridColumns"] = 2;
    if (width >= WIDE_TABLET_MIN_WIDTH) gridColumns = 4;
    else if (isTablet) gridColumns = 3;

    return {
      width,
      isCompact: width < COMPACT_MAX_WIDTH,
      isTablet,
      contentWidth: Math.min(width, MAX_CONTENT_WIDTH),
      gridColumns,
    };
  }, [width]);
};

export default useResponsiveLayout;
