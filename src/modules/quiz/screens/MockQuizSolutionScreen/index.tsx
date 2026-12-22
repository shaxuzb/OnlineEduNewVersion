import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React from "react";
import { useMockQuizResults, useMockTest } from "@/src/hooks/useQuiz";
import type { RootStackParamList } from "@/src/navigation/rootTypes";
import SolutionView from "../../components/solution/SolutionView";

type Props = NativeStackScreenProps<RootStackParamList, "MockQuizSolution">;

export default function MockQuizSolutionScreen({ navigation, route }: Props) {
  const { mockTestId, userId, mockTestName, resultId } = route.params;
  const resultsQuery = useMockQuizResults(
    Number(userId),
    Number(mockTestId),
    resultId,
  );
  const testQuery = useMockTest(Number(mockTestId));

  return (
    <SolutionView
      navigation={navigation}
      resultsQuery={resultsQuery}
      testQuery={testQuery}
      title={mockTestName}
      percent={resultsQuery.data?.[0]?.percent ?? 0}
      pdfPath={`mock-tests/${Number(mockTestId)}/pdf`}
    />
  );
}
