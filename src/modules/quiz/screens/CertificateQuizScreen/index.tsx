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
import { getThemeTestPdfPath } from "@/src/services/quiz/quizService";
import { s } from "@/src/theme";
import CountdownPill from "../../components/CountdownPill";
import { warmUpFormulas } from "@/src/components/ui/MathAnswer";
import MathKeyboard from "../../components/MathKeyboard";
import { QuizErrorState } from "../../components/QuizErrorState";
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
/** Late enough to leave the opening of the screen and its book alone. */
const KEYBOARD_PRELOAD_MS = 1500;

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
  const confirmLeave = useTestSession(navigation, { afterInteractions: true });
  const mathInput = useMathAnswerInput(selectOption);

  const [isAnswerSheetOpen, setIsAnswerSheetOpen] = useState(false);
  // The formula keyboard loads in the background and stays ready.
  const [isKeyboardMounted, setIsKeyboardMounted] = useState(false);
  const answerSheetScrollRef = useRef(0);
  const rememberScroll = useCallback((value: number) => {
    answerSheetScrollRef.current = value;
  }, []);

  const isReady = Boolean(testData);
  const hasWrittenAnswers = Boolean(
    testData?.answerKeys.some((key) => key.answerType !== 1),
  );
  useEffect(() => {
    if (!hasWrittenAnswers) return;
    const timer = setTimeout(() => {
      setIsKeyboardMounted(true);
      warmUpFormulas();
    }, KEYBOARD_PRELOAD_MS);
    return () => clearTimeout(timer);
  }, [hasWrittenAnswers]);

  const openAnswerSheet = useCallback(() => {
    setIsAnswerSheetOpen(true);
    setIsKeyboardMounted(true);
  }, []);
  const closeAnswerSheet = useCallback(() => setIsAnswerSheetOpen(false), []);

  const groupedTestData = useMemo(
    () => groupBySubTest(testData?.answerKeys ?? []),
    [testData],
  );

  // The book does not wait for the questions: both load at the same time.
  if (!isReady && (error || !isLoading)) {
    return <QuizErrorState title={mavzu} onRetry={confirmLeave} />;
  }

  return (
    <TestStage
      title={mavzu}
      subtitle={isTimedMode ? undefined : "Vaqtga qo‘ymasdan"}
      pdfPath={getThemeTestPdfPath(testId)}
      right={
        isTimedMode ? (
          <CountdownPill
            durationSeconds={TIMED_TEST_DURATION_SECONDS}
            isRunning={isReady && !isSubmitting}
            onTimeout={() => finish({ autoSubmit: true })}
          />
        ) : undefined
      }
      footer={
        <View style={styles.row}>
          <Button
            title="Belgilash"
            variant="secondary"
            disabled={!isReady || isSubmitting}
            onPress={openAnswerSheet}
            style={styles.mark}
          />
          <Button
            title="Testni yakunlash"
            trailingIcon="check"
            loading={isSubmitting}
            disabled={!isReady || isSubmitting}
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
        <MathKeyboard ref={mathInput.keyboardRef} onChange={mathInput.change} />
      ) : null}
    </TestStage>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: s(12) },
  mark: { flex: 1 },
  finish: { flex: 1.5 },
});
