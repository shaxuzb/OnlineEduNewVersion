import React, { memo, ReactNode, useEffect, useMemo } from "react";
import {
  Animated,
  Easing,
  StyleProp,
  useAnimatedValue,
  View,
  ViewStyle,
} from "react-native";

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

/**
 * Plays once when mounted, on the native driver. Reanimated 3 would keep every
 * finished entrance and apply it again on each scroll step of the screen.
 */
const Appear = ({ index = 0, style, children, ...rest }: AppearProps) =>
  index < MAX_ANIMATED_INDEX ? (
    <Entrance index={index} style={style} {...rest}>
      {children}
    </Entrance>
  ) : (
    <View style={style}>{children}</View>
  );

const Entrance = ({
  children,
  index = 0,
  delay = 0,
  kind = "rise",
  style,
}: AppearProps) => {
  const progress = useAnimatedValue(0);

  useEffect(() => {
    const shared = {
      toValue: 1,
      delay: delay + index * STEP_MS,
      useNativeDriver: true,
    };
    const entrance =
      kind === "pop"
        ? Animated.spring(progress, {
            ...shared,
            damping: 13,
            stiffness: 150,
            mass: 0.8,
          })
        : Animated.timing(progress, {
            ...shared,
            duration: 320,
            easing: Easing.out(Easing.cubic),
          });
    entrance.start();
    return () => entrance.stop();
    // First mount only: new props must not replay the entrance.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const animatedStyle = useMemo(() => {
    // Not clamped: the spring overshoots a little.
    const between = (from: number, to: number) =>
      progress.interpolate({ inputRange: [0, 1], outputRange: [from, to] });
    return {
      opacity: progress.interpolate({
        inputRange: [0, 0.7],
        outputRange: [0, 1],
        extrapolate: "clamp",
      }),
      transform:
        kind === "pop"
          ? [{ translateY: between(16, 0) }, { scale: between(0.7, 1) }]
          : [{ translateY: between(16, 0) }],
    };
  }, [kind, progress]);

  return (
    <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>
  );
};

export default memo(Appear);
