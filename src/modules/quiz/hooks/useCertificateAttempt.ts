import type { NavigationProp } from "@react-navigation/native";
import { useCallback, useRef, useState } from "react";
import {
  useCurrentUserId,
  useSubmitTestResults,
  useThemeTest,
} from "@/src/hooks/useQuiz";
import type { AlertWork } from "@/src/components/alert/alertService";
import type { RootStackParamList } from "@/src/navigation/rootTypes";
import { getApiMessage } from "@/src/services/api/apiError";
import type { LocalQuizAnswer } from "../screens/CertificateQuizScreen/types";
import { toCertificateSubmission } from "../utils/answerKeys";
import {
  alertNothingAnswered,
  alertSubmitFailed,
  alertUserMissing,
  confirmFinishTest,
} from "../utils/testAlerts";

/** Answers and submission of one certificate test attempt. */
export const useCertificateAttempt = (
  navigation: NavigationProp<RootStackParamList>,
  testId: number,
  mavzu: string,
) => {
  const { data: testData, isLoading, error } = useThemeTest(testId);
  // `useMutation` returns a new object on every render; only these members
  // are stable enough to be hook dependencies.
  const { mutateAsync, isPending: isSubmitting } = useSubmitTestResults();
  const userId = useCurrentUserId();
  const submissionRef = useRef<Promise<unknown> | null>(null);
  const [answersByKey, setAnswersByKey] = useState<
    Record<number, LocalQuizAnswer>
  >({});

  const selectOption = useCallback(
    (
      answerKeyId: number,
      questionId: number,
      partIndex: number,
      option: string,
      subTestNo: number,
    ) => {
      setAnswersByKey((prev) =>
        prev[answerKeyId]?.selectedOption === option
          ? prev
          : {
              ...prev,
              [answerKeyId]: {
                answerKeyId,
                questionId,
                partIndex,
                selectedOption: option,
                subTestNo,
                isConfirmed: true,
              },
            },
      );
    },
    [],
  );

  const finish = useCallback(
    ({ autoSubmit = false }: { autoSubmit?: boolean } = {}) => {
      if (isSubmitting || submissionRef.current) return;
      if (!userId || !testId) {
        alertUserMissing();
        return;
      }
      const answers = Object.values(answersByKey);
      if (!answers.some((answer) => answer.selectedOption)) {
        alertNothingAnswered(autoSubmit);
        return;
      }

      // Behind the confirmation the clock still runs, so both may ask to send.
      const submit: AlertWork = {
        work: async () => {
          submissionRef.current ??= mutateAsync({
            testId,
            userId,
            answers: toCertificateSubmission(
              testData?.answerKeys ?? [],
              answers,
            ),
          });
          await submissionRef.current;
        },
        done: () =>
          navigation.navigate("QuizResultsSertificate", {
            testId,
            userId,
            themeId: testData?.themeId as number,
            mavzu: mavzu || "1-mavzu",
          }),
        failed: (submitError) => {
          submissionRef.current = null;
          console.error("Error submitting quiz:", submitError);
          alertSubmitFailed(submit, getApiMessage(submitError));
        },
      };

      if (autoSubmit) {
        submit.work().then(submit.done, submit.failed);
        return;
      }
      confirmFinishTest(
        testData?.questionCount ?? 0,
        new Set(
          answers
            .filter((answer) => answer.selectedOption)
            .map((answer) => answer.questionId),
        ).size,
        submit,
      );
    },
    [
      answersByKey,
      isSubmitting,
      mavzu,
      mutateAsync,
      navigation,
      testData,
      testId,
      userId,
    ],
  );

  return {
    testData,
    isLoading,
    error,
    answersByKey,
    selectOption,
    finish,
    isSubmitting,
  };
};
