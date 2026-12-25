import React, { memo, useCallback, useMemo, useReducer } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import Appear from "@/src/components/ui/Appear";
import AppText from "@/src/components/ui/AppText";
import Button from "@/src/components/ui/Button";
import GlassButton from "@/src/components/ui/GlassButton";
import Icon from "@/src/components/ui/Icon";
import PressableScale from "@/src/components/ui/PressableScale";
import type { Lesson } from "@/src/services/ai/lesson/types";
import { GUTTER, s, shadow, usePalette } from "@/src/theme";
import SquaredPaper from "../../SquaredPaper";
import BalanceBoard from "./boards/BalanceBoard";
import ExpressionBoard from "./boards/ExpressionBoard";
import FormulaBoard from "./boards/FormulaBoard";
import TriangleBoard from "./boards/TriangleBoard";
import Confetti from "./Confetti";
import LessonKeys from "./LessonKeys";
import LessonNotes from "./LessonNotes";
import {
  createReducer,
  firstState,
  lessonLines,
  lessonNotes,
  lessonScore,
} from "./lessonState";
import Mascot from "./Mascot";
import SpeechBubble from "./SpeechBubble";
import { useLessonVoice } from "./useLessonVoice";

/** Below this the board needs the room of the empty notes. */
const SHORT_SCREEN = 700;

type LiveLessonProps = {
  lesson: Lesson;
  intro: string;
  onClose: () => void;
  onOpenChat: () => void;
};

