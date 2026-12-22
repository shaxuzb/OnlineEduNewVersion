import React, { memo, ReactNode } from "react";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import { dropShadow, Palette, radius, s, shadow, useStyles } from "@/src/theme";
import PressableScale from "./PressableScale";

type CardProps = {
  children: ReactNode;
  onPress?: () => void;
  accessibilityLabel?: string;
  disabled?: boolean;
  /** Blue outline of the chosen option. */
  selected?: boolean;
  style?: StyleProp<ViewStyle>;
};

const Card = ({
  children,
  onPress,
  accessibilityLabel,
  disabled,
  selected = false,
  style,
}: CardProps) => {
  const styles = useStyles(createStyles);
  const clips = StyleSheet.flatten(style)?.overflow === "hidden";
  const box = [
    styles.card,
    clips && styles.clipped,
    selected && styles.selected,
    style,
  ];

  if (!onPress) return <View style={box}>{children}</View>;

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      pressedScale={0.98}
      style={box}
    >
      {children}
    </PressableScale>
  );
};

const createStyles = (palette: Palette) => ({
  card: {
    borderRadius: radius.lg,
    padding: s(14),
    backgroundColor: palette.card,
    // Always there, so choosing an option never moves its content.
    borderWidth: 2,
    borderColor: palette.card,
    ...dropShadow(palette.shadow, 8, 20),
  } satisfies ViewStyle,
  // Clipping would cut a native layer shadow off; a box shadow stays.
  clipped: {
    shadowOpacity: 0,
    boxShadow: shadow(palette.shadow, 8, 20),
  } satisfies ViewStyle,
  selected: {
    borderColor: palette.primary,
    backgroundColor: palette.selected,
  } satisfies ViewStyle,
});

export default memo(Card);
