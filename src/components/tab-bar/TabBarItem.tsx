import React, { memo, useCallback } from "react";
import { StyleSheet, Text, View } from "react-native";
import { moderateScale } from "react-native-size-matters";
import PressableScale from "@/src/components/ui/PressableScale";
import { BrandPalette, radius } from "@/src/theme";
import type { TabRoute } from "./types";

export const TAB_ICON_SIZE = moderateScale(24);

type TabBarItemProps = {
  route: TabRoute;
  label: string;
  focused: boolean;
  palette: BrandPalette;
  badge?: string | number;
  accessibilityLabel?: string;
  renderIcon?: (state: {
    focused: boolean;
    color: string;
    size: number;
  }) => React.ReactNode;
  onPressRoute: (route: TabRoute) => void;
  onLongPressRoute: (route: TabRoute) => void;
};

/** Regular tab: icon over label, with a soft pill behind the active one. */
const TabBarItem = ({
  route,
  label,
  focused,
  palette,
  badge,
  accessibilityLabel,
  renderIcon,
  onPressRoute,
  onLongPressRoute,
}: TabBarItemProps) => {
  const color = focused ? palette.tabBar.active : palette.tabBar.inactive;
  const onPress = useCallback(() => onPressRoute(route), [onPressRoute, route]);
  const onLongPress = useCallback(
    () => onLongPressRoute(route),
    [onLongPressRoute, route],
  );

  return (
    <PressableScale
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={accessibilityLabel ?? label}
      onPress={onPress}
      onLongPress={onLongPress}
      style={styles.slot}
    >
      <View
        style={[
          styles.content,
          focused && { backgroundColor: palette.tabBar.activeBackground },
        ]}
      >
        <View>
          {renderIcon?.({ focused, color, size: TAB_ICON_SIZE })}
          {badge !== undefined ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText} numberOfLines={1}>
                {badge}
              </Text>
            </View>
          ) : null}
        </View>
        <Text
          style={[styles.label, { color }, focused && styles.labelFocused]}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.8}
        >
          {label}
        </Text>
      </View>
    </PressableScale>
  );
};

const styles = StyleSheet.create({
  slot: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: moderateScale(10),
    paddingVertical: moderateScale(8),
    borderRadius: radius.md,
    minWidth: "88%",
  },
  label: {
    marginTop: moderateScale(4),
    fontSize: moderateScale(11),
    fontWeight: "600",
  },
  labelFocused: {
    fontWeight: "700",
  },
  badge: {
    position: "absolute",
    top: -6,
    right: -10,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    backgroundColor: "#E74C3C",
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "700",
  },
});

export default memo(TabBarItem);
