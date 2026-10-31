import React, { memo, useCallback, useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { moderateScale } from "react-native-size-matters";
import PressableScale from "@/src/components/ui/PressableScale";
import { BrandPalette, radius } from "@/src/theme";
import { CENTER_BUTTON_RISE, TAB_ICON_SIZE, TAB_LABEL_SIZE } from "./metrics";
import type { TabRoute } from "./types";

const INDICATOR_DURATION_MS = 220;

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

  // The pill is always mounted with its color and radius and only fades in.
  // Giving a view its background later makes Android (New Architecture) drop
  // the corner radius, which is what turned the pill into a square.
  const activeProgress = useSharedValue(focused ? 1 : 0);

  useEffect(() => {
    activeProgress.value = withTiming(focused ? 1 : 0, {
      duration: INDICATOR_DURATION_MS,
      easing: Easing.out(Easing.quad),
    });
  }, [activeProgress, focused]);

  const indicatorStyle = useAnimatedStyle(() => ({
    opacity: activeProgress.value,
    transform: [{ scale: 0.86 + activeProgress.value * 0.14 }],
  }));

  return (
    <PressableScale
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={accessibilityLabel ?? label}
      onPress={onPress}
      onLongPress={onLongPress}
      style={styles.slot}
    >
      <View style={styles.content}>
        <Animated.View
          pointerEvents="none"
          style={[
            styles.indicator,
            { backgroundColor: palette.tabBar.activeBackground },
            indicatorStyle,
          ]}
        />
        <View>
          {renderIcon?.({ focused, color, size: TAB_ICON_SIZE })}
          {badge !== undefined ? (
            <View
              style={[styles.badge, { borderColor: palette.tabBar.background }]}
            >
              <Text style={styles.badgeText} numberOfLines={1}>
                {badge}
              </Text>
            </View>
          ) : null}
        </View>
        <Text
          style={[styles.label, { color }, focused && styles.labelFocused]}
          numberOfLines={1}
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
    // Sits on the bar surface, below the strip reserved for the center button.
    marginTop: CENTER_BUTTON_RISE,
    justifyContent: "center",
  },
  content: {
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: moderateScale(3),
    paddingVertical: moderateScale(7),
  },
  indicator: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: radius.md,
  },
  label: {
    marginTop: moderateScale(3),
    fontSize: TAB_LABEL_SIZE,
    fontWeight: "600",
    letterSpacing: -0.1,
  },
  labelFocused: {
    fontWeight: "700",
  },
  badge: {
    position: "absolute",
    top: -6,
    right: -11,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    borderWidth: 1.5,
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
