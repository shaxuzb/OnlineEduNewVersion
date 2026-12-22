import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useCallback, useEffect, useMemo } from "react";
import { modalService } from "@/src/components/modals/modalService";
import { useAuth } from "@/src/context/AuthContext";
import { useFocusedHardwareBack } from "@/src/hooks/useFocusedHardwareBack";
import { useQuizResults } from "@/src/hooks/useQuiz";
import { RootStackParamList } from "@/src/navigation/rootTypes";
import { shouldShowBlockingQueryLoader } from "@/src/utils/queryStateUtils";
import { ResultsLayout } from "@/src/components/results";
import { groupWrongAnswers } from "../../utils/groupWrongAnswers";

type Props = NativeStackScreenProps<
  RootStackParamList,
  "QuizResultsSertificate"
>;

const DEFAULT_TITLE = "IDS mavzulashtirilgan testlar to'plami";

export default function QuizResultsScreenSertificate({
  navigation,
  route,
}: Props) {
  const { plan } = useAuth();
  const { testId, userId, themeId, mavzu, resultId } = route.params;
  const isFromHistory = resultId !== undefined;
  const hasSolutionAccess = Boolean(
    plan?.plan.subscriptionFeatures.find((item) => item.code === "SOLUTION"),
  );
  const {
    data: quizResults,
    isPending: resultsPending,
    isFetching: resultsFetching,
    isFetched: resultsFetched,
  } = useQuizResults(userId, themeId, resultId);
  const result = quizResults?.[0];
  const hasValidResultParams = isFromHistory || Boolean(userId && themeId);
  const showResultsLoading =
    shouldShowBlockingQueryLoader({
      isPending: resultsPending,
      isFetching: resultsFetching,
      isFetched: resultsFetched && hasValidResultParams,
      hasData: Boolean(result),
    }) && hasValidResultParams;

  // Certificate answers carry a part label, e.g. "a" in "a12".
  const wrongGroups = useMemo(
    () =>
      groupWrongAnswers(result).map(([subTest, answers]) => ({
        subTest,
        labels: answers.map(
          (answer) => `${answer.partLabel ?? ""}${answer.questionNumber}`,
        ),
      })),
    [result],
  );

  const handleOpenHistory = useCallback(() => {
    navigation.navigate("QuizResultsHistorySertificate", {
      userId,
      themeId,
      themeName: mavzu,
    });
  }, [mavzu, navigation, themeId, userId]);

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
          params: {
            screen: "Courses",
            params: {
              screen: "CoursesList",
            },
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
    if (!hasSolutionAccess) {
      modalService.open();
      return;
    }
    navigation.navigate("QuizSolutionSertificate", {
      userId,
      testId,
      themeId,
      mavzu: mavzu || DEFAULT_TITLE,
      percent: result.percent,
      resultId,
    });
  }, [
    hasSolutionAccess,
    mavzu,
    navigation,
    result,
    resultId,
    testId,
    themeId,
    userId,
  ]);

  return (
    <ResultsLayout
      title={mavzu || DEFAULT_TITLE}
      state={showResultsLoading ? "loading" : result ? "ready" : "missing"}
      percent={result?.percent ?? 0}
      ringValue={result?.degree}
      message={result?.resultMessage}
      rows={
        result
          ? [
              { label: "To‘plangan ball", value: String(result.score) },
              { label: "Foiz ko‘rsatkichi", value: `${result.percent}%` },
              { label: "Sertifikat darajasi", value: result.degree },
            ]
          : []
      }
      wrongGroups={wrongGroups}
      hasSolutionAccess={hasSolutionAccess}
      onOpenHistory={isFromHistory ? undefined : handleOpenHistory}
      onOpenSolution={handleOpenSolution}
      onFinish={handleFinish}
      finishTitle={isFromHistory ? "Qaytish" : undefined}
    />
  );
}
