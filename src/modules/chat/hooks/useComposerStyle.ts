import { useReanimatedKeyboardAnimation } from "react-native-keyboard-controller";
import { useAnimatedStyle } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { s } from "@/src/theme";

/**
 * The composer follows the keyboard frame by frame (native-driven on both
 * platforms). The chat area reaches the bottom of the screen, so the keyboard
 * height can be used as is: no layout measuring, no offsets.
 */
export const useComposerStyle = () => {
  const insets = useSafeAreaInsets();
  const { height: keyboardHeight } = useReanimatedKeyboardAnimation();
  // Plain numbers only: the worklet runs on the UI thread, where JS helpers
  // such as `s()` do not exist.
  const restingPadding = Math.max(insets.bottom, s(12));
  const keyboardGap = s(8);
  return useAnimatedStyle(() => ({
    paddingBottom: Math.max(
      restingPadding,
      -keyboardHeight.value + keyboardGap,
    ),
  }));
};
