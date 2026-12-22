import React, { memo, ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import AppText from "@/src/components/ui/AppText";
import { s, shadow, usePalette } from "@/src/theme";

/** Height of one row and the space under it, for `getItemLayout`. */
export const ANSWER_ROW_HEIGHT = s(53);
export const ANSWER_ROW_GAP = s(8);

type AnswerRowProps = {
  number: string | number;
  children: ReactNode;
  /** Rows with typed answers grow with their parts. */
  height?: number;
};

/** A question number and its answer controls. */
const AnswerRow = ({
  number,
  children,
  height = ANSWER_ROW_HEIGHT,
}: AnswerRowProps) => {
  const palette = usePalette();
  return (
    <View
      style={[
        styles.row,
        {
          height,
          backgroundColor: palette.card,
          boxShadow: shadow(palette.shadow, 5, 12),
        },
      ]}
    >
      <AppText
        size={17}
        weight="bold"
        color="heading"
        numberOfLines={1}
        adjustsFontSizeToFit
        style={styles.number}
      >
        {number}
      </AppText>
      <View style={styles.controls}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: s(19),
    paddingLeft: s(16),
    paddingRight: s(12),
    marginBottom: ANSWER_ROW_GAP,
  },
  number: { width: s(34) },
  controls: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },
});

export default memo(AnswerRow);
