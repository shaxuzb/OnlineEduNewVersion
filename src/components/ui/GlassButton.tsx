import React, { memo } from "react";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import LinearGradient from "@/src/components/ui/LinearGradient";
import { s } from "@/src/theme";
import AppText from "./AppText";
import Icon, { IconName } from "./Icon";
import PressableScale from "./PressableScale";

const GLASS = ["rgba(255, 255, 255, 0.34)", "rgba(255, 255, 255, 0.12)"];

type GlassButtonProps = {
  icon?: IconName;
  /** Short text in place of an icon, such as "+10". */
  label?: string;
  accessibilityLabel: string;
  onPress: () => void;
  size?: number;
  iconSize?: number;
  strokeWidth?: number;
  disabled?: boolean;
  /** Small red counter. */
  badge?: number;
  style?: StyleProp<ViewStyle>;
};

/** Round translucent button used on the blue header. */
const GlassButton = ({
  icon,
  label,
  accessibilityLabel,
  onPress,
  size = 42,
  iconSize = size * 0.5,
  strokeWidth = 2.4,
  disabled,
  badge = 0,
  style,
}: GlassButtonProps) => {
  const box = { width: s(size), height: s(size), borderRadius: s(size) / 2 };

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      hitSlop={8}
      onPress={onPress}
      pressedScale={0.9}
      style={[box, styles.host, style]}
    >
      <LinearGradient
        colors={GLASS}
        start={{ x: 0.3, y: 0 }}
        end={{ x: 0.7, y: 1 }}
        style={[box, styles.fill]}
      >
        {icon ? (
          <Icon
            name={icon}
            size={iconSize}
            color="#FFFFFF"
            strokeWidth={strokeWidth}
          />
        ) : (
          <AppText size={14} weight="bold" color="white">
            {label}
          </AppText>
        )}
      </LinearGradient>
      {badge > 0 ? (
        <View style={styles.badge}>
          <AppText size={10} weight="bold" color="white">
            {badge > 99 ? "99+" : badge}
          </AppText>
        </View>
      ) : null}
    </PressableScale>
  );
};

const styles = StyleSheet.create({
  host: { boxShadow: "0px 6px 14px 0px rgba(8, 32, 140, 0.22)" },
  fill: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.28)",
  },
  badge: {
    position: "absolute",
    top: -s(3),
    right: -s(3),
    minWidth: s(18),
    height: s(18),
    borderRadius: s(9),
    paddingHorizontal: 4,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#D93A45",
  },
});

export default memo(GlassButton);
