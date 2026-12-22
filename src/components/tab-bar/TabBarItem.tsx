import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import { s, usePalette } from "@/src/theme";
import AppText from "../ui/AppText";
import PressableScale from "../ui/PressableScale";
import { CENTER_RISE, TAB_ICON_SIZE, TAB_LABEL_SIZE } from "./metrics";
import type { TabRoute } from "./types";

type TabBarItemProps = {
  route: TabRoute;
  label: string;
  focused: boolean;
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

/** Regular tab: icon over label. The bar draws the pill behind it. */
const TabBarItem = ({
  route,
  label,
  focused,
  badge,
  accessibilityLabel,
  renderIcon,
  onPressRoute,
  onLongPressRoute,
}: TabBarItemProps) => {
  const palette = usePalette();
  const color = focused ? palette.primary : palette.tabBar.label;

  return (
    <PressableScale
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={accessibilityLabel ?? label}
      onPress={() => onPressRoute(route)}
      onLongPress={() => onLongPressRoute(route)}
      pressedScale={0.94}
      style={styles.slot}
    >
      <View>
        {renderIcon?.({ focused, color, size: TAB_ICON_SIZE })}
        {badge !== undefined ? (
          <View style={styles.badge}>
            <AppText size={10} weight="bold" color="white" numberOfLines={1}>
              {badge}
            </AppText>
          </View>
        ) : null}
      </View>
      <AppText
        size={TAB_LABEL_SIZE}
        weight="semibold"
        color={color}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.85}
      >
        {label}
      </AppText>
    </PressableScale>
  );
};

const styles = StyleSheet.create({
  slot: {
    flex: 1,
    marginTop: CENTER_RISE,
    alignItems: "center",
    justifyContent: "center",
    gap: s(4),
  },
  badge: {
    position: "absolute",
    top: -s(7),
    left: s(12),
    minWidth: s(18),
    height: s(18),
    paddingHorizontal: s(4),
    borderRadius: s(9),
    backgroundColor: "#D93A45",
    alignItems: "center",
    justifyContent: "center",
  },
});

export default memo(TabBarItem);
