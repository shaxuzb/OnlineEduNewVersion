import React, { memo, useId, useState } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Defs, Path, Pattern, Rect } from "react-native-svg";
import { s, usePalette } from "@/src/theme";

const CELL = 17;

/**
 * Fills its parent with the squares of a maths notebook. Measured, because on
 * Android a picture sized in percent did not follow a parent that grows.
 */
const SquaredPaper = () => {
  const palette = usePalette();
  const id = `squares${useId().replace(/:/g, "")}`;
  const [size, setSize] = useState({ width: 0, height: 0 });
  return (
    <View
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      onLayout={({ nativeEvent: { layout } }) =>
        setSize({ width: layout.width, height: layout.height })
      }
    >
      <Svg {...size}>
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
        <Rect {...size} fill={`url(#${id})`} />
      </Svg>
    </View>
  );
};

export default memo(SquaredPaper);
