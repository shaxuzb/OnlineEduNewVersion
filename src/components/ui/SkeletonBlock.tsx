import React, { memo, useEffect } from "react";
import { DimensionValue, StyleProp, ViewStyle } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

const PULSE_DURATION_MS = 900;

type SkeletonBlockProps = {
  color: string;
  width?: DimensionValue;
  height?: DimensionValue;
  radius?: number;
  style?: StyleProp<ViewStyle>;
};

/**
 * Loading placeholder that pulses its opacity on the UI thread. The older
 * `Skeleton` interpolates a color on the JS thread every frame, which adds up
 * when a screen shows a dozen of them.
 */
const SkeletonBlock = ({
  color,
  width = "100%",
  height = 16,
  radius = 8,
  style,
}: SkeletonBlockProps) => {
  const opacity = useSharedValue(1);

  useEffect(() => {
    opacity.value = withRepeat(
      withTiming(0.45, {
        duration: PULSE_DURATION_MS,
        easing: Easing.inOut(Easing.quad),
      }),
      -1,
      true,
    );

    return () => cancelAnimation(opacity);
  }, [opacity]);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View
      style={[
        { width, height, borderRadius: radius, backgroundColor: color },
        style,
        animatedStyle,
      ]}
    />
  );
};

export default memo(SkeletonBlock);
