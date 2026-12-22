import React, { memo, useEffect, useMemo, useState } from "react";
import {
  Animated,
  Easing,
  StyleProp,
  StyleSheet,
  useAnimatedValue,
  View,
  ViewStyle,
} from "react-native";
import { s, usePalette } from "@/src/theme";

type ProgressBarProps = {
  /** 0–100. */
  percent: number;
  color?: string;
  trackColor?: string;
  height?: number;
  style?: StyleProp<ViewStyle>;
};

/** The fill slides in from the left, so only `transform` is animated. */
const ProgressBar = ({
  percent,
  color,
  trackColor,
  height = 6,
  style,
}: ProgressBarProps) => {
  const palette = usePalette();
  const [width, setWidth] = useState(0);
  const barHeight = s(height);
  const clamped = Math.min(100, Math.max(0, percent || 0));
  // 0% still shows a dot, so the track reads as a progress bar.
  const filled = Math.max(barHeight, (width * clamped) / 100);
  const offset = useAnimatedValue(0);

  useEffect(() => {
    if (width === 0) return;
    const slide = Animated.timing(offset, {
      toValue: filled,
      duration: 700,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    slide.start();
    return () => slide.stop();
  }, [filled, offset, width]);

  const fillStyle = useMemo(
    () => ({ transform: [{ translateX: Animated.subtract(offset, width) }] }),
    [offset, width],
  );

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped) }}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={[
        styles.track,
        {
          height: barHeight,
          borderRadius: barHeight,
          backgroundColor: trackColor ?? palette.track,
        },
        style,
      ]}
    >
      {width > 0 ? (
        <Animated.View
          style={[
            styles.fill,
            {
              width,
              borderRadius: barHeight,
              backgroundColor: color ?? palette.primary,
            },
            fillStyle,
          ]}
        />
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  track: { overflow: "hidden" },
  fill: { height: "100%" },
});

export default memo(ProgressBar);
