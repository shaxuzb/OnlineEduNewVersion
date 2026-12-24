import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import Button from "@/src/components/ui/Button";
import type { RootStackParamList } from "@/src/navigation/rootTypes";
import { s } from "@/src/theme";
import { QuizErrorState } from "../../components/QuizErrorState";
import TestStage from "../../components/sheet/TestStage";
import SubTestSwitcher from "../../components/SubTestSwitcher";
import { useMockTestAttempt } from "../../hooks/useMockTestAttempt";
import { useTestSession } from "../../hooks/useTestSession";
import { getSubTestNumbers } from "../../utils/answerKeys";
import MockAnswerSheet from "./components/MockAnswerSheet";

type Props = NativeStackScreenProps<RootStackParamList, "MockQuizScreen">;

export default function MockQuizScreen({ navigation, route }: Props) {
  const { mockTestName } = route.params;
  const mockTestId = Number(route.params.mockTestId);

  const {
    testData,
    isLoading,
    error,
    answersByQuestion,
    selectAnswer,
    finish,
    isSubmitting,
  } = useMockTestAttempt(navigation, mockTestId, mockTestName);
  const confirmLeave = useTestSession(navigation, { afterInteractions: true });

  const [isAnswerSheetOpen, setIsAnswerSheetOpen] = useState(false);
  const [showTestIndex, setShowTestIndex] = useState(1);
  const subTestCount = useMemo(
    () => getSubTestNumbers(testData?.answerKeys ?? []).length,
    [testData],
  );
  const questions = useMemo(
    () =>
      testData?.answerKeys?.filter((key) => key.subTestNo === showTestIndex) ??
      [],
    [testData, showTestIndex],
  );

  const isReady = Boolean(testData);
  // The book does not wait for the questions: both load at the same time.
  if (!isReady && (error || !isLoading)) {
    return <QuizErrorState title={mockTestName} onRetry={confirmLeave} />;
  }

  return (
    <TestStage
      title={mockTestName}
      pdfPath={`mock-tests/${mockTestId}/pdf`}
      subtitle={
        isReady
          ? `${showTestIndex}-test, jami ${subTestCount} ta`
          : `${showTestIndex}-test`
      }
      footer={
        <>
          {subTestCount > 1 ? (
            <SubTestSwitcher
              current={showTestIndex}
              total={subTestCount}
              onChange={setShowTestIndex}
            />
          ) : null}
          <View style={styles.row}>
            <Button
              title="Belgilash"
              variant="secondary"
              disabled={!isReady}
              onPress={() => setIsAnswerSheetOpen(true)}
              style={styles.mark}
            />
            <Button
              title="Testni yakunlash"
              trailingIcon="check"
              loading={isSubmitting}
              disabled={!isReady || isSubmitting}
              onPress={finish}
              style={styles.finish}
            />
          </View>
        </>
      }
    >
      {isAnswerSheetOpen && questions.length > 0 ? (
        <MockAnswerSheet
          subTestNo={showTestIndex}
          questions={questions}
          answersByQuestion={answersByQuestion}
          onSelect={selectAnswer}
          onClose={() => setIsAnswerSheetOpen(false)}
        />
      ) : null}
    </TestStage>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: s(12) },
  mark: { flex: 1 },
  finish: { flex: 1.5 },
});
