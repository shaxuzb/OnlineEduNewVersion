import React, { memo, useCallback } from "react";
import { StyleSheet, Text, View } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { FontAwesome6 } from "@expo/vector-icons";
import { moderateScale } from "react-native-size-matters";
import PressableScale from "@/src/components/ui/PressableScale";
import { BrandPalette, softShadow } from "@/src/theme";
import type { TabRoute } from "./types";

export const CENTER_BUTTON_SIZE = moderateScale(62);
/** Part of the button that rises above the bar. */
export const CENTER_BUTTON_RISE = CENTER_BUTTON_SIZE * 0.42;
const HALO_WIDTH = moderateScale(5);

type TabBarCenterButtonProps = {
  route: TabRoute;
  label: string;
  palette: BrandPalette;
  /** Fills the gap around the button so it looks cut out of the bar. */
  haloColor: string;
  accessibilityLabel?: string;
  onPressRoute: (route: TabRoute) => void;
  onLongPressRoute: (route: TabRoute) => void;
};

/** Raised round action in the middle of the bar ("Sotib olish"). */
const TabBarCenterButton = ({
  route,
  label,
  palette,
  haloColor,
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
      pressedScale={0.92}
      style={styles.slot}
    >
      <View
        style={[
          styles.halo,
          {
            backgroundColor: haloColor,
            boxShadow: softShadow(palette.tabBar.shadow, 8, 18),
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
            size={CENTER_BUTTON_SIZE * 0.42}
            color="#FFFFFF"
          />
        </LinearGradient>
      </View>
      <Text
        style={[styles.label, { color: palette.tabBar.inactive }]}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.8}
      >
        {label}
      </Text>
    </PressableScale>
  );
};

const styles = StyleSheet.create({
  slot: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
    paddingBottom: moderateScale(8),
  },
  halo: {
    marginTop: -CENTER_BUTTON_RISE,
    padding: HALO_WIDTH,
    borderRadius: CENTER_BUTTON_SIZE,
  },
  button: {
    width: CENTER_BUTTON_SIZE,
    height: CENTER_BUTTON_SIZE,
    borderRadius: CENTER_BUTTON_SIZE / 2,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    marginTop: moderateScale(4),
    fontSize: moderateScale(11),
    fontWeight: "600",
  },
});

export default memo(TabBarCenterButton);
