import React, { memo, ReactNode, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { font, usePalette } from "@/src/theme";

/** Width of the board in the design; its boards count in these units. */
export const STAGE_WIDTH = 358;

type StageProps = {
  /** Height of the drawing, in design units. */
  height: number;
  /** `k` turns design units into points on this phone. */
  children: (k: number) => ReactNode;
};

/** Gives a drawing the largest size that fits the board, in the middle. */
const Stage = ({ height, children }: StageProps) => {
  const [k, setK] = useState(0);
  return (
    <View
      style={styles.board}
      onLayout={({ nativeEvent: { layout } }) =>
        setK(Math.min(layout.width / STAGE_WIDTH, layout.height / height))
      }
    >
      {k > 0 ? (
        <View style={{ width: STAGE_WIDTH * k, height: height * k }}>
          {children(k)}
        </View>
      ) : null}
    </View>
  );
};

type BoardTextProps = { size: number; color?: string; children: ReactNode };

/** Text that grows with the drawing and not with the system font. */
export const BoardText = memo(function BoardText({
  size,
  color,
  children,
}: BoardTextProps) {
  const { heading } = usePalette();
  return (
    <Text
      allowFontScaling={false}
      numberOfLines={1}
      style={[
        styles.text,
        {
          fontSize: size,
          lineHeight: Math.round(size * 1.25),
          color: color ?? heading,
        },
      ]}
    >
      {children}
    </Text>
  );
});

const styles = StyleSheet.create({
  board: { flex: 1, alignItems: "center", justifyContent: "center" },
  text: {
    fontFamily: font.bold,
    textAlign: "center",
    includeFontPadding: false,
  },
});

export default memo(Stage);
