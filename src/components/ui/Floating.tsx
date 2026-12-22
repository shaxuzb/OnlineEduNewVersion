import React, { memo, ReactNode, useEffect } from "react";
import {
  Animated,
  Easing,
  StyleProp,
  useAnimatedValue,
  ViewStyle,
} from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { useScreenFocused } from "@/src/hooks/useScreenFocused";
import { isLowEndDevice } from "@/src/utils/devicePerformance";

type FloatingProps = {
  children?: ReactNode;
  /** How far it drifts, in points. */
  distance?: number;
  duration?: number;
  style?: StyleProp<ViewStyle>;
};

/**
 * Slow drift for hero art. Stops while the screen is not in view, and stays
 * still on low-end phones and when the user asked the system to reduce motion.
 */
const Floating = ({
  children,
  distance = 7,
  duration = 2400,
  style,
}: FloatingProps) => {
  const isFocused = useScreenFocused();
  const reduceMotion = useReducedMotion();
  const offset = useAnimatedValue(0);
  const animate = isFocused && !reduceMotion && !isLowEndDevice;

  useEffect(() => {
    if (!animate) return;
    const drift = (toValue: number) =>
      Animated.timing(offset, {
        toValue,
        duration,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      });
    const loop = Animated.loop(Animated.sequence([drift(-distance), drift(0)]));
    loop.start();
    return () => loop.stop();
  }, [animate, distance, duration, offset]);

  return (
    <Animated.View
      pointerEvents="none"
      style={[style, { transform: [{ translateY: offset }] }]}
    >
      {children}
    </Animated.View>
  );
};

export default memo(Floating);
