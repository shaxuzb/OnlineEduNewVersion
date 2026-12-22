import { useCallback, useRef } from "react";
import type { MathKeyboardRef } from "../components/MathKeyboard";

interface ActiveAnswer {
  answerKeyId: number;
  questionId: number;
  partIndex: number;
  subTestNo: number;
}

type SaveAnswer = (
  answerKeyId: number,
  questionId: number,
  partIndex: number,
  option: string,
  subTestNo: number,
) => void;

/** Connects the formula keyboard to the written answer being edited. */
export const useMathAnswerInput = (onSave: SaveAnswer) => {
  const keyboardRef = useRef<MathKeyboardRef>(null);
  const activeRef = useRef<ActiveAnswer | null>(null);

  const open = useCallback(
    (
      answerKeyId: number,
      questionId: number,
      partIndex: number,
      subTestNo: number,
      value: string,
      label: string,
    ) => {
      activeRef.current = { answerKeyId, questionId, partIndex, subTestNo };
      keyboardRef.current?.open(value, label);
    },
    [],
  );

  const change = useCallback(
    (next: string) => {
      const active = activeRef.current;
      if (!active) return;
      onSave(
        active.answerKeyId,
        active.questionId,
        active.partIndex,
        next,
        active.subTestNo,
      );
    },
    [onSave],
  );

  const close = useCallback(() => {
    activeRef.current = null;
  }, []);

  return { keyboardRef, open, change, close };
};
