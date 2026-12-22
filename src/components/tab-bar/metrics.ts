import { Platform } from "react-native";
import { s } from "@/src/theme";

export const TAB_BAR_HEIGHT = s(70);
/** How far the bump around the center button rises above the bar. */
export const CENTER_RISE = s(14);
export const TAB_BAR_RADIUS = s(28);
export const TAB_BAR_SIDE_GAP = s(12);
export const TAB_BAR_MAX_WIDTH = 640;
export const TAB_ICON_SIZE = 22;
export const TAB_LABEL_SIZE = 11.5;
export const CENTER_BUTTON_SIZE = s(46);

/**
 * Gap under the floating bar. It may overlap the iOS home indicator area, but
 * must stay clear of the Android navigation buttons.
 */
export const getTabBarBottomGap = (bottomInset: number) =>
  Platform.OS === "ios"
    ? Math.max(bottomInset - s(16), s(12))
    : bottomInset + s(8);
