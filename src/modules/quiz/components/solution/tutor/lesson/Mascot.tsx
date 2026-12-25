import React, { memo, useEffect, useMemo } from "react";
import { Animated, StyleSheet, useAnimatedValue, View } from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import Art from "@/src/components/ui/Art";
import { s } from "@/src/theme";
import { isLowEndDevice } from "@/src/utils/devicePerformance";
import type { Mood } from "./lessonState";

const SIZE = 100;

type MascotProps = {
  mood: Mood;
  /** Changes with every line, so that the same mood is played again. */
  turn: number;
  isTalking: boolean;
};

/** The tutor: hops at a right answer, tilts its head at a wrong one. */
const Mascot = ({ mood, turn, isTalking }: MascotProps) => {
  const isStill = useReducedMotion();
  const reaction = useAnimatedValue(0);
  const speech = useAnimatedValue(0);

  useEffect(() => {
    if (isStill || mood === "calm") return;
    reaction.setValue(0);
    const play = Animated.timing(reaction, {
      toValue: 1,
      duration: 720,
      useNativeDriver: true,
    });
    play.start();
    return () => play.stop();
  }, [isStill, mood, reaction, turn]);

  useEffect(() => {
    speech.setValue(0);
    if (isStill || !isTalking) return;
    const loop = Animated.loop(
      Animated.timing(speech, {
        toValue: 1,
        duration: 640,
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [isStill, isTalking, speech]);

  const reacting = useMemo(
    () =>
      mood === "yes"
        ? [
            {
              translateY: reaction.interpolate({
                inputRange: [0, 0.25, 0.5, 0.72, 1],
                outputRange: [0, -s(16), 0, -s(7), 0],
              }),
            },
          ]
        : mood === "oops"
          ? [
              {
                rotate: reaction.interpolate({
                  inputRange: [0, 0.25, 0.6, 1],
                  outputRange: ["0deg", "-9deg", "7deg", "0deg"],
                }),
              },
            ]
          : [],
    [mood, reaction],
  );
  const speaking = useMemo(
    () => [
      {
        translateY: speech.interpolate({
          inputRange: [0, 0.3, 0.65, 1],
          outputRange: [0, -s(3), s(1), 0],
        }),
      },
      {
        rotate: speech.interpolate({
          inputRange: [0, 0.3, 0.65, 1],
          outputRange: ["0deg", "-1.5deg", "1.2deg", "0deg"],
        }),
      },
    ],
    [speech],
  );
  const wave = useMemo(
    () => ({
      opacity: speech.interpolate({
        inputRange: [0, 1],
        outputRange: [0.6, 0],
      }),
      transform: [
        {
          scale: speech.interpolate({
            inputRange: [0, 1],
            outputRange: [0.85, 1.25],
          }),
        },
      ],
    }),
    [speech],
  );

  return (
    <View pointerEvents="none" style={styles.box}>
      {isTalking && !isStill && !isLowEndDevice ? (
        <Animated.View style={[styles.wave, wave]} />
      ) : null}
      <Animated.View style={{ transform: speaking }}>
        <Animated.View style={{ transform: reacting }}>
          <Art name="ai" size={SIZE} />
        </Animated.View>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  box: {
    width: s(SIZE),
    height: s(SIZE),
    alignItems: "center",
    justifyContent: "center",
  },
  wave: {
    position: "absolute",
    width: s(84),
    height: s(84),
    borderRadius: s(42),
    borderWidth: s(3),
    borderColor: "rgba(255, 255, 255, 0.75)",
  },
});

export default memo(Mascot);
