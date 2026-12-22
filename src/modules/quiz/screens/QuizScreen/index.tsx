import { useFocusEffect } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import { Screen } from "@/src/components/layout";
import { modalService } from "@/src/components/modals/modalService";
import Button from "@/src/components/ui/Button";
import { useAuth } from "@/src/context/AuthContext";
import { useThemeTest } from "@/src/hooks/useQuiz";
import { useScreenProtection } from "@/src/hooks/useScreenProtection";
import { RootStackParamList } from "@/src/navigation/rootTypes";
import { PremiumCrown } from "@/src/components/results";
import { QuizErrorState } from "../../components/QuizErrorState";
import { QuizLoadingState } from "../../components/QuizLoadingState";
import QuizPdf from "../../components/QuizPdf";
import {
  getQuizPdfPath,
  getQuizPdfToggleLabel,
  QuizPdfMode,
} from "../../utils/quizPdfModeUtils";

type Props = NativeStackScreenProps<RootStackParamList, "QuizScreen">;

const TITLE = "Mashqlar";

export default function QuizScreen({ navigation, route }: Props) {
  const { plan } = useAuth();
  const { testId, mavzu } = route.params;
  const numericTestId = Number(testId);
  const { data: testData, isLoading, error } = useThemeTest(numericTestId);
  const [pdfMode, setPdfMode] = useState<QuizPdfMode>("questions");

  const hasSolutionAccess = Boolean(
    plan?.plan.subscriptionFeatures.some((item) => item.code === "SOLUTION"),
  );
  const pdfPath = useMemo(
    () => getQuizPdfPath(numericTestId, pdfMode),
    [numericTestId, pdfMode],
  );

  const handleGoBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handlePdfToggle = useCallback(() => {
    if (pdfMode === "answers") {
      setPdfMode("questions");
      return;
    }

    if (!hasSolutionAccess) {
      modalService.open();
      return;
    }

    setPdfMode("answers");
  }, [hasSolutionAccess, pdfMode]);

  const setScreenProtectionEnabled = useScreenProtection({
    afterInteractions: true,
  });

  useEffect(() => {
    navigation.setOptions({ freezeOnBlur: true });
  }, [navigation]);

  useFocusEffect(
    useCallback(() => {
      setScreenProtectionEnabled(true);
      return () => setScreenProtectionEnabled(false);
    }, [setScreenProtectionEnabled]),
  );

  if (isLoading) return <QuizLoadingState title={TITLE} />;
  if (error || !testData) {
    return <QuizErrorState title={TITLE} onRetry={handleGoBack} />;
  }

  const isQuestions = pdfMode === "questions";

  return (
    <Screen
      title={TITLE}
      subtitle={mavzu || "Mashqlar (IDS kitobidan)"}
      footer={
        <View>
          <Button
            title={getQuizPdfToggleLabel(pdfMode)}
            variant={isQuestions ? "primary" : "secondary"}
            icon={isQuestions ? "bulb" : undefined}
            onPress={handlePdfToggle}
          />
          {isQuestions && !hasSolutionAccess ? <PremiumCrown /> : null}
        </View>
      }
    >
      <View style={styles.body}>
        <QuizPdf path={pdfPath} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1 },
});
