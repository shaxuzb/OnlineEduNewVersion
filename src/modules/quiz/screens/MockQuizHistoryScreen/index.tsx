import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useCallback } from "react";
import { useMockQuizResultsHistory } from "@/src/hooks/useQuiz";
import type { RootStackParamList } from "@/src/navigation/rootTypes";
import type { QuizResultHistoryItem } from "@/src/types";
import HistoryView from "../../components/history/HistoryView";

type Props = NativeStackScreenProps<
  RootStackParamList,
  "MockQuizResultsHistory"
>;

export default function MockQuizHistoryScreen({ navigation, route }: Props) {
  const { userId, mockTestId, mockTestName } = route.params;
  const query = useMockQuizResultsHistory(userId, mockTestId);

  const openAttempt = useCallback(
    (item: QuizResultHistoryItem) =>
      navigation.push("MockQuizResults", {
        resultId: item.id,
        mockTestId,
        userId,
        mockTestName: mockTestName ?? item.testName,
      }),
    [mockTestId, mockTestName, navigation, userId],
  );

  return (
    <HistoryView
      query={query}
      fallbackTitle="Mock test natijalari"
      onOpenAttempt={openAttempt}
    />
  );
}
