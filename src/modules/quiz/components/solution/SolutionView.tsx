import type { NavigationProp } from "@react-navigation/native";
import type { UseQueryResult } from "@tanstack/react-query";
import Constants from "expo-constants";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import Toast from "react-native-toast-message";
import { Screen } from "@/src/components/layout";
import Button from "@/src/components/ui/Button";
import type { RootStackParamList } from "@/src/navigation/rootTypes";
import type {
  QuizAttemptQuestion,
  SafeMockTest,
  SafeThemeTest,
} from "@/src/services/quiz/quizAttemptUtils";
import { GUTTER, s } from "@/src/theme";
import type { QuizResultsResponse } from "@/src/types";
import HeaderPill from "../HeaderPill";
import type { CellTone, GridCell } from "@/src/components/results";
import { QuizErrorState } from "../QuizErrorState";
import { QuizLoadingState } from "../QuizLoadingState";
import QuizPdf from "../QuizPdf";
import AnswerCards from "./AnswerCards";
import { ImageViewer } from "./ImageViewer";
import QuestionGridCard from "./QuestionGridCard";
import SolutionActions from "./SolutionActions";
import SolutionWork from "./SolutionWork";
import { questionPlace, questionTitle } from "./tutor/questionPlace";
import { LocalQuizAnswer } from "./types";

interface SolutionViewProps {
  navigation: NavigationProp<RootStackParamList>;
  resultsQuery: Pick<
    UseQueryResult<QuizResultsResponse>,
    "data" | "isLoading" | "isSuccess" | "error"
  >;
  testQuery: Pick<
    UseQueryResult<SafeThemeTest | SafeMockTest>,
    "data" | "isPending" | "error"
  >;
  title: string;
  percent: number | string;
  pdfPath: string;
}

const API_URL = Constants.expoConfig?.extra?.API_URL;

