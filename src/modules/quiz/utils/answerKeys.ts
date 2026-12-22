import type { QuizAnswer } from "@/src/types";

interface AnswerKeyRef {
  dbQuestionNumber: number;
  subTestNo: number;
}

export interface ConfirmedAnswer {
  questionId: number;
  partIndex: number;
  subTestNo: number;
  selectedOption: string | null;
}

/** Sub-test numbers in ascending order, without repeats. */
export const getSubTestNumbers = (keys: readonly AnswerKeyRef[]): number[] =>
  Array.from(new Set(keys.map((key) => key.subTestNo))).sort((a, b) => a - b);

export const groupBySubTest = <T extends AnswerKeyRef>(
  keys: readonly T[],
): [string, T[]][] => {
  const groups: Record<string, T[]> = {};
  for (const key of keys) (groups[key.subTestNo] ??= []).push(key);
  return Object.entries(groups);
};

/**
 * Certificate questions may have several parts. The API expects part 0 for a
 * single-part question and the 1-based part number otherwise.
 */
export const toCertificateSubmission = (
  keys: readonly AnswerKeyRef[],
  answers: readonly ConfirmedAnswer[],
): QuizAnswer[] => {
  const partCount = new Map<number, number>();
  for (const { dbQuestionNumber } of keys) {
    partCount.set(dbQuestionNumber, (partCount.get(dbQuestionNumber) ?? 0) + 1);
  }

  return answers.map((answer) => ({
    questionNumber: answer.questionId,
    subTestNo: answer.subTestNo,
    partIndex:
      (partCount.get(answer.questionId) ?? 0) > 1 ? answer.partIndex || 1 : 0,
    answer: answer.selectedOption || "",
  }));
};

export const formatClock = (totalSeconds: number): string =>
  [
    Math.floor(totalSeconds / 3600),
    Math.floor((totalSeconds % 3600) / 60),
    totalSeconds % 60,
  ]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");
