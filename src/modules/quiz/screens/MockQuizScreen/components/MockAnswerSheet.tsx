import React, { memo, useCallback, useMemo } from "react";
import { FlatList, ListRenderItemInfo, StyleSheet } from "react-native";
import type { QuizAttemptQuestion } from "@/src/services/quiz/quizAttemptUtils";
import { GUTTER, s } from "@/src/theme";
import AnswerRow, {
  ANSWER_ROW_GAP,
  ANSWER_ROW_HEIGHT,
} from "../../../components/sheet/AnswerRow";
import AnswerSheet from "../../../components/sheet/AnswerSheet";
import OptionCircle from "../../../components/sheet/OptionCircle";

type SelectAnswer = (
  selectedOption: string,
  dbQuestionNumber: number,
  subTestNo: number,
) => void;

type MockAnswerSheetProps = {
  subTestNo: number;
  questions: QuizAttemptQuestion[];
  answersByQuestion: Record<number, string | null>;
  onSelect: SelectAnswer;
  onClose: () => void;
};

const ROW = ANSWER_ROW_HEIGHT + ANSWER_ROW_GAP;

const parseOptions = (options: string | null | undefined): string[] => {
  if (!options) return [];
  try {
    return JSON.parse(options);
  } catch {
    return [];
  }
};

const QuestionRow = memo(
  ({
    item,
    selected,
    onSelect,
  }: {
    item: QuizAttemptQuestion;
    selected: string | null;
    onSelect: SelectAnswer;
  }) => {
    const options = useMemo(() => parseOptions(item.options), [item.options]);
    return (
      <AnswerRow number={item.questionNumber}>
        {options.map((option) => (
          <OptionCircle
            key={option}
            label={option}
            selected={selected === option}
            accessibilityLabel={`${item.questionNumber}-savol ${option}`}
            onPress={() =>
              onSelect(option, item.dbQuestionNumber, item.subTestNo)
            }
          />
        ))}
      </AnswerRow>
    );
  },
);

/** Answer letters for every question of one mock sub-test. */
const MockAnswerSheet = ({
  subTestNo,
  questions,
  answersByQuestion,
  onSelect,
  onClose,
}: MockAnswerSheetProps) => {
  const answered = questions.filter(
    (item) => answersByQuestion[item.dbQuestionNumber],
  ).length;

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<QuizAttemptQuestion>) => (
      <QuestionRow
        item={item}
        selected={answersByQuestion[item.dbQuestionNumber] ?? null}
        onSelect={onSelect}
      />
    ),
    [answersByQuestion, onSelect],
  );

  return (
    <AnswerSheet
      title={`${subTestNo}-test`}
      note={`${answered} / ${questions.length}`}
      onClose={onClose}
    >
      <FlatList
        data={questions}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        getItemLayout={(_, index) => ({
          length: ROW,
          offset: ROW * index,
          index,
        })}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={questions.length > 13}
        initialNumToRender={12}
        windowSize={7}
      />
    </AnswerSheet>
  );
};

const styles = StyleSheet.create({
  list: { paddingHorizontal: GUTTER, paddingTop: s(2), paddingBottom: s(12) },
});

export default memo(MockAnswerSheet);
