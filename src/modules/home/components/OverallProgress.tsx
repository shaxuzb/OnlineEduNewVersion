import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import AppText from "@/src/components/ui/AppText";
import Ball from "@/src/components/ui/Ball";
import ProgressRing from "@/src/components/ui/ProgressRing";
import SkeletonBlock from "@/src/components/ui/SkeletonBlock";
import { s } from "@/src/theme";

type OverallProgressProps = { percent: number; isLoading: boolean };

const RING_SIZE = 134;

const OverallProgress = ({ percent, isLoading }: OverallProgressProps) => (
  <View style={styles.container}>
    <View>
      {isLoading ? (
        <SkeletonBlock
          color="rgba(255, 255, 255, 0.25)"
          width={s(RING_SIZE)}
          height={s(RING_SIZE)}
          radius={s(RING_SIZE) / 2}
        />
      ) : (
        <ProgressRing size={RING_SIZE} percent={percent} />
      )}
      <Ball size={11} style={styles.topBall} />
      <Ball size={10} style={styles.leftBall} />
      <Ball size={12} tone="violet" style={styles.rightBall} />
    </View>
    <AppText
      weight="semibold"
      color="white"
      numberOfLines={1}
      adjustsFontSizeToFit
    >
      Umumiy progress
    </AppText>
  </View>
);

const styles = StyleSheet.create({
  container: { alignItems: "center", gap: s(12), marginTop: s(14) },
  topBall: { top: s(2), right: -s(3) },
  leftBall: { bottom: s(12), left: -s(8) },
  rightBall: { bottom: s(4), right: -s(6) },
});

export default memo(OverallProgress);
