import { useMemo } from "react";
import type { ViewStyle } from "react-native";
import { useResponsiveLayout } from "@/src/hooks/useResponsiveLayout";
import { GUTTER, s } from "@/src/theme";
import { useBottomInset } from "./useBottomInset";

/** `contentContainerStyle` for any list or scroll view inside a sheet. */
export const useSheetContentStyle = (gap = 12): ViewStyle => {
  const bottomInset = useBottomInset();
  const { width, contentWidth } = useResponsiveLayout();

  return useMemo(
    () => ({
      flexGrow: 1,
      gap: s(gap),
      paddingTop: s(20),
      paddingBottom: bottomInset + s(20),
      // Tablets keep a readable column in the middle.
      paddingHorizontal: GUTTER + (width - contentWidth) / 2,
    }),
    [bottomInset, contentWidth, gap, width],
  );
};
