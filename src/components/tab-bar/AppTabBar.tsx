import React, { memo, useCallback } from "react";
import { StyleSheet, View } from "react-native";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { moderateScale } from "react-native-size-matters";
import { useTheme } from "@/src/context/ThemeContext";
import { radius, softShadow, space, useBrandPalette } from "@/src/theme";
import TabBarCenterButton, { CENTER_BUTTON_RISE } from "./TabBarCenterButton";
import TabBarItem from "./TabBarItem";
import type { TabRoute } from "./types";

const BAR_HEIGHT = moderateScale(72);
const MAX_BAR_WIDTH = 640;

type AppTabBarProps = BottomTabBarProps & {
  /** Route rendered as the raised round button instead of a regular tab. */
  centerRouteName?: string;
};

const getLabel = (
  options: BottomTabBarProps["descriptors"][string]["options"],
  routeName: string,
) => {
  if (typeof options.tabBarLabel === "string") return options.tabBarLabel;
  if (typeof options.title === "string") return options.title;
  return routeName;
};

/**
 * Floating rounded tab bar with a raised center action. Icons, badges, labels
 * and tab-press listeners still come from each screen's options, so the
 * navigator keeps owning behavior and this component only owns the look.
 */
const AppTabBar = ({
  state,
  descriptors,
  navigation,
  insets,
  centerRouteName,
}: AppTabBarProps) => {
  const palette = useBrandPalette();
  const { theme } = useTheme();
  const background = theme.colors.background;

  const focusedKey = state.routes[state.index]?.key;

  const pressRoute = useCallback(
    (route: TabRoute) => {
      const event = navigation.emit({
        type: "tabPress",
        target: route.key,
        canPreventDefault: true,
      });

      if (route.key !== focusedKey && !event.defaultPrevented) {
        navigation.navigate(route.name, route.params);
      }
    },
    [focusedKey, navigation],
  );

  const longPressRoute = useCallback(
    (route: TabRoute) => {
      navigation.emit({ type: "tabLongPress", target: route.key });
    },
    [navigation],
  );

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: background,
          paddingBottom: Math.max(insets.bottom, space.xs),
        },
      ]}
    >
      <View
        style={[
          styles.bar,
          {
            backgroundColor: palette.tabBar.background,
            borderColor: palette.tabBar.border,
            boxShadow: softShadow(palette.tabBar.shadow, 8, 28),
          },
        ]}
      >
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const isFocused = state.index === index;
          const label = getLabel(options, route.name);

          if (route.name === centerRouteName) {
            return (
              <TabBarCenterButton
                key={route.key}
                route={route}
                label={label}
                palette={palette}
                haloColor={palette.tabBar.background}
                accessibilityLabel={options.tabBarAccessibilityLabel}
                onPressRoute={pressRoute}
                onLongPressRoute={longPressRoute}
              />
            );
          }

          return (
            <TabBarItem
              key={route.key}
              route={route}
              label={label}
              focused={isFocused}
              palette={palette}
              badge={options.tabBarBadge}
              accessibilityLabel={options.tabBarAccessibilityLabel}
              renderIcon={options.tabBarIcon}
              onPressRoute={pressRoute}
              onLongPressRoute={longPressRoute}
            />
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: space.sm,
    // Room for the center button that rises above the bar; kept inside the
    // container so the raised part stays tappable on Android.
    paddingTop: CENTER_BUTTON_RISE,
  },
  bar: {
    flexDirection: "row",
    alignItems: "stretch",
    alignSelf: "center",
    width: "100%",
    maxWidth: MAX_BAR_WIDTH,
    height: BAR_HEIGHT,
    paddingHorizontal: space.xxs,
    borderRadius: radius.xl,
    borderWidth: StyleSheet.hairlineWidth * 2,
  },
});

export default memo(AppTabBar);
