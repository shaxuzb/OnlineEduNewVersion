import React, { useCallback, useEffect, useMemo } from "react";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { modalService } from "@/src/components/modals/modalService";
import { useAuth } from "@/src/context/AuthContext";
import { useFocusedHardwareBack } from "@/src/hooks/useFocusedHardwareBack";
import { RootStackParamList } from "@/src/navigation/rootTypes";
import { usePalette } from "@/src/theme";
import type { QuizResultData, QuizResultsResponse } from "@/src/types";
import { groupWrongAnswers } from "../../utils/groupWrongAnswers";
import { ResultsLayout } from "@/src/components/results";

interface ResultsViewProps {
  navigation: NativeStackNavigationProp<RootStackParamList>;
  title: string;
  quizResults: QuizResultsResponse | undefined;
  isLoading: boolean;
  /** One attempt opened from the history: leaving returns there. */
  isFromHistory?: boolean;
  onOpenHistory: () => void;
  /** Called only for users whose plan includes solutions. */
  onOpenSolution: (result: QuizResultData) => void;
}

/** Score, wrong answers and next steps after a theme or mock test. */
export default function ResultsView({
  navigation,
  title,
  quizResults,
  isLoading,
  isFromHistory = false,
  onOpenHistory,
  onOpenSolution,
}: ResultsViewProps) {
  const palette = usePalette();
  const { plan } = useAuth();
  const hasSolutionAccess = Boolean(
    plan?.plan.subscriptionFeatures.find((item) => item.code === "SOLUTION"),
  );
  const result = quizResults?.[0];
  const wrongGroups = useMemo(
    () =>
      groupWrongAnswers(result).map(([subTest, answers]) => ({
        subTest,
        labels: answers.map((answer) => String(answer.questionNumber)),
      })),
    [result],
  );

  const handleFinish = useCallback(() => {
    if (isFromHistory) {
      navigation.goBack();
      return;
    }
    navigation.reset({
      index: 0,
      routes: [
        {
          name: "MainTabs",
          state: {
            routes: [
              {
                name: "Courses",
                state: {
                  routes: [{ name: "CoursesList" }],
                },
              },
            ],
          },
        },
      ],
    });
  }, [isFromHistory, navigation]);

  // The swipe gesture is off here, so the hardware button and the header's
  // back button take the same exit as "Yakunlash".
  useFocusedHardwareBack(handleFinish);

  useEffect(() => {
    navigation.setOptions({
      headerBackVisible: false,
      gestureEnabled: isFromHistory,
      freezeOnBlur: true,
    });
  }, [isFromHistory, navigation]);

  const handleOpenSolution = useCallback(() => {
    if (!result) return;
    if (hasSolutionAccess) onOpenSolution(result);
    else modalService.open();
  }, [hasSolutionAccess, onOpenSolution, result]);

  return (
    <ResultsLayout
      title={title}
      state={isLoading ? "loading" : result ? "ready" : "missing"}
      percent={result?.percent ?? 0}
      ringValue={result ? `${result.percent.toFixed(0)}%` : undefined}
      rows={
        result
          ? [
              {
                label: "To‘g‘ri",
                value: `${result.score} ta`,
                color: palette.success,
              },
              {
                label: "Noto‘g‘ri",
                value: `${result.maxScore - result.score} ta`,
                color: palette.danger,
              },
            ]
          : []
      }
      wrongGroups={wrongGroups}
      hasSolutionAccess={hasSolutionAccess}
      onOpenHistory={isFromHistory ? undefined : onOpenHistory}
      onOpenSolution={handleOpenSolution}
      onFinish={handleFinish}
      finishTitle={isFromHistory ? "Qaytish" : undefined}
    />
  );
}
