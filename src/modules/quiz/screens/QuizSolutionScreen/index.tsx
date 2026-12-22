import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React from "react";
import { useQuizResults, useThemeTest } from "@/src/hooks/useQuiz";
import type { RootStackParamList } from "@/src/navigation/rootTypes";
import SolutionView from "../../components/solution/SolutionView";

type Props = NativeStackScreenProps<RootStackParamList, "QuizSolution">;

export default function QuizSolutionScreen({ navigation, route }: Props) {
  const { themeId, userId, testId, percent, resultId } = route.params;
  const resultsQuery = useQuizResults(
    Number(userId),
    Number(themeId),
    resultId,
  );
  const testQuery = useThemeTest(Number(testId));

  return (
    <SolutionView
      navigation={navigation}
      resultsQuery={resultsQuery}
      testQuery={testQuery}
      title="Mashqlar"
      percent={percent}
      pdfPath={`theme-test/${Number(testId)}/pdf`}
    />
  );
}
