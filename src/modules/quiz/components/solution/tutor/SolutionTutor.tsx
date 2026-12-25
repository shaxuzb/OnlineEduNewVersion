import { useNavigation } from "@react-navigation/native";
import React, { memo, useCallback, useState } from "react";
import { StyleSheet } from "react-native";
import Button from "@/src/components/ui/Button";
import LessonModal from "./lesson/LessonModal";
import { lessonIntro } from "./lesson/lessonIntro";
import { useSolutionTutor } from "./useSolutionTutor";

export type SolutionTutorProps = {
  question: {
    title: string;
    place: string;
    correctAnswer: string;
    /** The student's own answer. */
    mine: string | null;
    isCorrect: boolean;
  } | null;
  pdfPath: string;
};

/** The button that turns the open question into a lesson. */
const SolutionTutor = ({ question, pdfPath }: SolutionTutorProps) => {
  const navigation = useNavigation();
  const { states, load } = useSolutionTutor(pdfPath);
  const [isOpen, setIsOpen] = useState(false);
  const state = question ? states[question.place] : undefined;
  const status = state?.status;

  const ask = useCallback(() => {
    if (question) void load(question);
  }, [load, question]);

  const open = useCallback(() => {
    setIsOpen(true);
    if (!status || status === "error") ask();
  }, [ask, status]);

  const close = useCallback(() => setIsOpen(false), []);
  const openChat = useCallback(() => {
    setIsOpen(false);
    navigation.navigate("Chat" as never);
  }, [navigation]);

  return (
    <>
      <Button
        title="AI tushuntirsin"
        art="badgeAi"
        onPress={open}
        style={styles.button}
      />
      {isOpen && question && state ? (
        <LessonModal
          title={question.title}
          intro={lessonIntro(question.mine, question.isCorrect)}
          state={state}
          onRetry={ask}
          onClose={close}
          onOpenChat={openChat}
        />
      ) : null}
    </>
  );
};

const styles = StyleSheet.create({ button: { flex: 1.12 } });

export default memo(SolutionTutor);
