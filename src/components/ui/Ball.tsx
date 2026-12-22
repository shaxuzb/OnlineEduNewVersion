import React, { memo } from "react";
import { StyleProp, StyleSheet, ViewStyle } from "react-native";
import LinearGradient from "@/src/components/ui/LinearGradient";
import { s } from "@/src/theme";
import Floating from "./Floating";

const COLORS = {
  blue: ["#C4DAFF", "#3F78F0"],
  violet: ["#D6CEFF", "#6A5AE8"],
  amber: ["#FFE9B8", "#F7A52A"],
};

type BallProps = {
  tone?: keyof typeof COLORS;
  size: number;
  /** Position inside the hero. */
  style?: StyleProp<ViewStyle>;
};

/** Small drifting sphere that decorates a hero. */
const Ball = ({ tone = "blue", size, style }: BallProps) => (
  <Floating
    distance={size * 0.4}
    duration={2000 + size * 60}
    style={[styles.slot, style]}
  >
    <LinearGradient
      colors={COLORS[tone]}
      start={{ x: 0.2, y: 0.1 }}
      end={{ x: 0.8, y: 0.9 }}
      style={{ width: s(size), height: s(size), borderRadius: s(size) }}
    />
  </Floating>
);

const styles = StyleSheet.create({
  slot: { position: "absolute" },
});

export default memo(Ball);
