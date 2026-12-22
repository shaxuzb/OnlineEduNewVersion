import React, { ComponentType, memo } from "react";
import { StyleProp, StyleSheet, ViewStyle } from "react-native";
import { usePalette } from "@/src/theme";

// Loaded with `require`: the package ships untyped sources that would
// otherwise be type-checked together with the app.
const MathView: ComponentType<{
  math: string;
  color: string;
  style: StyleProp<ViewStyle>;
}> = require("react-native-math-view/src/fallback").default;

type MathAnswerProps = {
  math: string;
  maxHeight: number;
};

/**
 * A typed answer as a formula, at the same text size on both platforms.
 *
 * The library's own Android view stretches the formula to its box: "5" came
 * out several times larger than "\\frac{1}{2}". Its SVG version, which iOS
 * always uses, keeps the natural size and only shrinks what does not fit.
 */
const MathAnswer = ({ math, maxHeight }: MathAnswerProps) => {
  const palette = usePalette();
  return (
    <MathView
      math={math}
      color={palette.text}
      style={[styles.math, { maxHeight }]}
    />
  );
};

const styles = StyleSheet.create({ math: { maxWidth: "100%" } });

export default memo(MathAnswer);
