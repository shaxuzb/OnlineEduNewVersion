import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React from "react";
import { useMockQuizResults } from "@/src/hooks/useQuiz";
import type { RootStackParamList } from "@/src/navigation/rootTypes";
import ResultsView from "../../components/results/ResultsView";
import { useResultsLoading } from "../../hooks/useResultsLoading";

type Props = NativeStackScreenProps<RootStackParamList, "MockQuizResults">;

export default function MockQuizResultsScreen({ navigation, route }: Props) {
  const { mockTestId, userId, mockTestName, resultId } = route.params;
  const query = useMockQuizResults(userId, mockTestId, resultId);
  const isLoading = useResultsLoading(
    query,
    Boolean(resultId || (userId && mockTestId)),
  );

  return (
    <ResultsView
      navigation={navigation}
      title={mockTestName}
      quizResults={query.data}
      isLoading={isLoading}
      isFromHistory={resultId !== undefined}
      onOpenHistory={() =>
        navigation.navigate("MockQuizResultsHistory", {
          userId,
          mockTestId,
          mockTestName,
        })
      }
      onOpenSolution={() =>
        navigation.navigate("MockQuizSolution", {
          userId,
          mockTestId,
          mockTestName,
          resultId,
        })
      }
    />
  );
}
