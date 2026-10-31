import React, { memo, useCallback, useContext } from "react";
import { LayoutChangeEvent, StyleSheet, View } from "react-native";
import {
  BottomTabBarHeightCallbackContext,
  BottomTabBarProps,
} from "@react-navigation/bottom-tabs";
import { radius, softShadow, space, useBrandPalette } from "@/src/theme";
import {
  CENTER_BUTTON_RISE,
  TAB_BAR_BOTTOM_GAP,
  TAB_BAR_HEIGHT,
} from "./metrics";
import TabBarCenterButton from "./TabBarCenterButton";
import TabBarItem from "./TabBarItem";
import type { TabRoute } from "./types";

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
 *
 * The bar floats over the scene (scenes get matching bottom padding from the
 * navigator). Its row is as tall as the raised button, so the whole button is
 * inside its parent's bounds and stays tappable on Android; the white surface
 * is a separate layer that starts below the rise.
 */
const AppTabBar = ({
  state,
  descriptors,
  navigation,
  insets,
  centerRouteName,
}: AppTabBarProps) => {
  const palette = useBrandPalette();
  const reportHeight = useContext(BottomTabBarHeightCallbackContext);
  const focusedKey = state.routes[state.index]?.key;

  const handleLayout = useCallback(
    (event: LayoutChangeEvent) => {
      // Only the surface counts; the rise overlaps the scene on purpose.
      reportHeight?.(event.nativeEvent.layout.height - CENTER_BUTTON_RISE);
    },
    [reportHeight],
  );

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
      pointerEvents="box-none"
      onLayout={handleLayout}
      style={[
        styles.container,
        { paddingBottom: insets.bottom + TAB_BAR_BOTTOM_GAP },
      ]}
    >
      <View pointerEvents="box-none" style={styles.row}>
        <View
          pointerEvents="none"
          style={[
            styles.surface,
            {
              backgroundColor: palette.tabBar.background,
              borderColor: palette.tabBar.border,
              boxShadow: softShadow(palette.tabBar.shadow, 10, 30),
            },
          ]}
        />
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const label = getLabel(options, route.name);

          if (route.name === centerRouteName) {
            return (
              <TabBarCenterButton
                key={route.key}
                route={route}
                label={label}
                palette={palette}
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
              focused={state.index === index}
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
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: space.sm,
  },
  row: {
    flexDirection: "row",
    alignSelf: "center",
    width: "100%",
    maxWidth: MAX_BAR_WIDTH,
    height: TAB_BAR_HEIGHT + CENTER_BUTTON_RISE,
    paddingHorizontal: space.xxs,
  },
  surface: {
    position: "absolute",
    top: CENTER_BUTTON_RISE,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: radius.xl,
    borderWidth: StyleSheet.hairlineWidth * 2,
  },
});

export default memo(AppTabBar);
