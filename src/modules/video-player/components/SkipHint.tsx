import React, { memo, useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import AppText from "@/src/components/ui/AppText";
import Icon from "@/src/components/ui/Icon";
import { s } from "@/src/theme";
import type { SkipHint as Hint } from "../hooks/useSkipSeek";

const ARROWS = [0, 1, 2];
const WAVE_MS = 620;

/** "+20 s" on the tapped half: a ripple and arrows that light up in turn. */
const SkipHint = ({ hint }: { hint: Hint | null }) => {
  const visible = useSharedValue(0);
  const wave = useSharedValue(0);
  const key = hint?.key;

  useEffect(() => {
    if (!key) return;
    visible.value = withSequence(
      withTiming(1, { duration: 110 }),
      withDelay(480, withTiming(0, { duration: 240 })),
    );
    wave.value = 0;
    wave.value = withTiming(1, { duration: WAVE_MS, easing: Easing.linear });
  }, [key, visible, wave]);

  const style = useAnimatedStyle(() => ({ opacity: visible.value }));
  const rippleStyle = useAnimatedStyle(() => ({
    opacity: 0.32 * (1 - wave.value),
    transform: [{ scale: 0.25 + wave.value * 1.35 }],
  }));

  if (!hint) return null;
  const isLeft = hint.side === "left";
  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.hint, isLeft ? styles.left : styles.right, style]}
    >
      <Animated.View style={[styles.ripple, rippleStyle]} />
      <View style={[styles.arrows, isLeft && styles.mirrored]}>
        {ARROWS.map((index) => (
          <Arrow key={index} index={index} wave={wave} />
        ))}
      </View>
      <AppText size={16} weight="bold" color="white">
        {`${isLeft ? "−" : "+"}${hint.seconds} s`}
      </AppText>
    </Animated.View>
  );
};

const Arrow = ({
  index,
  wave,
}: {
  index: number;
  wave: SharedValue<number>;
}) => {
  const style = useAnimatedStyle(() => {
    const peak = 0.2 + index * 0.25;
    const distance = Math.abs(wave.value - peak);
    return { opacity: Math.max(0.35, 1 - distance * 2.6) };
  });
  return (
    <Animated.View style={[styles.arrow, style]}>
      <Icon name="chevronRight" size={30} strokeWidth={3.4} color="#FFFFFF" />
    </Animated.View>
  );
};

const RIPPLE = s(220);

const styles = StyleSheet.create({
  hint: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: "40%",
    alignItems: "center",
    justifyContent: "center",
    gap: s(4),
    overflow: "hidden",
    // Dark, so the white text also reads over a white board.
    backgroundColor: "rgba(6, 12, 40, 0.5)",
  },
  left: {
    left: 0,
    borderTopRightRadius: s(220),
    borderBottomRightRadius: s(220),
  },
  right: {
    right: 0,
    borderTopLeftRadius: s(220),
    borderBottomLeftRadius: s(220),
  },
  ripple: {
    position: "absolute",
    width: RIPPLE,
    height: RIPPLE,
    borderRadius: RIPPLE / 2,
    backgroundColor: "#FFFFFF",
  },
  arrows: { flexDirection: "row" },
  mirrored: { transform: [{ scaleX: -1 }] },
  arrow: { marginHorizontal: -s(7) },
});

export default memo(SkipHint);
