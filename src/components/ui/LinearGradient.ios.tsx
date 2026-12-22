import React from "react";
import { ColorValue, StyleSheet, View, ViewStyle } from "react-native";
import { LinearGradient as ExpoLinearGradient } from "expo-linear-gradient";
import type { LinearGradientProps } from "react-native-linear-gradient";

export type { LinearGradientProps };

type Stops = readonly [ColorValue, ColorValue, ...ColorValue[]];
type Locations = readonly [number, number, ...number[]];

/**
 * iOS gradient, with the same props as `react-native-linear-gradient`.
 *
 * `react-native-linear-gradient` has no new-architecture view on iOS, so it
 * runs through React Native's legacy interop layer. There its children are
 * laid out wrongly: button labels are cut off, header titles disappear and
 * cards lose their bottom part. `expo-linear-gradient` is a native Fabric
 * view, so its children are laid out like in any other view.
 *
 * A view with both `overflow: "hidden"` and a `boxShadow` is special: React
 * Native then clips only an inner container, not the view's own layer, which
 * is where the gradient is drawn. The card gets square corners. So there the
 * gradient becomes a rounded layer behind the children of a plain view.
 */
const LinearGradient = ({
  colors,
  locations,
  start,
  end,
  style,
  children,
  useAngle: _useAngle,
  angle: _angle,
  angleCenter: _angleCenter,
  ...rest
}: LinearGradientProps) => {
  // Expo needs at least two stops.
  const stops = (colors.length > 1
    ? colors
    : [colors[0], colors[0]]) as unknown as Stops;
  const gradient = {
    colors: stops,
    start,
    end,
    locations:
      locations && locations.length === stops.length
        ? (locations as unknown as Locations)
        : undefined,
  };

  const flat: ViewStyle = StyleSheet.flatten(style) ?? {};
  if (flat.overflow === "hidden" && flat.boxShadow) {
    const { boxShadow, ...box } = flat;
    return (
      <View {...rest} style={box}>
        <ExpoLinearGradient
          {...gradient}
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, cornersOf(flat), { boxShadow }]}
        />
        {children}
      </View>
    );
  }

  return (
    <ExpoLinearGradient {...rest} {...gradient} style={style}>
      {children}
    </ExpoLinearGradient>
  );
};

const cornersOf = (style: ViewStyle): ViewStyle => ({
  borderRadius: style.borderRadius,
  borderTopLeftRadius: style.borderTopLeftRadius,
  borderTopRightRadius: style.borderTopRightRadius,
  borderBottomLeftRadius: style.borderBottomLeftRadius,
  borderBottomRightRadius: style.borderBottomRightRadius,
});

export default LinearGradient;
