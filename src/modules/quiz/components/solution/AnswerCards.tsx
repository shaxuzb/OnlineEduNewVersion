import React, { memo, ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import AppText from "@/src/components/ui/AppText";
import Card from "@/src/components/ui/Card";
import { s, usePalette } from "@/src/theme";

type AnswerCardsProps = {
  /** Plain text, or a formula view for typed answers. */
  correct: ReactNode;
  mine: ReactNode;
  isCorrect: boolean;
};

const Value = ({ children, color }: { children: ReactNode; color: string }) =>
  typeof children === "string" || typeof children === "number" ? (
    <AppText
      size={20}
      weight="bold"
      color={color}
      numberOfLines={1}
      adjustsFontSizeToFit
    >
      {children}
    </AppText>
  ) : (
    <View style={styles.formula}>{children}</View>
  );

/** The right answer next to the one the student gave. */
const AnswerCards = ({ correct, mine, isCorrect }: AnswerCardsProps) => {
  const palette = usePalette();
  return (
    <View style={styles.row}>
      <Card style={styles.card}>
        <AppText size={13.5} color="muted">
          To‘g‘ri javob
        </AppText>
        <Value color={palette.success}>{correct}</Value>
      </Card>
      <Card style={styles.card}>
        <AppText size={13.5} color="muted">
          Sizning javobingiz
        </AppText>
        <Value color={isCorrect ? palette.success : palette.danger}>
          {mine}
        </Value>
      </Card>
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: s(11) },
  card: { flex: 1, paddingVertical: s(12), paddingHorizontal: s(14) },
  formula: { minHeight: s(26), justifyContent: "center" },
});

export default memo(AnswerCards);
