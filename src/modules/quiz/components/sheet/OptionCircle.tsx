import React, { memo } from "react";
import { Pressable, StyleSheet } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import AppText from "@/src/components/ui/AppText";
import { gloss, s, usePalette } from "@/src/theme";

type OptionCircleProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
  accessibilityLabel: string;
  disabled?: boolean;
};

/** One answer letter in the answer sheet. */
const OptionCircle = ({
  label,
  selected,
  onPress,
  accessibilityLabel,
  disabled,
}: OptionCircleProps) => {
  const palette = usePalette();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: selected, disabled }}
      disabled={disabled}
      hitSlop={4}
      onPress={onPress}
      style={({ pressed }) => [styles.host, pressed && styles.pressed]}
    >
      {selected ? (
        <LinearGradient
          colors={palette.buttons.primary.gradient}
          style={[
            styles.circle,
            {
              boxShadow: `0px 6px 12px 0px ${palette.buttons.primary.glow}, ${gloss(0.5)}`,
            },
          ]}
        >
          <AppText size={16} weight="bold" color="white">
            {label}
          </AppText>
        </LinearGradient>
      ) : (
        <LinearGradient
          colors={[palette.inset, palette.inset]}
          style={styles.circle}
        >
          <AppText size={16} weight="bold">
            {label}
          </AppText>
        </LinearGradient>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  host: { borderRadius: s(22) },
  circle: {
    width: s(44),
    height: s(44),
    borderRadius: s(22),
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: { transform: [{ scale: 0.92 }] },
});

export default memo(OptionCircle);
