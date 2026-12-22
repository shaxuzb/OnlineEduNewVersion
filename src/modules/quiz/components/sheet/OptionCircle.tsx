import React, { memo } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import AppText from "@/src/components/ui/AppText";
import GradientSurface from "@/src/components/ui/GradientSurface";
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
        <GradientSurface
          colors={palette.buttons.primary.gradient}
          radius={RADIUS}
          shadow={`0px 6px 12px 0px ${palette.buttons.primary.glow}`}
          inset={gloss(0.5)}
          contentStyle={styles.circle}
        >
          <AppText size={16} weight="bold" color="white">
            {label}
          </AppText>
        </GradientSurface>
      ) : (
        <View style={[styles.circle, { backgroundColor: palette.inset }]}>
          <AppText size={16} weight="bold">
            {label}
          </AppText>
        </View>
      )}
    </Pressable>
  );
};

const RADIUS = s(22);

const styles = StyleSheet.create({
  host: { borderRadius: RADIUS },
  circle: {
    width: s(44),
    height: s(44),
    borderRadius: RADIUS,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: { transform: [{ scale: 0.92 }] },
});

export default memo(OptionCircle);
