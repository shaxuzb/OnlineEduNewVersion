import React, { memo, ReactNode, useEffect } from "react";
import { StyleProp, ViewStyle } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { useScreenFocused } from "@/src/hooks/useScreenFocused";

type FloatingProps = {
  children?: ReactNode;
  /** How far it drifts, in points. */
  distance?: number;
  duration?: number;
  style?: StyleProp<ViewStyle>;
};

/** Slow drift for hero art. Stops while the screen is not in view. */
const Floating = ({
  children,
  distance = 7,
  duration = 2400,
  style,
}: FloatingProps) => {
  const isFocused = useScreenFocused();
  const offset = useSharedValue(0);

  useEffect(() => {
    if (!isFocused) return;
    offset.value = withRepeat(
      withTiming(-distance, { duration, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
    return () => cancelAnimation(offset);
  }, [distance, duration, isFocused, offset]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: offset.value }],
  }));

  return (
    <Animated.View pointerEvents="none" style={[style, animatedStyle]}>
      {children}
    </Animated.View>
  );
};

export default memo(Floating);
