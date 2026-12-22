import React, { memo, useEffect } from "react";
import { StyleSheet } from "react-native";
import Animated, {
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

/** "+20 s" on the tapped half. */
const SkipHint = ({ hint }: { hint: Hint | null }) => {
  const progress = useSharedValue(0);
  const key = hint?.key;

  useEffect(() => {
    if (!key) return;
    progress.value = withSequence(
      withTiming(1, { duration: 120 }),
      withDelay(360, withTiming(0, { duration: 260 })),
    );
  }, [key, progress]);

  const style = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ scale: 0.85 + progress.value * 0.15 }],
  }));

  if (!hint) return null;
  const isLeft = hint.side === "left";
  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.hint, isLeft ? styles.left : styles.right, style]}
    >
      <Icon
        name={isLeft ? "replay" : "forward"}
        size={34}
        strokeWidth={2.4}
        color="#FFFFFF"
      />
      <AppText size={16} weight="bold" color="white">
        {`${isLeft ? "−" : "+"}${hint.seconds} s`}
      </AppText>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  hint: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: "38%",
    alignItems: "center",
    justifyContent: "center",
    gap: s(6),
    backgroundColor: "rgba(74, 139, 255, 0.22)",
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
});

export default memo(SkipHint);
