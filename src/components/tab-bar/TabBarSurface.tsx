import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Defs, LinearGradient, Path, Stop } from "react-native-svg";
import { s, shadow, usePalette } from "@/src/theme";
import { CENTER_RISE, TAB_BAR_HEIGHT, TAB_BAR_RADIUS } from "./metrics";

const HEIGHT = TAB_BAR_HEIGHT + CENTER_RISE;
const BUMP_SIZE = s(60);

/** Rounded bar outline, with a smooth bump in the middle when asked for. */
const buildOutline = (width: number, withBump: boolean) => {
  const r = TAB_BAR_RADIUS;
  const top = CENTER_RISE;
  const middle = width / 2;
  const x = (offset: number) => middle + s(1) * offset;
  const y = (share: number) => top * share;
  const bump = withBump
    ? `H${x(-43)}C${x(-33)} ${top} ${x(-28)} ${y(0.79)} ${x(-23)} ${y(0.5)}` +
      `C${x(-17)} ${y(0.14)} ${x(-9)} 0 ${middle} 0` +
      `C${x(9)} 0 ${x(17)} ${y(0.14)} ${x(23)} ${y(0.5)}` +
      `C${x(28)} ${y(0.79)} ${x(33)} ${top} ${x(43)} ${top}`
    : "";
  return (
    `M${r} ${top}${bump}H${width - r}A${r} ${r} 0 0 1 ${width} ${top + r}` +
    `V${HEIGHT - r}A${r} ${r} 0 0 1 ${width - r} ${HEIGHT}H${r}` +
    `A${r} ${r} 0 0 1 0 ${HEIGHT - r}V${top + r}A${r} ${r} 0 0 1 ${r} ${top}Z`
  );
};

type TabBarSurfaceProps = { width: number; withBump: boolean };

const TabBarSurface = ({ width, withBump }: TabBarSurfaceProps) => {
  const palette = usePalette();
  const cast = shadow(
    palette.isDark ? "rgba(0, 0, 0, 0.45)" : "rgba(37, 74, 190, 0.2)",
    8,
    22,
  );

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {/* SVG casts no shadow, so plain views behind it do. */}
      <View style={[styles.barShadow, { boxShadow: cast }]} />
      {withBump ? (
        <View style={[styles.bumpShadow, { boxShadow: cast }]} />
      ) : null}
      <Svg width={width} height={HEIGHT} style={styles.outline}>
        <Defs>
          <LinearGradient id="tab-bar" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={palette.tabBar.surface[0]} />
            <Stop offset="1" stopColor={palette.tabBar.surface[1]} />
          </LinearGradient>
        </Defs>
        <Path
          d={buildOutline(width, withBump)}
          fill="url(#tab-bar)"
          stroke={palette.tabBar.edge}
          strokeWidth={1.5}
        />
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  barShadow: {
    position: "absolute",
    top: CENTER_RISE,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: TAB_BAR_RADIUS,
  },
  bumpShadow: {
    position: "absolute",
    top: 2,
    alignSelf: "center",
    width: BUMP_SIZE,
    height: BUMP_SIZE,
    borderRadius: BUMP_SIZE / 2,
  },
  outline: { overflow: "visible" },
});

export default memo(TabBarSurface);
