import React, { memo } from "react";
import { Pressable, StyleProp, StyleSheet, ViewStyle } from "react-native";
import { s } from "@/src/theme";
import AppText, { AppTextProps } from "./AppText";
import Icon, { IconName } from "./Icon";

type TextButtonProps = {
  title: string;
  onPress: () => void;
  color?: AppTextProps["color"];
  /** Needs `iconColor` too, since icons take a real color. */
  icon?: IconName;
  iconColor?: string;
  size?: number;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** Text that acts as a button, for quieter actions. */
const TextButton = ({
  title,
  onPress,
  color = "link",
  icon,
  iconColor = "#FFFFFF",
  size = 15,
  disabled,
  style,
}: TextButtonProps) => (
  <Pressable
    accessibilityRole="button"
    accessibilityState={{ disabled }}
    disabled={disabled}
    hitSlop={6}
    onPress={onPress}
    style={({ pressed }) => [
      styles.button,
      pressed && styles.pressed,
      disabled && styles.disabled,
      style,
    ]}
  >
    {icon ? <Icon name={icon} color={iconColor} strokeWidth={2.3} /> : null}
    <AppText size={size} weight="bold" color={color} align="center">
      {title}
    </AppText>
  </Pressable>
);

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: s(9),
    minHeight: s(40),
    paddingHorizontal: s(6),
  },
  pressed: { opacity: 0.6 },
  disabled: { opacity: 0.45 },
});

export default memo(TextButton);
