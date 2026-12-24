import type { NavigationProp } from "@react-navigation/native";
import { useCallback, useMemo, useState } from "react";
import {
  useCurrentUserId,
  useMockTest,
  useSubmitMockTestResults,
} from "@/src/hooks/useQuiz";
import type { AlertWork } from "@/src/components/alert/alertService";
import type { RootStackParamList } from "@/src/navigation/rootTypes";
import { getApiMessage } from "@/src/services/api/apiError";
import {
  alertNothingAnswered,
  alertSubmitFailed,
  alertUserMissing,
  confirmFinishTest,
} from "../utils/testAlerts";

interface MockAnswer {
  questionId: number;
  selectedOption: string;
  subTestNo: number;
}

/** Answers and submission of one mock test attempt. */
export const useMockTestAttempt = (
  navigation: NavigationProp<RootStackParamList>,
  mockTestId: number,
  mockTestName: string,
) => {
  const { data: testData, isLoading, error } = useMockTest(mockTestId);
  // `useMutation` returns a new object on every render; `mutateAsync` is the
  // stable member to depend on.
  const { mutateAsync, isPending: isSubmitting } = useSubmitMockTestResults();
  const userId = useCurrentUserId();
  const [answers, setAnswers] = useState<Record<number, MockAnswer>>({});

  const answersByQuestion = useMemo(
    () =>
      Object.fromEntries(
        Object.values(answers).map((a) => [a.questionId, a.selectedOption]),
      ) as Record<number, string | null>,
    [answers],
  );

  const selectAnswer = useCallback(
    (
      selectedOption: string | null,
      questionId: number,
      subTestNo: number | null | undefined,
    ) => {
      if (!selectedOption) return;
      const next = { questionId, selectedOption, subTestNo: subTestNo ?? 1 };
      setAnswers((prev) => {
        const existing = prev[questionId];
        return existing?.selectedOption === next.selectedOption &&
          existing.subTestNo === next.subTestNo
          ? prev
          : { ...prev, [questionId]: next };
      });
    },
    [],
  );

  const finish = useCallback(() => {
    if (!userId || !mockTestId) {
      alertUserMissing();
      return;
    }
    const given = Object.values(answers);
    if (given.length === 0) {
      alertNothingAnswered();
      return;
    }

    // The dialog's button waits for the server, then the results open.
    const submit: AlertWork = {
      work: () =>
        mutateAsync({
          testId: mockTestId,
          userId,
          answers: given.map((answer) => ({
            questionNumber: answer.questionId,
            subTestNo: answer.subTestNo,
            partIndex:
              testData?.answerKeys?.find(
                (key) => key.dbQuestionNumber === answer.questionId,
              )?.partIndex || 0,
            answer: answer.selectedOption,
          })),
        }),
      done: () =>
        navigation.navigate("MockQuizResults", {
          mockTestId,
          userId,
          mockTestName,
        }),
      failed: (submitError) => {
        console.error("Error submitting quiz:", submitError);
        alertSubmitFailed(submit, getApiMessage(submitError));
      },
    };

    confirmFinishTest(testData?.questionCount ?? 0, given.length, submit);
  }, [
    answers,
    mockTestId,
    mockTestName,
    mutateAsync,
    navigation,
    testData,
    userId,
  ]);

  return {
    testData,
    isLoading,
    error,
    answersByQuestion,
    selectAnswer,
    finish,
    isSubmitting,
  };
};
