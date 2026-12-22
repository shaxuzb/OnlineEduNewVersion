import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import LinearGradient from "@/src/components/ui/LinearGradient";
import { gloss, s, shadow, usePalette } from "@/src/theme";
import AppText from "../ui/AppText";
import Icon from "../ui/Icon";
import PressableScale from "../ui/PressableScale";
import { CENTER_BUTTON_SIZE, TAB_LABEL_SIZE } from "./metrics";
import type { TabRoute } from "./types";

const HALO = s(5);
const HALO_SIZE = CENTER_BUTTON_SIZE + HALO * 2;

type TabBarCenterButtonProps = {
  route: TabRoute;
  label: string;
  accessibilityLabel?: string;
  onPressRoute: (route: TabRoute) => void;
  onLongPressRoute: (route: TabRoute) => void;
};

/** Raised round action in the middle of the bar ("Sotib olish"). */
const TabBarCenterButton = ({
  route,
  label,
  accessibilityLabel,
  onPressRoute,
  onLongPressRoute,
}: TabBarCenterButtonProps) => {
  const palette = usePalette();
  const colors = palette.buttons.primary;

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      onPress={() => onPressRoute(route)}
      onLongPress={() => onLongPressRoute(route)}
      pressedScale={0.93}
      style={styles.slot}
    >
      <View
        style={[
          styles.halo,
          {
            backgroundColor: palette.tabBar.surface[0],
            boxShadow: shadow(colors.glow, 6, 16),
          },
        ]}
      >
        <LinearGradient
          colors={colors.gradient}
          style={[styles.button, { boxShadow: gloss(0.5) }]}
        >
          <Icon name="plus" size={26} color="#FFFFFF" strokeWidth={2.6} />
        </LinearGradient>
      </View>
      <AppText
        size={TAB_LABEL_SIZE}
        weight="semibold"
        color={palette.tabBar.label}
        numberOfLines={1}
        style={styles.label}
      >
        {label}
      </AppText>
    </PressableScale>
  );
};

const styles = StyleSheet.create({
  slot: { flex: 1, alignItems: "center", paddingTop: s(1) },
  halo: {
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
  label: { marginTop: s(5) },
});

export default memo(TabBarCenterButton);
