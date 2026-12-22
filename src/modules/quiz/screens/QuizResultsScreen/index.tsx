import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React from "react";
import { useQuizResults } from "@/src/hooks/useQuiz";
import type { RootStackParamList } from "@/src/navigation/rootTypes";
import ResultsView from "../../components/results/ResultsView";
import { useResultsLoading } from "../../hooks/useResultsLoading";

type Props = NativeStackScreenProps<RootStackParamList, "QuizResults">;

export default function QuizResultsScreen({ navigation, route }: Props) {
  const { testId, userId, themeId, mavzu, resultId } = route.params;
  const query = useQuizResults(userId, themeId, resultId);
  const isLoading = useResultsLoading(
    query,
    Boolean(resultId || (userId && themeId)),
  );

  return (
    <ResultsView
      navigation={navigation}
      title="Mashqlar"
      quizResults={query.data}
      isLoading={isLoading}
      isFromHistory={resultId !== undefined}
      onOpenHistory={() =>
        navigation.navigate("QuizResultsHistorySertificate", {
          userId,
          themeId,
        })
      }
      onOpenSolution={(result) =>
        navigation.navigate("QuizSolution", {
          userId,
          testId,
          themeId,
          mavzu: mavzu ?? "Mashqlar",
          percent: result.percent,
          resultId,
        })
      }
    />
  );
}