/** The student finds the solution move by move, and the tutor talks along. */
const LiveLesson = ({
  lesson,
  intro,
  onClose,
  onOpenChat,
}: LiveLessonProps) => {
  const palette = usePalette();
  const { board, steps } = lesson;
  const reducer = useMemo(() => createReducer(lesson, intro), [intro, lesson]);
  const [state, dispatch] = useReducer(reducer, intro, firstState);
  const lines = useMemo(() => lessonLines(lesson, intro), [intro, lesson]);
  const voice = useLessonVoice(lines, state);

  const notes = useMemo(() => lessonNotes(lesson), [lesson]);
  const written = notes.filter((note) => note.step < state.step).length;
  const isShort = useWindowDimensions().height < SHORT_SCREEN;
  const isReview = state.review !== null;
  const shownStep = isReview ? notes[state.review!].step : state.step;
  const step = steps[state.step];
  const isDone = !step && !isReview;
  const score = lessonScore(lesson, state.missed);

  const pick = useCallback((id: string) => dispatch({ type: "pick", id }), []);
  const review = useCallback(
    (note: number | null) => dispatch({ type: "review", note }),
    [],
  );
  const canPick = Boolean(step) && !isReview && !state.trap;
  const place = board.kind === "expression" ? board.places[state.step] : null;

  return (
    <>
      <View style={styles.header}>
        <GlassButton
          icon="close"
          accessibilityLabel="Darsni yopish"
          onPress={onClose}
        />
        <View
          accessible
          accessibilityLabel={`${steps.length} qadamdan ${state.step} tasi bajarildi`}
          style={styles.progress}
        >
          {steps.map((_, index) => (
            <View key={index} style={styles.bar}>
              {index < state.step ? (
                <Appear kind="pop" style={styles.filled}>
                  {null}
                </Appear>
              ) : null}
            </View>
          ))}
        </View>
        <GlassButton
          icon={voice.isOn ? "volume" : "volumeOff"}
          accessibilityLabel={
            voice.isOn ? "Ustoz ovozini o‘chirish" : "Ustoz ovozini yoqish"
          }
          onPress={voice.toggle}
        />
        <GlassButton
          icon="chat"
          accessibilityLabel="Ustozga savol yozish"
          onPress={onOpenChat}
        />
      </View>

      <View style={styles.tutor}>
        <Mascot
          mood={state.mood}
          turn={state.turn}
          isTalking={voice.isTalking}
        />
        <SpeechBubble
          say={state.say}
          word={voice.word}
          isOn={voice.isOn}
          status={voice.status}
          onPress={voice.replay}
        />
        {voice.player}
      </View>

      <View
        style={[
          styles.board,
          {
            backgroundColor: palette.card,
            boxShadow: shadow("rgba(6, 28, 120, 0.3)", 14, 28),
          },
        ]}
      >
        <View style={styles.clip}>
          <SquaredPaper />
          {board.kind === "expression" ? (
            <ExpressionBoard
              board={board}
              step={shownStep}
              trap={isReview ? null : state.trap}
              onPick={canPick && place && !place.isChosen ? pick : null}
            />
          ) : board.kind === "balance" ? (
            <BalanceBoard
              board={board}
              step={shownStep}
              trap={isReview ? null : state.trap}
            />
          ) : board.kind === "triangle" ? (
            <TriangleBoard
              board={board}
              step={shownStep}
              collected={state.collected}
              onPick={canPick && step?.kind === "collect" ? pick : null}
            />
          ) : (
            <FormulaBoard board={board} step={shownStep} />
          )}
          {notes.length && (written || !isShort) ? (
            <LessonNotes
              notes={notes.map(({ note }) => note)}
              written={written}
              review={state.review}
              onReview={review}
            />
          ) : null}
          {isDone ? <Confetti /> : null}
        </View>
      </View>

      {isDone ? (
        <Appear style={styles.answers}>
          <View style={styles.score}>
            <AppText size={32} weight="bold" color="white">
              {`${score.right} / ${score.total}`}
            </AppText>
            <AppText
              size={15.5}
              weight="semibold"
              color="white"
              style={styles.fill}
            >
              {score.right === score.total
                ? "Hammasini birinchi urinishda topdingiz!"
                : "savol birinchi urinishda topildi"}
            </AppText>
          </View>
          <View style={styles.actions}>
            <Button
              title="Yana bir bor"
              variant="secondary"
              onPress={() => dispatch({ type: "restart" })}
              style={styles.fill}
            />
            <Button
              title="Tushundim"
              variant="premium"
              onPress={onClose}
              style={styles.fill}
            />
          </View>
          <AppText size={12.5} color="rgba(255, 255, 255, 0.85)" align="center">
            Natija to‘g‘ri javobga mos, lekin AI izohda xato qilishi mumkin.
          </AppText>
        </Appear>
      ) : (
        <View style={styles.answers}>
          <View style={styles.prompt}>
            <AppText
              accessibilityRole="header"
              size={18}
              weight="bold"
              color="white"
              numberOfLines={3}
              adjustsFontSizeToFit
              minimumFontScale={0.75}
              style={styles.fill}
            >
              {isReview
                ? `${state.review! + 1}-yurish`
                : state.trap
                  ? "Bu yurish xato"
                  : step.prompt}
            </AppText>
            {canPick && step.hint ? (
              <PressableScale
                accessibilityRole="button"
                onPress={() => dispatch({ type: "hint" })}
                style={styles.hint}
              >
                <Icon name="bulb" size={18} color="#FFD25E" strokeWidth={2.4} />
                <AppText size={15} weight="bold" color="white">
                  Maslahat
                </AppText>
              </PressableScale>
            ) : null}
          </View>
          {isReview || state.trap ? (
            <Button
              title={isReview ? "Davom etish" : "Yurishni qaytarish"}
              variant="premium"
              onPress={() =>
                dispatch(
                  isReview
                    ? { type: "review", note: null }
                    : { type: "takeBack" },
                )
              }
              style={styles.action}
            />
          ) : step.kind === "explore" ? (
            <Button
              title={step.options[0].label ?? "Davom etish"}
              variant="premium"
              onPress={() => pick(step.options[0].id)}
              style={styles.action}
            />
          ) : (
            <LessonKeys
              key={state.step}
              options={step.options.filter(
                ({ id }) => !state.collected.includes(id),
              )}
              wrong={state.wrong}
              isHinted={state.isHinted}
              turn={state.turn}
              onPick={pick}
            />
          )}
        </View>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: s(10),
    paddingHorizontal: GUTTER,
  },
  progress: { flex: 1, flexDirection: "row", gap: s(5) },
  bar: {
    flex: 1,
    height: s(11),
    borderRadius: s(6),
    backgroundColor: "rgba(255, 255, 255, 0.24)",
    overflow: "hidden",
  },
  filled: { flex: 1, borderRadius: s(6), backgroundColor: "#FFC13D" },
  tutor: {
    flexDirection: "row",
    alignItems: "center",
    gap: s(8),
    paddingLeft: s(8),
    paddingRight: GUTTER,
  },
  board: { flex: 1, marginHorizontal: GUTTER, borderRadius: s(28) },
  clip: { flex: 1, borderRadius: s(28), overflow: "hidden" },
  answers: { gap: s(8), paddingHorizontal: GUTTER },
  prompt: {
    flexDirection: "row",
    alignItems: "center",
    gap: s(10),
    minHeight: s(44),
  },
  hint: {
    flexDirection: "row",
    alignItems: "center",
    gap: s(6),
    height: s(44),
    paddingHorizontal: s(14),
    borderRadius: s(22),
    backgroundColor: "rgba(9, 36, 140, 0.42)",
  },
  score: { flexDirection: "row", alignItems: "center", gap: s(12) },
  // As tall as a row of keys, so that the board above keeps its size.
  action: { marginTop: s(6), marginBottom: s(11) },
  actions: { flexDirection: "row", gap: s(11) },
  fill: { flex: 1 },
});

export default memo(LiveLesson);
