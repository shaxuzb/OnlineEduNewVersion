import React, { memo, ReactNode, useEffect, useMemo } from "react";
import {
  Animated,
  StyleProp,
  StyleSheet,
  useAnimatedValue,
  ViewStyle,
} from "react-native";
import { useReducedMotion } from "react-native-reanimated";

type GlideProps = {
  /** Center of the piece on the board. */
  x: number;
  y: number;
  width: number;
  height: number;
  opacity?: number;
  scale?: number;
  /** Degrees. */
  rotate?: number;
  delay?: number;
  style?: StyleProp<ViewStyle>;
  pointerEvents?: "none" | "auto" | "box-none";
  children?: ReactNode;
};

/**
 * A piece of the board that flies to its new place whenever the place changes.
 * The native driver moves it, so dozens of them stay smooth.
 */
const Glide = ({
  x,
  y,
  width,
  height,
  opacity = 1,
  scale = 1,
  rotate = 0,
  delay = 0,
  style,
  pointerEvents = "none",
  children,
}: GlideProps) => {
  const reduceMotion = useReducedMotion();
  const left = useAnimatedValue(x);
  const top = useAnimatedValue(y);
  const size = useAnimatedValue(scale);
  const turn = useAnimatedValue(rotate);
  const shown = useAnimatedValue(opacity);

  useEffect(() => {
    const targets = [
      [left, x],
      [top, y],
      [size, scale],
      [turn, rotate],
    ] as const;
    if (reduceMotion) {
      targets.forEach(([value, target]) => value.setValue(target));
      shown.setValue(opacity);
      return;
    }
    const move = Animated.parallel([
      ...targets.map(([value, toValue]) =>
        Animated.spring(value, {
          toValue,
          delay,
          damping: 15,
          stiffness: 130,
          mass: 0.8,
          useNativeDriver: true,
        }),
      ),
      Animated.timing(shown, {
        toValue: opacity,
        delay,
        duration: 280,
        useNativeDriver: true,
      }),
    ]);
    move.start();
    return () => move.stop();
  }, [
    delay,
    left,
    opacity,
    reduceMotion,
    rotate,
    scale,
    shown,
    size,
    top,
    turn,
    x,
    y,
  ]);

  const animated = useMemo(
    () => ({
      opacity: shown,
      transform: [
        { translateX: left },
        { translateY: top },
        {
          rotate: turn.interpolate({
            inputRange: [-360, 360],
            outputRange: ["-360deg", "360deg"],
          }),
        },
        { scale: size },
      ],
    }),
    [left, shown, size, top, turn],
  );

  return (
    <Animated.View
      pointerEvents={pointerEvents}
      style={[
        styles.piece,
        { width, height, marginLeft: -width / 2, marginTop: -height / 2 },
        style,
        animated,
      ]}
    >
      {children}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  piece: {
    position: "absolute",
    left: 0,
    top: 0,
    alignItems: "center",
    justifyContent: "center",
  },
});

export default memo(Glide);
