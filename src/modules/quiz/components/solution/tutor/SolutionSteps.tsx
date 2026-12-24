import React, { memo, useCallback, useRef, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import AppText from "@/src/components/ui/AppText";
import Button from "@/src/components/ui/Button";
import Icon from "@/src/components/ui/Icon";
import MathAnswer from "@/src/components/ui/MathAnswer";
import type {
  SolutionExplanation,
  SolutionStep,
} from "@/src/services/ai/solutionTutor";
import { GUTTER, s, shadow, usePalette } from "@/src/theme";
import SquaredPaper from "../SquaredPaper";

/** Screen edges, the paper's padding and the step's number. */
const AROUND_FORMULA = 2 * GUTTER + s(2 * 16 + 30 + 12);

type StepProps = {
  step: SolutionStep;
  number: number;
  isOpen: boolean;
  isEasier: boolean;
};

const Step = memo(function Step({ step, number, isOpen, isEasier }: StepProps) {
  const palette = usePalette();
  const lineWidth = useWindowDimensions().width - AROUND_FORMULA;
  return (
    <View style={[styles.step, !isOpen && styles.ahead]}>
      <View style={[styles.number, { backgroundColor: palette.primary }]}>
        <AppText size={15} weight="bold" color="white">
          {number}
        </AppText>
      </View>
      <View style={styles.body}>
        <AppText size={16} weight="bold" color="heading" style={styles.title}>
          {step.title}
        </AppText>
        {isOpen ? (
          <>
            <AppText size={15.5}>{step.text}</AppText>
            {step.formulas.map((formula, index) => (
              <MathAnswer
                key={index}
                math={formula}
                maxHeight={s(96)}
                lineWidth={lineWidth}
              />
            ))}
            {isEasier ? (
              <View
                accessibilityLiveRegion="polite"
                style={[
                  styles.easier,
                  { backgroundColor: palette.tones.amber.soft },
                ]}
              >
                <AppText
                  size={14}
                  weight="bold"
                  color={palette.tones.amber.onSoft}
                >
                  Osonroq aytsam
                </AppText>
                <AppText size={15.5} color={palette.tones.amber.onSoft}>
                  {step.easier}
                </AppText>
              </View>
            ) : null}
          </>
        ) : null}
      </View>
    </View>
  );
});

type SolutionStepsProps = {
  explanation: SolutionExplanation;
  onFinish: () => void;
};

/** The solution, opened step by step as the student follows it. */
const SolutionSteps = ({ explanation, onFinish }: SolutionStepsProps) => {
  const { question, steps } = explanation;
  const palette = usePalette();
  const scrollRef = useRef<ScrollView>(null);
  const [current, setCurrent] = useState(0);
  const [easierSteps, setEasierSteps] = useState<number[]>([]);
  const isLast = current === steps.length - 1;
  const canSimplify =
    Boolean(steps[current].easier) && !easierSteps.includes(current);

  // The newest line is the one being read.
  const followEnd = useCallback(
    () => scrollRef.current?.scrollToEnd({ animated: true }),
    [],
  );

  return (
    <>
      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={
          current > 0 || easierSteps.length ? followEnd : undefined
        }
      >
        {question ? (
          <AppText size={15.5} color="muted">
            {question}
          </AppText>
        ) : null}
        <View
          accessibilityLabel={`${steps.length} qadamdan ${current + 1}-qadam`}
          style={styles.progress}
        >
          {steps.map((_, index) => (
            <View
              key={index}
              style={[
                styles.bar,
                {
                  backgroundColor:
                    index <= current ? palette.primary : palette.track,
                },
              ]}
            />
          ))}
        </View>
        <View
          style={[
            styles.paper,
            {
              backgroundColor: palette.card,
              boxShadow: shadow(palette.shadow, 10, 24),
            },
          ]}
        >
          <View style={styles.clip}>
            <SquaredPaper />
            {steps.map((step, index) => (
              <Step
                key={index}
                step={step}
                number={index + 1}
                isOpen={index <= current}
                isEasier={easierSteps.includes(index)}
              />
            ))}
          </View>
        </View>
        {isLast ? (
          <View style={styles.checked}>
            <Icon
              name="check"
              size={16}
              strokeWidth={3}
              color={palette.success}
            />
            <AppText size={14} color="muted" style={styles.checkedText}>
              Natija to‘g‘ri javobga mos. Shunday bo‘lsa ham AI izohda xato
              qilishi mumkin.
            </AppText>
          </View>
        ) : null}
      </ScrollView>
      <View style={styles.actions}>
        {canSimplify ? (
          <Button
            title="Tushunmadim"
            variant="secondary"
            onPress={() => setEasierSteps((shown) => [...shown, current])}
            style={styles.button}
          />
        ) : null}
        <Button
          title={isLast ? "Tushundim, rahmat" : "Tushundim"}
          onPress={isLast ? onFinish : () => setCurrent((step) => step + 1)}
          style={styles.button}
        />
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  scroll: { flexGrow: 0, flexShrink: 1 },
  content: { gap: s(13), paddingHorizontal: GUTTER, paddingBottom: s(16) },
  progress: { flexDirection: "row", gap: s(6) },
  bar: { flex: 1, height: s(6), borderRadius: s(3) },
  paper: { borderRadius: s(24) },
  clip: {
    gap: s(18),
    padding: s(16),
    borderRadius: s(24),
    overflow: "hidden",
  },
  step: { flexDirection: "row", gap: s(12) },
  ahead: { opacity: 0.45 },
  number: {
    width: s(30),
    height: s(30),
    borderRadius: s(15),
    alignItems: "center",
    justifyContent: "center",
  },
  body: { flex: 1, gap: s(8), alignItems: "flex-start" },
  title: { marginTop: s(3) },
  easier: {
    alignSelf: "stretch",
    gap: s(3),
    padding: s(12),
    borderRadius: s(16),
  },
  checked: { flexDirection: "row", gap: s(8) },
  checkedText: { flex: 1 },
  actions: { flexDirection: "row", gap: s(11), paddingHorizontal: GUTTER },
  button: { flex: 1 },
});

export default memo(SolutionSteps);
