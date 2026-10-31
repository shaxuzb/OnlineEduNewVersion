import React, { memo, useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import LinearGradient from "react-native-linear-gradient";
import Animated, {
  Easing,
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { GradientStops } from "@/src/theme";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const FILL_DURATION_MS = 900;

type ProgressRingProps = {
  size: number;
  /** 0–100. */
  percent: number;
  strokeWidth: number;
  haloColor: string;
  trackColor: string;
  fillColor: string;
  coreGradient: GradientStops;
  textColor: string;
};

/**
 * Circular progress: a soft halo, a track with an animated arc, and a
 * gradient core holding the value. The arc animates on the UI thread.
 */
const ProgressRing = ({
  size,
  percent,
  strokeWidth,
  haloColor,
  trackColor,
  fillColor,
  coreGradient,
  textColor,
}: ProgressRingProps) => {
  const clamped = Math.min(100, Math.max(0, percent));
  const ringSize = size * 0.86;
  const radius = (ringSize - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const coreSize = ringSize - strokeWidth * 2.6;

  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withTiming(clamped / 100, {
      duration: FILL_DURATION_MS,
      easing: Easing.out(Easing.cubic),
    });
  }, [clamped, progress]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - progress.value),
  }));

  return (
    <View
      style={[
        styles.halo,
        { width: size, height: size, borderRadius: size / 2 },
        { backgroundColor: haloColor },
      ]}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped) }}
    >
      <View style={{ width: ringSize, height: ringSize }}>
        <Svg width={ringSize} height={ringSize} style={StyleSheet.absoluteFill}>
          <Circle
            cx={ringSize / 2}
            cy={ringSize / 2}
            r={radius}
            stroke={trackColor}
            strokeWidth={strokeWidth}
            fill="none"
          />
          <AnimatedCircle
            cx={ringSize / 2}
            cy={ringSize / 2}
            r={radius}
            stroke={fillColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={`${circumference} ${circumference}`}
            animatedProps={animatedProps}
            fill="none"
            // Start the arc at 12 o'clock.
            rotation={-90}
            origin={`${ringSize / 2}, ${ringSize / 2}`}
          />
        </Svg>
        <View style={styles.coreSlot}>
          <LinearGradient
            colors={coreGradient}
            start={{ x: 0.2, y: 0 }}
            end={{ x: 0.8, y: 1 }}
            style={[
              styles.core,
              { width: coreSize, height: coreSize, borderRadius: coreSize / 2 },
            ]}
          >
            <Text
              style={[
                styles.value,
                { color: textColor, fontSize: coreSize * 0.32 },
              ]}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {`${Math.round(clamped)}%`}
            </Text>
          </LinearGradient>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  halo: {
    alignItems: "center",
    justifyContent: "center",
  },
  coreSlot: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },
  core: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
  },
  value: {
    fontWeight: "800",
    letterSpacing: -1,
  },
});

export default memo(ProgressRing);
