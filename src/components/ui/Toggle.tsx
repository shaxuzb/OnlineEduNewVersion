import React, { memo, useEffect } from "react";
import { Pressable, StyleSheet } from "react-native";
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { s, usePalette } from "@/src/theme";

const WIDTH = s(52);
const HEIGHT = s(31);
const THUMB = s(25);
const PAD = (HEIGHT - THUMB) / 2;
const TRAVEL = WIDTH - THUMB - PAD * 2;

type ToggleProps = {
  value: boolean;
  onValueChange: (value: boolean) => void;
  accessibilityLabel: string;
  disabled?: boolean;
};

/** On/off switch in the brand colors. The thumb springs across. */
const Toggle = ({
  value,
  onValueChange,
  accessibilityLabel,
  disabled = false,
}: ToggleProps) => {
  const palette = usePalette();
  const progress = useSharedValue(value ? 1 : 0);

  useEffect(() => {
    progress.value = withTiming(value ? 1 : 0, { duration: 220 });
  }, [progress, value]);

  const trackStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [palette.track, palette.primary],
    ),
  }));

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateX: withSpring(progress.value * TRAVEL, {
          damping: 18,
          stiffness: 260,
        }),
      },
    ],
  }));

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: value, disabled }}
      disabled={disabled}
      hitSlop={8}
      onPress={() => onValueChange(!value)}
    >
      <Animated.View style={[styles.track, trackStyle]}>
        <Animated.View style={[styles.thumb, thumbStyle]} />
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  track: {
    width: WIDTH,
    height: HEIGHT,
    borderRadius: HEIGHT / 2,
    padding: PAD,
    boxShadow: "inset 0px 2px 4px 0px rgba(37, 74, 190, 0.16)",
  },
  thumb: {
    width: THUMB,
    height: THUMB,
    borderRadius: THUMB / 2,
    backgroundColor: "#FFFFFF",
    boxShadow: "0px 3px 6px 0px rgba(20, 40, 110, 0.25)",
  },
});

export default memo(Toggle);
