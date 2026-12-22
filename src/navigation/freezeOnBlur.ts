import { Platform } from "react-native";

/**
 * Whether screens out of view are frozen.
 *
 * On iOS a frozen screen is taken out of the layout, and coming back lays it
 * out and paints it again in the middle of the back animation. Going back
 * through several screens stutters. Hidden screens there are cheap to keep:
 * their animations already stop on blur. Android gains more than it loses.
 */
export const FREEZE_ON_BLUR = Platform.OS !== "ios";
