import React, { memo, useCallback, useContext, useEffect } from "react";
import {
  LayoutChangeEvent,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import {
  BottomTabBarHeightCallbackContext,
  BottomTabBarProps,
} from "@react-navigation/bottom-tabs";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { s, shadow, usePalette } from "@/src/theme";
import {
  CENTER_RISE,
  getTabBarBottomGap,
  TAB_BAR_HEIGHT,
  TAB_BAR_MAX_WIDTH,
  TAB_BAR_SIDE_GAP,
} from "./metrics";
import TabBarCenterButton from "./TabBarCenterButton";
import TabBarItem from "./TabBarItem";
import TabBarSurface from "./TabBarSurface";
import type { TabRoute } from "./types";

const PILL_INSET = s(6);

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
 * Floating tab bar with a raised center action and a pill that slides to the
 * active tab. Icons, badges, labels and tab-press listeners come from each
 * screen's options, so the navigator keeps owning behavior.
 *
 * The bar floats over the scene and reports its height; screens read it with
 * `useBottomInset`. Its row is as tall as the raised button, so the whole
 * button stays inside its parent's bounds and is tappable on Android.
 */
const AppTabBar = ({
  state,
  descriptors,
  navigation,
  insets,
  centerRouteName,
}: AppTabBarProps) => {
  const palette = usePalette();
  const { width: windowWidth } = useWindowDimensions();
  const reportHeight = useContext(BottomTabBarHeightCallbackContext);
  const focusedKey = state.routes[state.index]?.key;
  const hasCenter = state.routes.some(({ name }) => name === centerRouteName);
  const width = Math.min(windowWidth - TAB_BAR_SIDE_GAP * 2, TAB_BAR_MAX_WIDTH);
  const slotWidth = width / state.routes.length;
  const pillX = slotWidth * state.index;
  const pillOffset = useSharedValue(pillX);

  useEffect(() => {
    pillOffset.value = withSpring(pillX, {
      damping: 20,
      stiffness: 220,
      mass: 0.7,
    });
  }, [pillOffset, pillX]);

  const pillStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: pillOffset.value }],
  }));

  const handleLayout = useCallback(
    (event: LayoutChangeEvent) => {
      // Only the bar counts; the raised button overlaps the scene on purpose.
      reportHeight?.(event.nativeEvent.layout.height - CENTER_RISE);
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
        { paddingBottom: getTabBarBottomGap(insets.bottom) },
      ]}
    >
      <View pointerEvents="box-none" style={[styles.row, { width }]}>
        <TabBarSurface width={width} withBump={hasCenter} />
        <Animated.View
          pointerEvents="none"
          style={[
            styles.pill,
            {
              width: slotWidth - PILL_INSET,
              backgroundColor: palette.tabBar.pill,
              boxShadow: shadow(palette.shadow, 6, 14),
            },
            pillStyle,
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
    alignItems: "center",
  },
  row: { flexDirection: "row", height: TAB_BAR_HEIGHT + CENTER_RISE },
  pill: {
    position: "absolute",
    top: CENTER_RISE + PILL_INSET,
    bottom: PILL_INSET,
    left: PILL_INSET / 2,
    borderRadius: s(22),
  },
});

export default memo(AppTabBar);
