import { moderateScale } from "react-native-size-matters";

export const TAB_BAR_HEIGHT = moderateScale(64);
/** Gap between the floating bar and the bottom inset. */
export const TAB_BAR_BOTTOM_GAP = moderateScale(8);
export const TAB_ICON_SIZE = moderateScale(24);
export const TAB_LABEL_SIZE = moderateScale(10.5);

export const CENTER_BUTTON_SIZE = moderateScale(48);
export const CENTER_BUTTON_HALO = moderateScale(4);
/** How far the center button rises above the bar. */
export const CENTER_BUTTON_RISE = moderateScale(18);

/**
 * Space the floating bar covers at the bottom of every tab scene. Screens get
 * it as bottom padding so their last row never hides under the bar.
 */
export const getTabBarOccupiedHeight = (bottomInset: number) =>
  TAB_BAR_HEIGHT + TAB_BAR_BOTTOM_GAP + bottomInset;