/** Correct answers, solution photos and videos for a finished test. */
export default function SolutionView({
  navigation,
  resultsQuery,
  testQuery,
  title,
  percent,
  pdfPath,
}: SolutionViewProps) {
  const {
    data: quizResults,
    isLoading: resultsLoading,
    isSuccess: resultsSuccess,
    error: resultsError,
  } = resultsQuery;
  const {
    data: testData,
    isPending: testPending,
    error: testError,
  } = testQuery;
  const [showTestIndex, setShowTestIndex] = useState(1);
  const [showSolution, setShowSolution] = useState(true);
  const [currentQuestion, setCurrentQuestion] = useState<number>(1);
  const [answers, setAnswers] = useState<LocalQuizAnswer[]>([]);

  const currentAnswerKey = testData?.answerKeys?.find(
    (ak) => ak.dbQuestionNumber === currentQuestion,
  );

  useEffect(() => {
    if (resultsSuccess && quizResults?.[0]) {
      setAnswers(
        quizResults[0].answers.map((item) => ({
          correctAnswer: item.correctAnswer,
          isConfirmed: !!item.answer,
          videoFileId: item.answerFileId,
          photos: item.photos,
          isCorrect: item.isCorrect,
          questionId: item.dbQuestionNumber,
          orderNumber: item.questionNumber,
          selectedOption: item.answer,
        })),
      );
    }
    // Filled once, when the results arrive.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resultsSuccess]);

  const answersByQuestion = useMemo(
    () =>
      answers.reduce<Record<number, LocalQuizAnswer>>((acc, item) => {
        acc[item.questionId] = item;
        return acc;
      }, {}),
    [answers],
  );

  const currentAnswer = answersByQuestion[currentQuestion];

  const handlePressSolutionVideo = useCallback(() => {
    if (currentAnswer?.videoFileId) {
      navigation.navigate("VideoPlayer", {
        lessonTitle: `${currentAnswer?.questionId}-test yechimi`,
        videoFileId: currentAnswer.videoFileId,
        mavzu: `${currentAnswer?.questionId}-test yechimi`,
      });
    } else {
      Toast.show({
        type: "error",
        text1: "Yechim videosi yuklanmagan!",
        visibilityTime: 1500,
      });
    }
  }, [currentAnswer, navigation]);

  // Questions of the sub-test on screen.
  const subTestItems = useMemo<QuizAttemptQuestion[]>(
    () =>
      testData?.answerKeys?.filter(
        (item) => item.subTestNo === showTestIndex,
      ) ?? [],
    [testData, showTestIndex],
  );

  const subTestCount = useMemo(
    () => new Set(testData?.answerKeys?.map((item) => item.subTestNo)).size,
    [testData],
  );

  const cells = useMemo<GridCell[]>(
    () =>
      subTestItems.map((item) => {
        const answer = answersByQuestion[item.dbQuestionNumber];
        let tone: CellTone = "skipped";
        if (item.dbQuestionNumber === currentQuestion) tone = "current";
        else if (answer?.isConfirmed) {
          tone = answer.isCorrect ? "correct" : "incorrect";
        }
        return {
          key: item.dbQuestionNumber,
          label: String(item.questionNumber),
          tone,
        };
      }),
    [answersByQuestion, currentQuestion, subTestItems],
  );

  const position =
    subTestItems.findIndex(
      (item) => item.dbQuestionNumber === currentQuestion,
    ) + 1;

  const handleSelect = useCallback((key: GridCell["key"]) => {
    setCurrentQuestion(Number(key));
  }, []);

  const photos = useMemo(
    () =>
      currentAnswer?.photos.map((item) => ({
        fileId: item.fileId,
        relativePath: `${API_URL}${item.relativePath}`,
      })) ?? [],
    [currentAnswer],
  );

  const tutorQuestion = useMemo(
    () =>
      currentAnswerKey && currentAnswer
        ? {
            title: questionTitle(currentAnswerKey),
            place: questionPlace(currentAnswerKey, subTestCount),
            correctAnswer: currentAnswer.correctAnswer,
            mine: currentAnswer.selectedOption,
            isCorrect: Boolean(currentAnswer.isCorrect),
          }
        : null,
    [currentAnswer, currentAnswerKey, subTestCount],
  );

  // Both the results and the test itself are required here. Gating only on
  // the results query showed the error state while the test request was
  // still in flight, which is exactly what happens when the statistics
  // screen has already warmed the results cache.
  if (resultsLoading || testPending) {
    return <QuizLoadingState title={title} />;
  }

  if (resultsError || testError || !testData) {
    return <QuizErrorState title={title} onRetry={navigation.goBack} />;
  }

  const selected = currentAnswer?.selectedOption;
  const scoreLabel =
    typeof percent === "number" || /^\d+(\.\d+)?$/.test(String(percent))
      ? `${Math.round(Number(percent))}%`
      : String(percent);

  return (
    <Screen
      title={title}
      subtitle={`${currentAnswerKey?.questionNumber ?? currentQuestion}-savol yechimi`}
      right={
        <HeaderPill
          label={scoreLabel}
          accessibilityLabel={`Natija ${scoreLabel}`}
        />
      }
      footer={
        <Button
          title={showSolution ? "Pdf kitobini ko‘rish" : "Yechimlarni ko‘rish"}
          variant={showSolution ? "secondary" : "primary"}
          icon={showSolution ? undefined : "bulb"}
          onPress={() => setShowSolution((value) => !value)}
        />
      }
    >
      {showSolution ? (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <SolutionWork height={s(300)}>
            {photos.length > 0 ? (
              <ImageViewer
                key={`solution-${currentQuestion}`}
                viewerKey={`q-${currentQuestion}`}
                images={photos}
              />
            ) : undefined}
          </SolutionWork>
          <AnswerCards
            correct={currentAnswer?.correctAnswer || "—"}
            mine={selected ? selected : "Bo‘sh"}
            isCorrect={Boolean(currentAnswer?.isCorrect)}
          />
          <SolutionActions
            onPressVideo={handlePressSolutionVideo}
            question={tutorQuestion}
            pdfPath={pdfPath}
          />
          <QuestionGridCard
            title={`${showTestIndex}-test`}
            count={`${Math.max(position, 1)} / ${subTestItems.length}`}
            cells={cells}
            onSelect={handleSelect}
            onPrev={
              showTestIndex > 1
                ? () => setShowTestIndex((prev) => prev - 1)
                : undefined
            }
            onNext={
              showTestIndex < subTestCount
                ? () => setShowTestIndex((prev) => prev + 1)
                : undefined
            }
          />
        </ScrollView>
      ) : (
        <View style={styles.pdf}>
          <QuizPdf path={pdfPath} />
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: s(13),
    paddingTop: s(18),
    paddingBottom: s(20),
    paddingHorizontal: GUTTER,
  },
  pdf: { flex: 1 },
});
