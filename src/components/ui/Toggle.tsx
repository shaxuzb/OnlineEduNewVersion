import React, { memo, useEffect } from "react";
import {
  Animated,
  Pressable,
  StyleSheet,
  useAnimatedValue,
  View,
} from "react-native";
import { s, usePalette } from "@/src/theme";
import { liteShadow } from "@/src/utils/devicePerformance";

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
  const fill = useAnimatedValue(value ? 1 : 0);
  const thumb = useAnimatedValue(value ? TRAVEL : 0);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fill, {
        toValue: value ? 1 : 0,
        duration: 220,
        useNativeDriver: true,
      }),
      Animated.spring(thumb, {
        toValue: value ? TRAVEL : 0,
        damping: 18,
        stiffness: 260,
        mass: 1,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fill, thumb, value]);

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: value, disabled }}
      disabled={disabled}
      hitSlop={8}
      onPress={() => onValueChange(!value)}
    >
      <View style={[styles.track, { backgroundColor: palette.track }]}>
        {/* The native driver cannot blend colors, so the "on" one fades in. */}
        <Animated.View
          style={[
            styles.fill,
            { backgroundColor: palette.primary, opacity: fill },
          ]}
        />
        <Animated.View
          style={[styles.thumb, { transform: [{ translateX: thumb }] }]}
        />
      </View>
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
  fill: { ...StyleSheet.absoluteFillObject, borderRadius: HEIGHT / 2 },
  thumb: {
    width: THUMB,
    height: THUMB,
    borderRadius: THUMB / 2,
    backgroundColor: "#FFFFFF",
    boxShadow: liteShadow("0px 3px 6px 0px rgba(20, 40, 110, 0.25)"),
  },
});

export default memo(Toggle);
