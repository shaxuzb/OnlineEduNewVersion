import type { QuizResultAnswer, QuizResultData } from "@/src/types";

/** Wrong or skipped answers, grouped by sub-test in ascending order. */
export const groupWrongAnswers = (
  result: QuizResultData | undefined,
): [string, QuizResultAnswer[]][] => {
  if (!result) return [];

  const grouped: Record<string, QuizResultAnswer[]> = {};
  for (const answer of result.answers) {
    if (answer.isCorrect) continue;
    (grouped[answer.subTestNo] ??= []).push(answer);
  }
  return Object.entries(grouped);
};
