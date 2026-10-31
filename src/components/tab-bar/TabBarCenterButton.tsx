import React, { memo, useCallback } from "react";
import { StyleSheet, Text, View } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { FontAwesome6 } from "@expo/vector-icons";
import { moderateScale } from "react-native-size-matters";
import PressableScale from "@/src/components/ui/PressableScale";
import { BrandPalette, softShadow } from "@/src/theme";
import {
  CENTER_BUTTON_HALO,
  CENTER_BUTTON_RISE,
  CENTER_BUTTON_SIZE,
  TAB_BAR_HEIGHT,
  TAB_ICON_SIZE,
  TAB_LABEL_SIZE,
} from "./metrics";
import type { TabRoute } from "./types";

const HALO_SIZE = CENTER_BUTTON_SIZE + CENTER_BUTTON_HALO * 2;

type TabBarCenterButtonProps = {
  route: TabRoute;
  label: string;
  palette: BrandPalette;
  accessibilityLabel?: string;
  onPressRoute: (route: TabRoute) => void;
  onLongPressRoute: (route: TabRoute) => void;
};

/**
 * Raised round action in the middle of the bar ("Sotib olish"). The label
 * uses the same layout as the regular tabs, so all labels share a baseline;
 * the button itself floats above it.
 */
const TabBarCenterButton = ({
  route,
  label,
  palette,
  accessibilityLabel,
  onPressRoute,
  onLongPressRoute,
}: TabBarCenterButtonProps) => {
  const onPress = useCallback(() => onPressRoute(route), [onPressRoute, route]);
  const onLongPress = useCallback(
    () => onLongPressRoute(route),
    [onLongPressRoute, route],
  );

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      onPress={onPress}
      onLongPress={onLongPress}
      pressedScale={0.94}
      style={styles.slot}
    >
      <View style={styles.content}>
        {/* Keeps the label on the same line as the other tabs. */}
        <View style={styles.iconSpacer} />
        <Text
          style={[styles.label, { color: palette.tabBar.inactive }]}
          numberOfLines={1}
        >
          {label}
        </Text>
      </View>
      <View
        pointerEvents="none"
        style={[
          styles.halo,
          {
            backgroundColor: palette.tabBar.background,
            boxShadow: softShadow(palette.tabBar.shadow, 6, 16),
          },
        ]}
      >
        <LinearGradient
          colors={palette.tabBar.centerGradient}
          start={{ x: 0.2, y: 0 }}
          end={{ x: 0.8, y: 1 }}
          style={styles.button}
        >
          <FontAwesome6
            name="plus"
            size={CENTER_BUTTON_SIZE * 0.44}
            color="#FFFFFF"
          />
        </LinearGradient>
      </View>
    </PressableScale>
  );
};

const styles = StyleSheet.create({
  slot: {
    flex: 1,
  },
  content: {
    marginTop: CENTER_BUTTON_RISE,
    height: TAB_BAR_HEIGHT,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: moderateScale(7),
  },
  iconSpacer: {
    height: TAB_ICON_SIZE,
  },
  label: {
    marginTop: moderateScale(3),
    fontSize: TAB_LABEL_SIZE,
    fontWeight: "600",
    letterSpacing: -0.1,
  },
  halo: {
    position: "absolute",
    top: 0,
    alignSelf: "center",
    width: HALO_SIZE,
    height: HALO_SIZE,
    borderRadius: HALO_SIZE / 2,
    alignItems: "center",
    justifyContent: "center",
  },
  button: {
    width: CENTER_BUTTON_SIZE,
    height: CENTER_BUTTON_SIZE,
    borderRadius: CENTER_BUTTON_SIZE / 2,
    alignItems: "center",
    justifyContent: "center",
  },
});

export default memo(TabBarCenterButton);
