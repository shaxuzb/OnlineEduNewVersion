import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { memo, useCallback, useEffect, useMemo } from "react";
import { modalService } from "@/src/components/modals/modalService";
import { ResultsLayout, WrongGroup } from "@/src/components/results";
import { useAuth } from "@/src/context/AuthContext";
import { useMockQuizResults, useQuizResults } from "@/src/hooks/useQuiz";
import { useSubjectTestStatistics } from "@/src/hooks/useStatistics";
import { RootStackParamList } from "@/src/navigation/rootTypes";
import { usePalette } from "@/src/theme";
import { ThemeTestStatistic } from "@/src/types";
import {
  getStatisticsResultActions,
  getStatisticsResultSource,
  resolveStatisticsViewState,
} from "../../utils/statisticsSourceUtils";

type Props = NativeStackScreenProps<RootStackParamList, "StatistikaDetailTest">;

function StatistikaTestScreen({ navigation, route }: Props) {
  const palette = usePalette();

  const { plan } = useAuth();
  const { testId, userId, subjectId, themeName, themeId, subjectCode, mavzu } =
    route.params;

  const statisticsSource = getStatisticsResultSource(subjectCode);
  const isNationalSubject = statisticsSource === "nationalCertificate";
  const isMockSubject = statisticsSource === "mockTest";
  const resultActions = useMemo(
    () => getStatisticsResultActions(statisticsSource),
    [statisticsSource],
  );

  const {
    data: themeTestStatistics,
    isPending: themeTestPending,
    isFetching: themeTestFetching,
    error: themeTestError,
  } = useSubjectTestStatistics(
    Number(userId),
    Number(subjectId),
    Number(testId),
    statisticsSource === "themeTest",
  );

  const {
    data: mockQuizResults,
    isPending: mockResultsPending,
    isFetching: mockResultsFetching,
    error: mockResultsError,
  } = useMockQuizResults(Number(userId), isMockSubject ? Number(testId) : 0);

  const {
    data: nationalQuizResults,
    isPending: nationalResultsPending,
    isFetching: nationalResultsFetching,
    error: nationalResultsError,
  } = useQuizResults(Number(userId), isNationalSubject ? Number(themeId) : 0);

  const subjectTestStatistics = useMemo<ThemeTestStatistic | undefined>(() => {
    if (!isMockSubject) return themeTestStatistics;

    const mockResult = mockQuizResults?.[0];
    if (!mockResult) return undefined;

    return {
      testId: mockResult.testId,
      name: themeName,
      score: mockResult.score,
      percent: mockResult.percent,
      ordinalNumber: 0,
      correct: mockResult.correctQuestionsCount,
      wrong: mockResult.wrongQuestionsCount,
      total: mockResult.totalQuestionsCount,
      wrongOrUnsolvedNumbers: mockResult.answers
        .filter((answer) => !answer.isCorrect)
        .map((answer) => ({
          subTestNo: answer.subTestNo,
          dbQuestionNumber: answer.dbQuestionNumber,
          partLabel: answer.partLabel,
          questionNumber: answer.questionNumber,
        })),
    };
  }, [isMockSubject, mockQuizResults, themeName, themeTestStatistics]);

  const wrongGroups = useMemo<WrongGroup[]>(() => {
    const source = isNationalSubject
      ? (nationalQuizResults?.[0]?.answers.filter((item) => !item.isCorrect) ??
        [])
      : (subjectTestStatistics?.wrongOrUnsolvedNumbers ?? []);
    const grouped: Record<string, string[]> = {};
    for (const item of source) {
      (grouped[item.subTestNo] ??= []).push(
        `${item.partLabel ?? ""}${item.questionNumber}`,
      );
    }
    return Object.entries(grouped).map(([subTest, labels]) => ({
      subTest,
      labels,
    }));
  }, [isNationalSubject, nationalQuizResults, subjectTestStatistics]);

  const numericUserId = Number(userId);

  const queryState = isNationalSubject
    ? {
        isEnabled: Boolean(numericUserId && Number(themeId)),
        isPending: nationalResultsPending,
        isFetching: nationalResultsFetching,
        hasError: Boolean(nationalResultsError),
        hasData: Boolean(nationalQuizResults?.[0]),
      }
    : isMockSubject
      ? {
          isEnabled: Boolean(numericUserId && Number(testId)),
          isPending: mockResultsPending,
          isFetching: mockResultsFetching,
          hasError: Boolean(mockResultsError),
          hasData: Boolean(mockQuizResults?.[0]),
        }
      : {
          isEnabled: Boolean(
            numericUserId && Number(subjectId) && Number(testId),
          ),
          isPending: themeTestPending,
          isFetching: themeTestFetching,
          hasError: Boolean(themeTestError),
          hasData: Boolean(subjectTestStatistics),
        };

  const viewState = resolveStatisticsViewState(queryState);
  const isLoading = viewState === "loading";
  const hasError = viewState === "error" || viewState === "empty";

  const handleOpenHistory = useCallback(() => {
    if (resultActions.history === "MockQuizResultsHistory") {
      navigation.navigate(resultActions.history, {
        userId,
        mockTestId: testId,
      });
      return;
    }

    navigation.navigate(resultActions.history, {
      userId,
      themeId,
    });
  }, [navigation, resultActions.history, testId, themeId, userId]);

  const handleGoBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const hasSolutionAccess = Boolean(
    plan?.plan.subscriptionFeatures.find((item) => item.code === "SOLUTION"),
  );

  const handleOpenSolution = useCallback(() => {
    if (!hasSolutionAccess) {
      modalService.open();
      return;
    }
    if (resultActions.solution === "QuizSolutionSertificate") {
      navigation.navigate("QuizSolutionSertificate", {
        userId,
        testId,
        themeId,
        mavzu,
        percent: nationalQuizResults?.[0]?.percent ?? 0,
      });
      return;
    }
    if (resultActions.solution === "MockQuizSolution") {
      navigation.navigate("MockQuizSolution", {
        userId,
        mockTestId: testId,
        mockTestName: themeName,
      });
      return;
    }
    navigation.navigate("QuizSolution", {
      userId,
      testId,
      themeId,
      mavzu,
      percent: subjectTestStatistics?.percent ?? 0,
    });
  }, [
    hasSolutionAccess,
    mavzu,
    nationalQuizResults,
    navigation,
    resultActions.solution,
    subjectTestStatistics?.percent,
    testId,
    themeId,
    themeName,
    userId,
  ]);

  useEffect(() => {
    navigation.setOptions({ freezeOnBlur: true });
  }, [navigation]);

  const national = nationalQuizResults?.[0];
  const percent = isNationalSubject
    ? (national?.percent ?? 0)
    : (subjectTestStatistics?.percent ?? 0);

  return (
    <ResultsLayout
      title={String(themeName)}
      state={isLoading ? "loading" : hasError ? "missing" : "ready"}
      art="chart"
      percent={percent}
      ringValue={isNationalSubject ? national?.degree : `${percent}%`}
      message={
        isNationalSubject ? national?.resultMessage : "So‘nggi urinish natijasi"
      }
      rows={
        isNationalSubject
          ? [
              { label: "To‘plangan ball", value: String(national?.score ?? 0) },
              {
                label: "Foiz ko‘rsatkichi",
                value: `${national?.percent ?? 0}%`,
              },
              { label: "Sertifikat darajasi", value: national?.degree ?? "" },
            ]
          : [
              {
                label: "To‘g‘ri",
                value: `${subjectTestStatistics?.correct ?? 0} ta`,
                color: palette.success,
              },
              {
                label: "Noto‘g‘ri",
                value: `${subjectTestStatistics?.wrong ?? 0} ta`,
                color: palette.danger,
              },
            ]
      }
      wrongGroups={wrongGroups}
      hasSolutionAccess={hasSolutionAccess}
      onOpenHistory={handleOpenHistory}
      onOpenSolution={handleOpenSolution}
      onFinish={handleGoBack}
      finishTitle="Qaytish"
    />
  );
}

export default memo(StatistikaTestScreen);
