import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { StyleSheet, View } from "react-native";
import Button from "@/src/components/ui/Button";
import type { RootStackParamList } from "@/src/navigation/rootTypes";
import { s } from "@/src/theme";
import CountdownPill from "../../components/CountdownPill";
import MathKeyboard from "../../components/MathKeyboard";
import { QuizErrorState } from "../../components/QuizErrorState";
import { QuizLoadingState } from "../../components/QuizLoadingState";
import TestStage from "../../components/sheet/TestStage";
import { useCertificateAttempt } from "../../hooks/useCertificateAttempt";
import { useMathAnswerInput } from "../../hooks/useMathAnswerInput";
import { useTestSession } from "../../hooks/useTestSession";
import { groupBySubTest } from "../../utils/answerKeys";
import { CertificateAnswerSheet } from "./components/CertificateAnswerSheet";

type Props = NativeStackScreenProps<
  RootStackParamList,
  "QuizScreenSertificate"
>;

const TIMED_TEST_DURATION_SECONDS = 2.5 * 60 * 60;

export default function CertificateQuizScreen({ navigation, route }: Props) {
  const { mavzu, testMode } = route.params;
  const testId = Number(route.params.testId);
  const isTimedMode = testMode !== "untimed";

  const {
    testData,
    isLoading,
    error,
    answersByKey,
    selectOption,
    finish,
    isSubmitting,
  } = useCertificateAttempt(navigation, testId, mavzu);
  const confirmLeave = useTestSession(navigation);
  const mathInput = useMathAnswerInput(selectOption);

  const [isAnswerSheetOpen, setIsAnswerSheetOpen] = useState(false);
  // The formula keyboard loads with the first opening and stays ready.
  const [isKeyboardMounted, setIsKeyboardMounted] = useState(false);
  const answerSheetScrollRef = useRef(0);
  const rememberScroll = useCallback((value: number) => {
    answerSheetScrollRef.current = value;
  }, []);

  const openAnswerSheet = useCallback(() => {
    setIsAnswerSheetOpen(true);
    setIsKeyboardMounted(true);
  }, []);
  const closeAnswerSheet = useCallback(() => setIsAnswerSheetOpen(false), []);

  const groupedTestData = useMemo(
    () => groupBySubTest(testData?.answerKeys ?? []),
    [testData],
  );

  useEffect(() => {
    navigation.setOptions({ freezeOnBlur: true });
  }, [navigation]);

  if (isLoading) return <QuizLoadingState title={mavzu} />;
  if (error || !testData) {
    return <QuizErrorState title={mavzu} onRetry={confirmLeave} />;
  }

  return (
    <TestStage
      title={mavzu}
      subtitle={isTimedMode ? undefined : "Vaqtga qo‘ymasdan"}
      pdfPath={`theme-test/${testId}/pdf`}
      right={
        isTimedMode ? (
          <CountdownPill
            durationSeconds={TIMED_TEST_DURATION_SECONDS}
            isRunning={!isSubmitting}
            onTimeout={() => finish({ autoSubmit: true })}
          />
        ) : undefined
      }
      footer={
        <View style={styles.row}>
          <Button
            title="Belgilash"
            variant="secondary"
            disabled={isSubmitting}
            onPress={openAnswerSheet}
            style={styles.mark}
          />
          <Button
            title="Testni yakunlash"
            trailingIcon="check"
            loading={isSubmitting}
            disabled={isSubmitting}
            onPress={() => finish()}
            style={styles.finish}
          />
        </View>
      }
    >
      {isAnswerSheetOpen ? (
        <CertificateAnswerSheet
          groupedTestData={groupedTestData}
          answersByKey={answersByKey}
          onSelectOption={selectOption}
          onOpenMathInput={mathInput.open}
          initialScrollY={answerSheetScrollRef.current}
          onScrollYChange={rememberScroll}
          onClose={closeAnswerSheet}
        />
      ) : null}
      {isKeyboardMounted ? (
        <MathKeyboard
          ref={mathInput.keyboardRef}
          onChange={mathInput.change}
          onClose={mathInput.close}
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
