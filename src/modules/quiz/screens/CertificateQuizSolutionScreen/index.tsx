import Constants from "expo-constants";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ScrollView, StyleSheet } from "react-native";
import Toast from "react-native-toast-message";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Screen } from "@/src/components/layout";
import { useQuizResults, useThemeTest } from "@/src/hooks/useQuiz";
import { RootStackParamList } from "@/src/navigation/rootTypes";
import { getThemeTestPdfPath } from "@/src/services/quiz/quizService";
import { GUTTER, s } from "@/src/theme";
import HeaderPill from "../../components/HeaderPill";
import type { CellTone, GridCell } from "@/src/components/results";
import { QuizErrorState } from "../../components/QuizErrorState";
import { QuizLoadingState } from "../../components/QuizLoadingState";
import MathAnswer from "@/src/components/ui/MathAnswer";
import AnswerCards from "../../components/solution/AnswerCards";
import { ImageViewer } from "../../components/solution/ImageViewer";
import QuestionGridCard from "../../components/solution/QuestionGridCard";
import SolutionActions from "../../components/solution/SolutionActions";
import SolutionWork from "../../components/solution/SolutionWork";
import {
  questionPlace,
  questionTitle,
} from "../../components/solution/tutor/questionPlace";
import { LocalQuizAnswer } from "./types";

type Props = NativeStackScreenProps<
  RootStackParamList,
  "QuizSolutionSertificate"
>;

const API_URL = Constants.expoConfig?.extra?.API_URL;
const DEFAULT_TITLE = "IDS mavzulashtirilgan testlar to'plami";
/** Only the first sub-test has solutions to show. */
const SUB_TEST = 1;

export default function SolutionScreenSertificate({
  navigation,
  route,
}: Props) {
  const { themeId, userId, testId, mavzu, resultId } = route.params;
  const title = mavzu ?? DEFAULT_TITLE;
  const {
    data: quizResults,
    isLoading: resultsLoading,
    isSuccess: resultsSuccess,
    error: resultsError,
  } = useQuizResults(Number(userId), Number(themeId), resultId);
  const {
    data: testData,
    isPending: testPending,
    error: testError,
  } = useThemeTest(Number(testId));
  const [currentQuestion, setCurrentQuestion] =
    useState<LocalQuizAnswer | null>(null);
  const [answers, setAnswers] = useState<LocalQuizAnswer[]>([]);

  const currentAnswerKey = testData?.answerKeys?.find(
    (ak) => ak.dbQuestionNumber === currentQuestion?.questionId,
  );

  useEffect(() => {
    if (resultsSuccess && quizResults?.[0]) {
      const toLocal = (
        item: (typeof quizResults)[0]["answers"][number],
      ): LocalQuizAnswer => ({
        correctAnswer: item.correctAnswer,
        isConfirmed: !!item.answer,
        videoFileId: item.answerFileId,
        id: item.answerKeyId,
        partLabel: item.partLabel,
        photos: item.photos,
        isCorrect: item.isCorrect,
        questionId: item.dbQuestionNumber,
        orderNumber: item.questionNumber,
        selectedOption: item.answer,
      });
      const first = quizResults[0].answers[0];
      if (first) setCurrentQuestion(toLocal(first));
      setAnswers(quizResults[0].answers.map(toLocal));
    }
    // Filled once, when the results arrive.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resultsSuccess]);

  const answersById = useMemo(
    () =>
      answers.reduce<Record<number, LocalQuizAnswer>>((acc, item) => {
        acc[item.id] = item;
        return acc;
      }, {}),
    [answers],
  );

  const currentAnswer = currentQuestion?.id
    ? answersById[currentQuestion.id]
    : undefined;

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

  const subTestItems = useMemo(
    () =>
      testData?.answerKeys?.filter((item) => item.subTestNo === SUB_TEST) ?? [],
    [testData],
  );

  const cells = useMemo<GridCell[]>(
    () =>
      subTestItems.map((item) => {
        const answer = answersById[item.id];
        let tone: CellTone = "skipped";
        if (item.id === currentQuestion?.id) tone = "current";
        else if (answer?.isConfirmed) {
          tone = answer.isCorrect ? "correct" : "incorrect";
        }
        return {
          key: item.id,
          label: `${answer?.partLabel ?? ""}${item.questionNumber}`,
          tone,
        };
      }),
    [answersById, currentQuestion, subTestItems],
  );

  const position =
    subTestItems.findIndex((item) => item.id === currentQuestion?.id) + 1;

  const handleSelect = useCallback(
    (key: GridCell["key"]) => {
      const answer = answersById[Number(key)];
      if (answer) setCurrentQuestion(answer);
    },
    [answersById],
  );

  const photos = useMemo(
    () =>
      currentAnswer?.photos.map((item) => ({
        fileId: item.fileId,
        relativePath: `${API_URL}${item.relativePath}`,
      })) ?? [],
    [currentAnswer],
  );

  const tutorQuestion = useMemo(() => {
    const item = subTestItems.find(({ id }) => id === currentAnswer?.id);
    if (!item || !currentAnswer) return null;
    const question = { ...item, partLabel: currentAnswer.partLabel };
    return {
      title: questionTitle(question),
      place: questionPlace(question, SUB_TEST),
      correctAnswer: currentAnswer.correctAnswer,
      mine: currentAnswer.selectedOption,
      isCorrect: Boolean(currentAnswer.isCorrect),
    };
  }, [currentAnswer, subTestItems]);

  if (resultsLoading || testPending) {
    return <QuizLoadingState title={title} />;
  }

  if (resultsError || testError || !testData) {
    return <QuizErrorState title={title} onRetry={navigation.goBack} />;
  }

  const degree = quizResults?.[0]?.degree ?? "";
  const selected = currentAnswer?.selectedOption;

  return (
    <Screen
      title={title}
      subtitle={`${currentAnswerKey?.partLabel ?? ""}${currentAnswerKey?.questionNumber ?? 1}-savol yechimi`}
      right={
        degree ? (
          <HeaderPill label={degree} accessibilityLabel={`Daraja ${degree}`} />
        ) : undefined
      }
    >
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <SolutionWork height={s(300)}>
          {photos.length > 0 ? (
            <ImageViewer
              key={`solution-cert-${currentAnswer?.id}`}
              viewerKey={`cert-q-${currentAnswer?.id}`}
              images={photos}
            />
          ) : undefined}
        </SolutionWork>
        <AnswerCards
          correct={
            <MathAnswer
              math={currentAnswer?.correctAnswer ?? ""}
              maxHeight={s(40)}
            />
          }
          mine={
            selected ? (
              <MathAnswer math={selected} maxHeight={s(40)} />
            ) : (
              "Bo‘sh"
            )
          }
          isCorrect={Boolean(currentAnswer?.isCorrect)}
        />
        <SolutionActions
          onPressVideo={handlePressSolutionVideo}
          question={tutorQuestion}
          pdfPath={getThemeTestPdfPath(Number(testId))}
        />
        <QuestionGridCard
          title={`${SUB_TEST}-test`}
          count={`${Math.max(position, 1)} / ${subTestItems.length}`}
          cells={cells}
          onSelect={handleSelect}
        />
      </ScrollView>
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
});
