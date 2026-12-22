import React, { ReactNode, memo } from "react";
import { StyleProp, View, ViewStyle } from "react-native";
import LinearGradient, {
  LinearGradientProps,
} from "@/src/components/ui/LinearGradient";
import { castShadow } from "@/src/theme";
import { liteShadow } from "@/src/utils/devicePerformance";

/** Corner radii shared by the shadow and the gradient. */
export type SurfaceShape = Pick<
  ViewStyle,
  | "borderRadius"
  | "borderTopLeftRadius"
  | "borderTopRightRadius"
  | "borderBottomLeftRadius"
  | "borderBottomRightRadius"
>;

type GradientSurfaceProps = {
  colors: LinearGradientProps["colors"];
  start?: LinearGradientProps["start"];
  end?: LinearGradientProps["end"];
  /** Corner radius (or radii) of the surface and of its shadow. */
  radius: number | SurfaceShape;
  /** Outer CSS box shadow, e.g. `0px 6px 12px 0px rgba(...)`. */
  shadow?: string;
  /** Inner shadow (gloss) drawn on the gradient itself. */
  inset?: string;
  /** Position and outer size: margins, alignSelf, maxWidth, opacity. */
  style?: StyleProp<ViewStyle>;
  /** Size, padding and layout of the content. */
  contentStyle?: StyleProp<ViewStyle>;
  children?: ReactNode;
};

/**
 * A gradient with a rounded outer shadow.
 *
 * `react-native-linear-gradient` is a third-party native view: on Android's
 * new architecture a `boxShadow` set on it ignores its corner radius and is
 * drawn as a square. So the outer shadow lives on a plain `View` with the same
 * corners, and the gradient sits inside it.
 */
const GradientSurface = ({
  colors,
  start,
  end,
  radius,
  shadow,
  inset,
  style,
  contentStyle,
  children,
}: GradientSurfaceProps) => {
  const shape: SurfaceShape =
    typeof radius === "number" ? { borderRadius: radius } : radius;

  return (
    <View
      style={[
        shape,
        castShadow(liteShadow(shadow), String(colors[colors.length - 1])),
        style,
      ]}
    >
      <LinearGradient
        colors={colors}
        start={start}
        end={end}
        style={[shape, { boxShadow: inset }, contentStyle]}
      >
        {children}
      </LinearGradient>
    </View>
  );
};

export default memo(GradientSurface);
