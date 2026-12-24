import React, { memo, useId } from "react";
import { StyleSheet } from "react-native";
import Svg, { Defs, Path, Pattern, Rect } from "react-native-svg";
import { s, usePalette } from "@/src/theme";

const CELL = 17;

/** Fills its parent with the squares of a maths notebook. */
const SquaredPaper = () => {
  const palette = usePalette();
  const id = `squares${useId().replace(/:/g, "")}`;
  return (
    <Svg
      width="100%"
      height="100%"
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
    >
      <Defs>
        <Pattern
          id={id}
          width={s(CELL)}
          height={s(CELL)}
          patternUnits="userSpaceOnUse"
        >
          <Path
            d={`M ${s(CELL)} 0 L 0 0 0 ${s(CELL)}`}
            fill="none"
            stroke={palette.divider}
            strokeWidth={1}
          />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${id})`} />
    </Svg>
  );
};

export default memo(SquaredPaper);
