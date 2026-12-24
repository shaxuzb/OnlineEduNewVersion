import React, { ComponentType, memo } from "react";
import { StyleSheet, View } from "react-native";
import Button from "@/src/components/ui/Button";
import { isTutorAvailable } from "@/src/services/ai/tutorConfig";
import { s } from "@/src/theme";
import type { SolutionTutorProps } from "./tutor/SolutionTutor";

type SolutionActionsProps = SolutionTutorProps & { onPressVideo: () => void };

/** Loaded only for the trial, so the released screen does not carry it. */
const getTutor = (): ComponentType<SolutionTutorProps> | null =>
  __DEV__ && isTutorAvailable ? require("./tutor/SolutionTutor").default : null;

/** Ways to understand the question: the teacher's video and the AI tutor. */
const SolutionActions = ({ onPressVideo, ...tutor }: SolutionActionsProps) => {
  const Tutor = getTutor();
  return (
    <View style={styles.row}>
      <Button
        title="Video yechim"
        variant="secondary"
        icon="play"
        onPress={onPressVideo}
        style={styles.button}
      />
      {Tutor && tutor.question?.correctAnswer ? <Tutor {...tutor} /> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: s(11) },
  button: { flex: 1 },
});

export default memo(SolutionActions);
