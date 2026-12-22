import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useCallback } from "react";
import { useQuizResultsHistory } from "@/src/hooks/useQuiz";
import type { RootStackParamList } from "@/src/navigation/rootTypes";
import type { QuizResultHistoryItem } from "@/src/types";
import HistoryView from "../../components/history/HistoryView";

type Props = NativeStackScreenProps<
  RootStackParamList,
  "QuizResultsHistorySertificate"
>;

export default function QuizHistoryScreen({ navigation, route }: Props) {
  const { userId, themeId, themeName } = route.params;
  const query = useQuizResultsHistory(userId, themeId);

  // Certificate attempts have a level and written answers of their own.
  const openAttempt = useCallback(
    (item: QuizResultHistoryItem) =>
      navigation.push(
        item.isNationalSubject ? "QuizResultsSertificate" : "QuizResults",
        {
          resultId: item.id,
          testId: item.testId,
          userId,
          themeId,
          mavzu: themeName ?? item.testName,
        },
      ),
    [navigation, themeId, themeName, userId],
  );

  return (
    <HistoryView
      query={query}
      title={themeName}
      fallbackTitle="Test natijalari"
      onOpenAttempt={openAttempt}
    />
  );
}
