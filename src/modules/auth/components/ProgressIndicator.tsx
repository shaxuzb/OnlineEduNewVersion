import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import LinearGradient from "@/src/components/ui/LinearGradient";
import AppText from "@/src/components/ui/AppText";
import Icon from "@/src/components/ui/Icon";
import { gloss, s } from "@/src/theme";

const DONE = ["#5FE0B5", "#1FAE7D"];

type ProgressIndicatorProps = { currentStep: number; totalSteps: number };

/** Numbered steps on the blue header: done in green, current in white. */
export const ProgressIndicator = memo(function ProgressIndicator({
  currentStep,
  totalSteps,
}: ProgressIndicatorProps) {
  return (
    <View
      style={styles.row}
      accessibilityRole="progressbar"
      accessibilityLabel={`${totalSteps} bosqichdan ${currentStep}-bosqich`}
    >
      {Array.from({ length: totalSteps }, (_, index) => {
        const step = index + 1;
        const done = step < currentStep;
        const active = step === currentStep;

        return (
          <React.Fragment key={step}>
            {done ? (
              <LinearGradient colors={DONE} style={[styles.dot, styles.done]}>
                <Icon name="check" size={15} strokeWidth={3} color="#FFFFFF" />
              </LinearGradient>
            ) : (
              <View style={[styles.dot, active ? styles.active : styles.idle]}>
                <AppText
                  size={14}
                  weight="bold"
                  color={active ? "#1F5CF5" : "white"}
                >
                  {step}
                </AppText>
              </View>
            )}
            {step < totalSteps ? (
              <View style={[styles.line, done && styles.lineDone]} />
            ) : null}
          </React.Fragment>
        );
      })}
    </View>
  );
});

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: s(7) },
  dot: {
    width: s(30),
    height: s(30),
    borderRadius: s(15),
    alignItems: "center",
    justifyContent: "center",
  },
  done: { boxShadow: `0px 4px 10px 0px rgba(8, 32, 140, 0.25), ${gloss(0.6)}` },
  active: {
    backgroundColor: "#FFFFFF",
    boxShadow:
      "0px 0px 0px 4px rgba(255, 255, 255, 0.28), 0px 4px 10px 0px rgba(8, 32, 140, 0.25)",
  },
  idle: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.45)",
  },
  line: {
    width: s(22),
    height: s(4),
    borderRadius: s(2),
    backgroundColor: "rgba(255, 255, 255, 0.3)",
  },
  lineDone: { backgroundColor: "#7FF0C8" },
});
