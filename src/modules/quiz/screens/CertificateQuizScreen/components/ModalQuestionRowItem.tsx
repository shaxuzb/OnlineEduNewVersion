import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import MathView from "react-native-math-view";
import AppText from "@/src/components/ui/AppText";
import { s, usePalette } from "@/src/theme";
import AnswerRow, {
  ANSWER_ROW_GAP,
  ANSWER_ROW_HEIGHT,
} from "../../../components/sheet/AnswerRow";
import OptionCircle from "../../../components/sheet/OptionCircle";
import { LocalQuizAnswer, ModalQuestionRow } from "../types";

const INPUT_HEIGHT = s(44);
const PART_GAP = s(8);
const PADDING = s(8);

/** Height of a row, the space under it included, for `getItemLayout`. */
export const questionRowLength = (row: ModalQuestionRow) =>
  (row.answerType === 1
    ? ANSWER_ROW_HEIGHT
    : PADDING * 2 +
      row.parts.length * INPUT_HEIGHT +
      Math.max(0, row.parts.length - 1) * PART_GAP) + ANSWER_ROW_GAP;

type Props = {
  item: ModalQuestionRow;
  answersByKey: Record<number, LocalQuizAnswer>;
  onSelectOption: (
    answerKeyId: number,
    questionId: number,
    partIndex: number,
    option: string,
    subTestNo: number,
  ) => void;
  onOpenMathInput: (
    answerKeyId: number,
    questionId: number,
    partIndex: number,
    subTestNo: number,
    value: string,
    label: string,
  ) => void;
};

/** One question in the answer sheet: letters, or fields for typed answers. */
export const ModalQuestionRowItem = React.memo(
  ({ item, answersByKey, onSelectOption, onOpenMathInput }: Props) => {
    const palette = usePalette();
    const primaryPart = item.parts[0];
    const selected = primaryPart
      ? (answersByKey[primaryPart.answerKeyId]?.selectedOption ?? null)
      : null;

    if (item.answerType === 1 && item.options.length > 0) {
      return (
        <AnswerRow number={item.questionNumber}>
          {item.options.map((option) => (
            <OptionCircle
              key={`${item.dbQuestionNumber}-${option}`}
              label={option}
              selected={selected === option}
              accessibilityLabel={`${item.questionNumber}-savol ${option}`}
              onPress={() =>
                onSelectOption(
                  primaryPart?.answerKeyId ?? item.dbQuestionNumber,
                  item.dbQuestionNumber,
                  primaryPart?.partIndex ?? 0,
                  option,
                  item.subTestNo,
                )
              }
            />
          ))}
        </AnswerRow>
      );
    }

    return (
      <AnswerRow
        number={item.questionNumber}
        height={questionRowLength(item) - ANSWER_ROW_GAP}
      >
        <View style={styles.parts}>
          {item.parts.map((part, idx) => {
            const partValue =
              answersByKey[part.answerKeyId]?.selectedOption ?? "";
            const label =
              item.parts.length > 1
                ? part.partLabel || `${idx + 1}-qism`
                : null;
            return (
              <View
                key={`${item.key}-part-${part.answerKeyId}`}
                style={styles.part}
              >
                {label ? (
                  <AppText
                    size={13}
                    weight="bold"
                    color="muted"
                    style={styles.label}
                  >
                    {label}
                  </AppText>
                ) : null}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${item.questionNumber}-savol${label ? ` ${label}` : ""} javobini kiritish`}
                  onPress={() =>
                    onOpenMathInput(
                      part.answerKeyId,
                      item.dbQuestionNumber,
                      part.partIndex,
                      item.subTestNo,
                      partValue,
                      `${item.questionNumber}-savol${label ? `, ${label}` : ""}`,
                    )
                  }
                  style={({ pressed }) => [
                    styles.input,
                    {
                      backgroundColor: partValue
                        ? palette.selected
                        : palette.inset,
                      borderColor: partValue
                        ? palette.primary
                        : palette.insetBorder,
                    },
                    pressed && styles.pressed,
                  ]}
                >
                  {partValue ? (
                    <MathView
                      math={partValue}
                      color={palette.text}
                      style={styles.math}
                    />
                  ) : (
                    <AppText
                      size={14.5}
                      weight="semibold"
                      color={palette.placeholder}
                    >
                      Javobni kiriting
                    </AppText>
                  )}
                </Pressable>
              </View>
            );
          })}
        </View>
      </AnswerRow>
    );
  },
  (prev, next) => {
    if (
      prev.item !== next.item ||
      prev.onSelectOption !== next.onSelectOption ||
      prev.onOpenMathInput !== next.onOpenMathInput
    ) {
      return false;
    }
    const prevParts = prev.item.parts;
    const nextParts = next.item.parts;
    if (prevParts.length !== nextParts.length) return false;
    for (let i = 0; i < prevParts.length; i += 1) {
      const prevPart = prevParts[i];
      const nextPart = nextParts[i];
      if (prevPart.answerKeyId !== nextPart.answerKeyId) return false;
      const prevSelected =
        prev.answersByKey[prevPart.answerKeyId]?.selectedOption ?? null;
      const nextSelected =
        next.answersByKey[nextPart.answerKeyId]?.selectedOption ?? null;
      if (prevSelected !== nextSelected) return false;
    }
    return true;
  },
);

const styles = StyleSheet.create({
  parts: { flex: 1, gap: PART_GAP, paddingVertical: PADDING },
  part: { flexDirection: "row", alignItems: "center", gap: s(8) },
  label: { minWidth: s(22) },
  input: {
    flex: 1,
    height: INPUT_HEIGHT,
    borderRadius: s(15),
    borderWidth: 1.5,
    paddingHorizontal: s(14),
    justifyContent: "center",
  },
  math: { maxHeight: s(36) },
  pressed: { opacity: 0.75 },
});
