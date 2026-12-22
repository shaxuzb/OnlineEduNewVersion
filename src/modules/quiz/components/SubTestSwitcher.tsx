import React, { memo } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import AppText from "@/src/components/ui/AppText";
import Icon from "@/src/components/ui/Icon";
import { s, shadow, usePalette } from "@/src/theme";

type SubTestSwitcherProps = {
  current: number;
  total: number;
  onChange: (next: number) => void;
};

/** Moves between the parts of a mock test. */
const SubTestSwitcher = ({
  current,
  total,
  onChange,
}: SubTestSwitcherProps) => {
  const palette = usePalette();
  const arrow = (dir: -1 | 1) => {
    const next = current + dir;
    const disabled = next < 1 || next > total;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={dir < 0 ? "Oldingi test" : "Keyingi test"}
        accessibilityState={{ disabled }}
        disabled={disabled}
        hitSlop={6}
        onPress={() => onChange(next)}
        style={({ pressed }) => [
          styles.arrow,
          { backgroundColor: palette.inset },
          disabled && styles.off,
          pressed && styles.pressed,
        ]}
      >
        <Icon
          name={dir < 0 ? "chevronLeft" : "chevronRight"}
          size={18}
          color={palette.primary}
          strokeWidth={2.6}
        />
      </Pressable>
    );
  };

  return (
    <View
      style={[
        styles.bar,
        {
          backgroundColor: palette.card,
          boxShadow: shadow(palette.shadow, 6, 14),
        },
      ]}
    >
      {arrow(-1)}
      <AppText size={15.5} weight="bold" color="heading">
        {`${current}-test`}
        <AppText size={14} color="muted">{`  /  ${total}`}</AppText>
      </AppText>
      {arrow(1)}
    </View>
  );
};

const styles = StyleSheet.create({
  bar: {
    height: s(48),
    borderRadius: s(24),
    paddingHorizontal: s(6),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  arrow: {
    width: s(36),
    height: s(36),
    borderRadius: s(18),
    alignItems: "center",
    justifyContent: "center",
  },
  off: { opacity: 0.35 },
  pressed: { transform: [{ scale: 0.92 }] },
});

export default memo(SubTestSwitcher);
