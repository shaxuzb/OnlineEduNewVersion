import React, { memo, useMemo } from "react";
import { StyleSheet } from "react-native";
import { SvgFromXml } from "react-native-svg";
import AppText from "@/src/components/ui/AppText";
import { usePalette } from "@/src/theme";

type MathAnswerProps = {
  math: string;
  maxHeight: number;
  /**
   * Room for a formula on its own line: bigger, with full-size fractions. A
   * number, because a picture shrunk by the layout alone lost its lower half
   * on Android.
   */
  lineWidth?: number;
};

type Formula = { svg: string; size: { width: number; height: number } };

/** The keyboard's mark for a part left empty; MathJax does not know it. */
const EMPTY_PART = /\\placeholder(?:\{[^{}]*\})?/g;

/**
 * Loaded with the first formula, not with the screen: the package starts a
 * whole MathJax, which held up the opening of every certificate test. With
 * `require`, because it ships untyped sources that would otherwise be
 * type-checked together with the app.
 */
const drawFormula = (math: string): Formula | null => {
  const { MathjaxFactory } = require("react-native-math-view/src/fallback");
  try {
    return MathjaxFactory().toSVG(math.replace(EMPTY_PART, "\\square "));
  } catch {
    // Something half typed: shown as the text it is.
    return null;
  }
};

/** Starts MathJax ahead of the first answer; it holds the app for a moment. */
export const warmUpFormulas = () => void drawFormula("1");

/**
 * A typed answer as a formula, at the same text size on both platforms.
 *
 * The library's own Android view stretches the formula to its box: "5" came
 * out several times larger than "\\frac{1}{2}". Its SVG keeps the natural size
 * and only shrinks what does not fit. The color is written into the picture:
 * on Android a sign inside a root did not inherit it and stayed black.
 */
const MathAnswer = ({ math, maxHeight, lineWidth }: MathAnswerProps) => {
  const { text } = usePalette();
  const display = lineWidth !== undefined;
  const formula = useMemo(
    () => drawFormula(display ? `\\Large\\displaystyle ${math}` : math),
    [display, math],
  );
  const xml = useMemo(
    () => formula?.svg.replace(/currentColor/g, text),
    [formula, text],
  );

  if (!formula || !xml) {
    return (
      <AppText size={16} weight="semibold" numberOfLines={1}>
        {math}
      </AppText>
    );
  }
  if (display) {
    const { width, height } = formula.size;
    const scale = Math.min(1, lineWidth / width, maxHeight / height);
    return (
      <SvgFromXml
        xml={xml}
        color={text}
        width={width * scale}
        height={height * scale}
      />
    );
  }
  return (
    <SvgFromXml
      xml={xml}
      color={text}
      {...formula.size}
      style={[styles.math, { maxHeight }]}
    />
  );
};

const styles = StyleSheet.create({ math: { maxWidth: "100%" } });

export default memo(MathAnswer);
