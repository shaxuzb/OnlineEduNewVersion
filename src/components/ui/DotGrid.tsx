import React, { memo } from "react";
import { StyleProp, ViewStyle } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { s } from "@/src/theme";

const DOTS = [0, 1, 2, 3, 4, 5, 6, 7, 8];

type DotGridProps = { color?: string; style?: StyleProp<ViewStyle> };

/** Faint 3×3 dots in the corner of a colored card. */
const DotGrid = ({
  color = "rgba(255, 255, 255, 0.34)",
  style,
}: DotGridProps) => (
  <Svg width={s(17)} height={s(17)} viewBox="0 0 17 17" style={style}>
    {DOTS.map((dot) => (
      <Circle
        key={dot}
        cx={1.5 + (dot % 3) * 7}
        cy={1.5 + Math.floor(dot / 3) * 7}
        r={1.5}
        fill={color}
      />
    ))}
  </Svg>
);

export default memo(DotGrid);
