import React, { memo } from "react";
import { StyleSheet, View } from "react-native";

const DOTS = Array.from({ length: 9 }, (_, index) => index);

type DotGridProps = {
  dotSize: number;
  color: string;
};

/** 3×3 dot pattern used as a quiet accent in the card corner. */
const DotGrid = ({ dotSize, color }: DotGridProps) => (
  <View
    pointerEvents="none"
    style={[styles.grid, { width: dotSize * 5, gap: dotSize }]}
  >
    {DOTS.map((dot) => (
      <View
        key={dot}
        style={{
          width: dotSize,
          height: dotSize,
          borderRadius: dotSize / 2,
          backgroundColor: color,
        }}
      />
    ))}
  </View>
);

const styles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
});

export default memo(DotGrid);
