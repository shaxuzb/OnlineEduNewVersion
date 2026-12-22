import React, { memo, ReactNode, useEffect } from "react";
import { StyleProp, ViewStyle } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from "react-native-reanimated";

const STEP_MS = 45;
/** Rows further down are off screen, so they skip the animation. */
const MAX_ANIMATED_INDEX = 8;

type AppearProps = {
  children: ReactNode;
  /** Position in a list: each item starts a little after the previous one. */
  index?: number;
  delay?: number;
  /** `rise` for rows and cards, `pop` for 3D art. */
  kind?: "rise" | "pop";
  style?: StyleProp<ViewStyle>;
};

/** Plays once when mounted, on the UI thread. Follows "reduce motion". */
const Appear = ({
  children,
  index = 0,
  delay = 0,
  kind = "rise",
  style,
}: AppearProps) => {
  const animated = index < MAX_ANIMATED_INDEX;
  const progress = useSharedValue(animated ? 0 : 1);

  useEffect(() => {
    if (!animated) return;
    progress.value = withDelay(
      delay + index * STEP_MS,
      kind === "pop"
        ? withSpring(1, { damping: 13, stiffness: 150, mass: 0.8 })
        : withTiming(1, { duration: 320, easing: Easing.out(Easing.cubic) }),
    );
    // First mount only: new props must not replay the entrance.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    const value = progress.value;
    return {
      opacity: Math.min(1, value * 1.4),
      transform: [
        { translateY: (1 - value) * 16 },
        { scale: kind === "pop" ? 0.7 + value * 0.3 : 1 },
      ],
    };
  });

  return (
    <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>
  );
};

export default memo(Appear);
