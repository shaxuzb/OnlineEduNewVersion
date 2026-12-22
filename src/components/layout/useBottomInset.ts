import { BottomTabBarHeightContext } from "@react-navigation/bottom-tabs";
import { useContext } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/**
 * Space the floating tab bar (inside the tabs) or the system bar (elsewhere)
 * covers at the bottom. Lists add it to their padding so that the last row
 * can scroll clear of it.
 */
export const useBottomInset = () => {
  const { bottom } = useSafeAreaInsets();
  return useContext(BottomTabBarHeightContext) ?? bottom;
};
