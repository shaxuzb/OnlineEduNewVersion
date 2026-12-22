import React, { memo, useEffect } from "react";
import {
  Animated,
  DimensionValue,
  Easing,
  StyleProp,
  useAnimatedValue,
  ViewStyle,
} from "react-native";

const PULSE_DURATION_MS = 900;

type SkeletonBlockProps = {
  color: string;
  width?: DimensionValue;
  height?: DimensionValue;
  radius?: number;
  style?: StyleProp<ViewStyle>;
};

/**
 * Loading placeholder that pulses its opacity on the native driver. The older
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
  const opacity = useAnimatedValue(1);

  useEffect(() => {
    const fade = (toValue: number) =>
      Animated.timing(opacity, {
        toValue,
        duration: PULSE_DURATION_MS,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      });
    const pulse = Animated.loop(Animated.sequence([fade(0.45), fade(1)]));
    pulse.start();

    return () => pulse.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        { width, height, borderRadius: radius, backgroundColor: color },
        style,
        { opacity },
      ]}
    />
  );
};

export default memo(SkeletonBlock);
