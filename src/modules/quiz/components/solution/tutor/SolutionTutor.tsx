import React, { memo, useCallback, useState } from "react";
import { StyleSheet } from "react-native";
import Button from "@/src/components/ui/Button";
import TutorSheet from "./TutorSheet";
import { useSolutionTutor } from "./useSolutionTutor";

export type SolutionTutorProps = {
  question: {
    title: string;
    place: string;
    correctAnswer: string;
  } | null;
  pdfPath: string;
};

/** The button that has the open question explained, with its sheet. */
const SolutionTutor = ({ question, pdfPath }: SolutionTutorProps) => {
  const { states, explain } = useSolutionTutor(pdfPath);
  const [isOpen, setIsOpen] = useState(false);
  const state = question ? states[question.place] : undefined;
  const status = state?.status;

  const ask = useCallback(() => {
    if (question) void explain(question);
  }, [explain, question]);

  const open = useCallback(() => {
    setIsOpen(true);
    if (!status || status === "error") ask();
  }, [ask, status]);

  const close = useCallback(() => setIsOpen(false), []);

  return (
    <>
      <Button
        title="AI tushuntirsin"
        art="badgeAi"
        onPress={open}
        style={styles.button}
      />
      {isOpen && question && state ? (
        <TutorSheet
          title={question.title}
          state={state}
          onRetry={ask}
          onClose={close}
        />
      ) : null}
    </>
  );
};

const styles = StyleSheet.create({ button: { flex: 1.12 } });

export default memo(SolutionTutor);
