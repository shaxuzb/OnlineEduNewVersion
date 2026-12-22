import React, { useCallback, useEffect, useMemo, useRef } from "react";
import {
  FlatList,
  ListRenderItemInfo,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
} from "react-native";
import AppText from "@/src/components/ui/AppText";
import { GUTTER, s } from "@/src/theme";
import AnswerSheet from "../../../components/sheet/AnswerSheet";
import { LocalQuizAnswer, ModalQuestionRow } from "../types";
import {
  ModalQuestionRowItem,
  questionRowLength,
} from "./ModalQuestionRowItem";

interface ModalHeaderRow {
  type: "header";
  key: string;
  subTestNo: string;
}

type ModalListRow = ModalHeaderRow | ModalQuestionRow;

const HEADER_HEIGHT = s(36);

type Props = {
  groupedTestData: [string, any[]][];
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
  initialScrollY: number;
  onScrollYChange: (value: number) => void;
  onClose: () => void;
};

/** Every question of the exam, grouped by sub-test, in one sheet. */
export const CertificateAnswerSheet = ({
  groupedTestData,
  answersByKey,
  onSelectOption,
  onOpenMathInput,
  initialScrollY,
  onScrollYChange,
  onClose,
}: Props) => {
  const listRef = useRef<FlatList<ModalListRow>>(null);

  const flatRows = useMemo<ModalListRow[]>(() => {
    const rows: ModalListRow[] = [];
    groupedTestData.forEach(([subTest, items]) => {
      rows.push({
        type: "header",
        key: `header-${subTest}`,
        subTestNo: String(subTest),
      });

      const groupedByQuestion = (items as any[]).reduce(
        (acc: Record<number, any[]>, key: any) => {
          if (!acc[key.dbQuestionNumber]) {
            acc[key.dbQuestionNumber] = [];
          }
          acc[key.dbQuestionNumber].push(key);
          return acc;
        },
        {},
      );

      Object.values(groupedByQuestion).forEach((sameQuestionItems) => {
        const sortedParts = [...sameQuestionItems].sort(
          (a: any, b: any) => (a.partIndex ?? 0) - (b.partIndex ?? 0),
        );
        const base = sortedParts[0];
        let parsedOptions: string[] = [];
        if (base.options) {
          try {
            parsedOptions = JSON.parse(base.options);
          } catch {
            parsedOptions = [];
          }
        }

        rows.push({
          type: "question",
          key: `q-${base.dbQuestionNumber}-${subTest}`,
          subTestNo: (base.subTestNo ?? Number(subTest)) || 1,
          dbQuestionNumber: base.dbQuestionNumber,
          questionNumber: base.questionNumber,
          answerType: base.answerType,
          options: parsedOptions,
          parts: sortedParts.map((p: any) => ({
            answerKeyId: p.id,
            partIndex: p.partIndex ?? 0,
            partLabel: p.partLabel ?? null,
          })),
        });
      });
    });
    return rows;
  }, [groupedTestData]);

  const rowLayouts = useMemo(() => {
    let offset = 0;
    return flatRows.map((row, index) => {
      const length =
        row.type === "header" ? HEADER_HEIGHT : questionRowLength(row);
      const layout = { length, offset, index };
      offset += length;
      return layout;
    });
  }, [flatRows]);

  const getItemLayout = useCallback(
    (_data: ArrayLike<ModalListRow> | null | undefined, index: number) =>
      rowLayouts[index] ?? { length: 0, offset: 0, index },
    [rowLayouts],
  );

  const { answered, total } = useMemo(() => {
    let done = 0;
    let count = 0;
    flatRows.forEach((row) => {
      if (row.type !== "question") return;
      count += 1;
      if (row.parts.some((p) => answersByKey[p.answerKeyId]?.selectedOption)) {
        done += 1;
      }
    });
    return { answered: done, total: count };
  }, [answersByKey, flatRows]);

  const handleListScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      onScrollYChange(event.nativeEvent.contentOffset.y);
    },
    [onScrollYChange],
  );

  // Opens where the student left the sheet last time.
  useEffect(() => {
    const id = setTimeout(() => {
      listRef.current?.scrollToOffset({
        offset: initialScrollY,
        animated: false,
      });
    }, 0);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const renderRow = useCallback(
    ({ item }: ListRenderItemInfo<ModalListRow>) => {
      if (item.type === "header") {
        return (
          <AppText size={15} weight="bold" color="muted" style={styles.header}>
            {`${item.subTestNo}-test`}
          </AppText>
        );
      }
      return (
        <ModalQuestionRowItem
          item={item}
          answersByKey={answersByKey}
          onSelectOption={onSelectOption}
          onOpenMathInput={onOpenMathInput}
        />
      );
    },
    [answersByKey, onOpenMathInput, onSelectOption],
  );

  return (
    <AnswerSheet
      title="Javoblar"
      note={`${answered} / ${total}`}
      onClose={onClose}
    >
      <FlatList
        ref={listRef}
        contentContainerStyle={styles.list}
        data={flatRows}
        keyExtractor={(item) => item.key}
        renderItem={renderRow}
        getItemLayout={getItemLayout}
        showsVerticalScrollIndicator={false}
        onScroll={handleListScroll}
        scrollEventThrottle={16}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={6}
        updateCellsBatchingPeriod={30}
        removeClippedSubviews
        keyboardShouldPersistTaps="handled"
      />
    </AnswerSheet>
  );
};

const styles = StyleSheet.create({
  list: { paddingHorizontal: GUTTER, paddingBottom: s(12) },
  header: {
    height: HEADER_HEIGHT,
    paddingTop: s(8),
    paddingHorizontal: s(4),
  },
});
