import React, { memo } from "react";
import { StyleSheet, Text, View } from "react-native";
import ProgressRing from "@/src/components/ui/ProgressRing";
import SkeletonBlock from "@/src/components/ui/SkeletonBlock";
import { BrandPalette, fontSize, space } from "@/src/theme";

type OverallProgressProps = {
  percent: number;
  isLoading: boolean;
  size: number;
  palette: BrandPalette;
};

/** Small glowing spheres around the ring, as in the design. */
const ORBS = [
  { top: "6%", right: "2%", scale: 0.07 },
  { bottom: "18%", left: "0%", scale: 0.06 },
  { bottom: "14%", right: "0%", scale: 0.08 },
] as const;

const OverallProgress = ({
  percent,
  isLoading,
  size,
  palette,
}: OverallProgressProps) => (
  <View style={styles.container}>
    <View style={{ width: size, height: size }}>
      {ORBS.map(({ scale, ...position }, index) => (
        <View
          key={index}
          pointerEvents="none"
          style={[
            styles.orb,
            position,
            {
              width: size * scale,
              height: size * scale,
              borderRadius: size,
              backgroundColor: palette.decoration,
            },
          ]}
        />
      ))}
      {isLoading ? (
        <SkeletonBlock
          color={palette.glass.fill}
          width={size}
          height={size}
          radius={size / 2}
        />
      ) : (
        <ProgressRing
          size={size}
          percent={percent}
          strokeWidth={size * 0.07}
          haloColor={palette.ring.halo}
          trackColor={palette.ring.track}
          fillColor={palette.ring.fill}
          coreGradient={palette.ring.core}
          textColor={palette.onBrand}
        />
      )}
    </View>
    <Text style={[styles.label, { color: palette.onBrand }]} numberOfLines={1}>
      Umumiy progress
    </Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
  },
  orb: {
    position: "absolute",
    zIndex: 1,
  },
  label: {
    marginTop: space.sm,
    fontSize: fontSize.label,
    fontWeight: "700",
  },
});

export default memo(OverallProgress);
