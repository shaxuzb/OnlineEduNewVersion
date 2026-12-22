import React, { memo } from "react";
import { StyleSheet, Text, TextProps } from "react-native";
import { font, s, usePalette } from "@/src/theme";

type SchemeColor = "heading" | "text" | "muted" | "link";

export type AppTextProps = TextProps & {
  /** Design size at 390 wide. */
  size?: number;
  weight?: keyof typeof font;
  /** A scheme color name, "white", or any color value. */
  color?: SchemeColor | "white" | (string & {});
  align?: "left" | "center" | "right";
};

const isSchemeColor = (color: string): color is SchemeColor =>
  color === "heading" ||
  color === "text" ||
  color === "muted" ||
  color === "link";

/** Every text in the app: brand font, scaled size, scheme color. */
const AppText = ({
  size = 15,
  weight = "medium",
  color = "text",
  align,
  style,
  ...rest
}: AppTextProps) => {
  const palette = usePalette();
  const fontSize = s(size);

  return (
    <Text
      // Large system fonts may grow the text, but not break the layout.
      maxFontSizeMultiplier={1.2}
      {...rest}
      style={[
        styles.base,
        {
          fontFamily: font[weight],
          fontSize,
          lineHeight: Math.round(fontSize * 1.3),
          color: isSchemeColor(color) ? palette[color] : color,
          textAlign: align,
        },
        style,
      ]}
    />
  );
};

const styles = StyleSheet.create({
  base: { includeFontPadding: false },
});

export default memo(AppText);
