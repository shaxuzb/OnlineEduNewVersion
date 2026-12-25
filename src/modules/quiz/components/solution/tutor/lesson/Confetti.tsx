import React, { memo, useEffect } from "react";
import {
  Animated,
  Easing,
  StyleSheet,
  useAnimatedValue,
  View,
} from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { isLowEndDevice } from "@/src/utils/devicePerformance";

const COUNT = 24;
const FALL = 460;
const COLORS = ["#FFB528", "#1F5CF5", "#2FB98A", "#F2646A", "#8A6BF2"];

const Piece = memo(function Piece({ index }: { index: number }) {
  const fall = useAnimatedValue(0);
  useEffect(() => {
    const play = Animated.timing(fall, {
      toValue: 1,
      duration: 2100,
      delay: (index * 53) % 600,
      easing: Easing.in(Easing.quad),
      useNativeDriver: true,
    });
    play.start();
    return () => play.stop();
  }, [fall, index]);
  return (
    <Animated.View
      style={{
        position: "absolute",
        top: -16,
        left: `${(index * 37) % 100}%`,
        width: 7 + (index % 3) * 2,
        height: 11 + (index % 4) * 2,
        borderRadius: 3,
        backgroundColor: COLORS[index % COLORS.length],
        opacity: fall.interpolate({
          inputRange: [0, 0.8, 1],
          outputRange: [1, 1, 0],
        }),
        transform: [
          {
            translateX: fall.interpolate({
              inputRange: [0, 1],
              outputRange: [0, ((index * 29) % 80) - 40],
            }),
          },
          {
            translateY: fall.interpolate({
              inputRange: [0, 1],
              outputRange: [0, FALL],
            }),
          },
          {
            rotate: fall.interpolate({
              inputRange: [0, 1],
              outputRange: ["0deg", `${((index * 97) % 540) + 180}deg`],
            }),
          },
        ],
      }}
    />
  );
});

/** Falls over the board once the lesson is finished. */
const Confetti = () => {
  const isStill = useReducedMotion() || isLowEndDevice;
  return isStill ? null : (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {Array.from({ length: COUNT }, (_, index) => (
        <Piece key={index} index={index} />
      ))}
    </View>
  );
};

export default memo(Confetti);
