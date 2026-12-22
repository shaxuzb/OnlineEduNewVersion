import React, { memo, useCallback } from "react";
import {
  Animated,
  Pressable,
  PressableProps,
  StyleProp,
  useAnimatedValue,
  ViewStyle,
} from "react-native";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const PRESSED_SCALE = 0.97;
const SPRING = {
  damping: 18,
  stiffness: 320,
  mass: 0.6,
  useNativeDriver: true,
} as const;
/** A finger that starts to scroll within this time presses nothing. */
const PRESS_DELAY_MS = 50;

type PressableScaleProps = Omit<PressableProps, "style"> & {
  style?: StyleProp<ViewStyle>;
  /** How far the element shrinks while pressed. */
  pressedScale?: number;
};

/**
 * Pressable that shrinks slightly while held. The native driver runs the
 * animation, so it stays smooth even while JS is busy and, unlike Reanimated 3,
 * does not commit the whole tree on each frame.
 */
const PressableScale = ({
  style,
  pressedScale = PRESSED_SCALE,
  onPressIn,
  onPressOut,
  children,
  ...rest
}: PressableScaleProps) => {
  const scale = useAnimatedValue(1);

  const handlePressIn = useCallback<NonNullable<PressableProps["onPressIn"]>>(
    (event) => {
      Animated.spring(scale, { toValue: pressedScale, ...SPRING }).start();
      onPressIn?.(event);
    },
    [onPressIn, pressedScale, scale],
  );

  const handlePressOut = useCallback<NonNullable<PressableProps["onPressOut"]>>(
    (event) => {
      Animated.spring(scale, { toValue: 1, ...SPRING }).start();
      onPressOut?.(event);
    },
    [onPressOut, scale],
  );

  return (
    <AnimatedPressable
      unstable_pressDelay={PRESS_DELAY_MS}
      {...rest}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[style, { transform: [{ scale }] }]}
    >
      {children}
    </AnimatedPressable>
  );
};

export default memo(PressableScale);
