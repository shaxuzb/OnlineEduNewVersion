import React, { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { Screen } from "@/src/components/layout";
import Appear from "@/src/components/ui/Appear";
import Art from "@/src/components/ui/Art";
import Ball from "@/src/components/ui/Ball";
import Floating from "@/src/components/ui/Floating";
import { IllustrationName, s } from "@/src/theme";
import { ProgressIndicator } from "./ProgressIndicator";

type AuthStepLayoutProps = {
  step: number;
  totalSteps: number;
  art: IllustrationName;
  onClose: () => void;
  /** Shorter picture for steps with three fields. */
  compact?: boolean;
  children: ReactNode;
};

/** Blue header with the steps and the step's picture, then the form sheet. */
const AuthStepLayout = ({
  step,
  totalSteps,
  art,
  onClose,
  compact = false,
  children,
}: AuthStepLayoutProps) => (
  <Screen
    back="close"
    onBack={onClose}
    center={<ProgressIndicator currentStep={step} totalSteps={totalSteps} />}
    hero={
      <View style={[styles.hero, compact && styles.compact]}>
        <Ball tone="blue" size={s(16)} style={styles.ballA} />
        <Ball tone="violet" size={s(20)} style={styles.ballB} />
        <Ball tone="blue" size={s(12)} style={styles.ballC} />
        {/* Keyed by step, so each new step's picture pops in. */}
        <Appear key={`${art}-${step}`} kind="pop" style={styles.art}>
          <Floating>
            <Art name={art} size={compact ? 170 : 186} />
          </Floating>
        </Appear>
      </View>
    }
  >
    {children}
  </Screen>
);

const styles = StyleSheet.create({
  hero: { height: s(190), alignItems: "center" },
  compact: { height: s(170) },
  art: { marginTop: s(2) },
  ballA: { position: "absolute", left: s(38), top: s(52) },
  ballB: { position: "absolute", right: s(40), top: s(32) },
  ballC: { position: "absolute", right: s(60), top: s(138) },
});

export default AuthStepLayout;
