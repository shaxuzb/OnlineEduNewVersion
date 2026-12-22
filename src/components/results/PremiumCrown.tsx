import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import Icon from "@/src/components/ui/Icon";
import { s, shadow, usePalette } from "@/src/theme";

/**
 * Crown on the corner of a button the plan does not include. It sits outside
 * the button so the button's rounded clip never cuts it.
 */
const PremiumCrown = () => {
  const palette = usePalette();
  return (
    <View
      pointerEvents="none"
      style={[
        styles.badge,
        {
          backgroundColor: palette.card,
          boxShadow: shadow(palette.shadow, 4, 10),
        },
      ]}
    >
      <Icon name="crown" size={16} color="#F79D22" />
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    position: "absolute",
    top: -s(8),
    right: -s(4),
    width: s(28),
    height: s(28),
    borderRadius: s(14),
    alignItems: "center",
    justifyContent: "center",
  },
});

export default memo(PremiumCrown);
