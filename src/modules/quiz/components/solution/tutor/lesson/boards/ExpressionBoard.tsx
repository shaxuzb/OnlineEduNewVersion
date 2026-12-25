import React, { memo, useMemo } from "react";
import { Pressable, StyleSheet } from "react-native";
import { applyMove } from "@/src/services/ai/lesson/expression";
import type { LessonBoard } from "@/src/services/ai/lesson/types";
import { usePalette } from "@/src/theme";
import Glide from "../Glide";
import { dotScene, MAX_DOTS, numberScene } from "./dots";
import Stage, { BoardText, STAGE_WIDTH } from "./Stage";
import { placeTokens } from "./tokens";

const HEIGHT = 288;
const ROW_Y = 236;
const DOT = 17;
const TEXT = 42;

type ExpressionBoardProps = {
  board: Extract<LessonBoard, { kind: "expression" }>;
  step: number;
  trap: string | null;
  /** Null while the signs are not to be pressed. */
  onPick: ((id: string) => void) | null;
};

/** The expression, with the operation in hand laid out in dots to count. */
const ExpressionBoard = ({
  board,
  step,
  trap,
  onPick,
}: ExpressionBoardProps) => {
  const palette = usePalette();
  const place = board.places[step];
  const done = place?.move ?? board.moves.length;
  const move = place ? board.moves[done] : undefined;
  const isChosen = Boolean(place?.isChosen);

  const now = useMemo(
    () =>
      board.moves
        .slice(0, done)
        .reduce((current, { at }) => applyMove(current, at), {
          numbers: board.numbers,
          operators: board.operators,
        }),
    [board, done],
  );
  const wrongAt = trap === null ? -1 : Number(trap);
  const row = useMemo(() => {
    if (wrongAt < 0) return placeTokens(board, done, STAGE_WIDTH);
    // What the mistake leads to, as an expression of its own.
    const wrong = applyMove(now, wrongAt);
    return placeTokens({ ...board, ...wrong, moves: [] }, 0, STAGE_WIDTH);
  }, [board, done, now, wrongAt]);

  const scene = useMemo(() => {
    if (wrongAt >= 0) {
      return dotScene(
        now.numbers[wrongAt],
        now.operators[wrongAt],
        now.numbers[wrongAt + 1],
      );
    }
    if (move && isChosen) return dotScene(move.left, move.operator, move.right);
    const last = board.moves[done - 1];
    return move && last
      ? dotScene(last.left, last.operator, last.right)
      : numberScene(move ? board.numbers[0] : last.result);
  }, [board, done, isChosen, move, now, wrongAt]);

  const tones = {
    plain: palette.primary,
    gone: palette.tones.red.gradient[1],
    added: palette.tones.amber.gradient[1],
  };
  const isFinished = !place;

  return (
    <Stage height={HEIGHT}>
      {(k) => (
        <>
          {scene?.boxes.map((box, index) => (
            <Glide
              key={`box${index}`}
              x={box.x * k}
              y={box.y * k}
              width={box.size * k}
              height={box.size * k}
              style={{
                borderRadius: 18 * k,
                borderWidth: 2,
                borderColor: palette.insetBorder,
                backgroundColor: palette.inset,
              }}
            />
          ))}
          {Array.from({ length: MAX_DOTS }, (_, index) => {
            const dot = scene?.dots[index];
            return (
              <Glide
                key={index}
                x={(dot?.x ?? STAGE_WIDTH / 2) * k}
                y={(dot?.y ?? 92) * k}
                width={DOT * k}
                height={DOT * k}
                opacity={dot ? (dot.tone === "gone" ? 0.35 : 1) : 0}
                scale={dot ? 1 : 0.3}
                delay={index * 9}
                style={{
                  borderRadius: DOT,
                  backgroundColor: tones[dot?.tone ?? "plain"],
                }}
              />
            );
          })}
          {row.tokens.map((token) => {
            const isActive = Boolean(onPick) && token.isShown;
            const isInHand = isChosen && token.at === move?.at;
            const size = 44 * k * row.k;
            const isResult = token.id.startsWith("r");
            return (
              <Glide
                key={wrongAt < 0 ? token.id : `trap${token.id}`}
                x={token.x * k}
                y={ROW_Y * k}
                width={(token.isOperator ? 48 : 110) * k}
                height={52 * k}
                opacity={token.isShown ? 1 : 0}
                scale={token.isShown ? (isFinished ? 1.5 : 1) : 0.3}
                pointerEvents={isActive && token.isOperator ? "auto" : "none"}
              >
                {token.isOperator ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`${token.text} amali`}
                    disabled={!isActive}
                    hitSlop={4}
                    onPress={() => onPick?.(String(token.at))}
                    style={({ pressed }) => [
                      styles.sign,
                      {
                        width: size,
                        height: size,
                        borderRadius: size / 3,
                        backgroundColor: isInHand
                          ? palette.tones.amber.gradient[0]
                          : isActive
                            ? palette.buttons.primary.gradient[1]
                            : palette.selected,
                      },
                      pressed && styles.pressed,
                    ]}
                  >
                    <BoardText
                      size={30 * k * row.k}
                      color={
                        isInHand
                          ? palette.buttons.premium.text
                          : isActive
                            ? "#FFFFFF"
                            : palette.link
                      }
                    >
                      {token.text}
                    </BoardText>
                  </Pressable>
                ) : (
                  <BoardText
                    size={TEXT * k * row.k}
                    color={
                      wrongAt === Number(token.id.slice(1)) && wrongAt >= 0
                        ? palette.danger
                        : isFinished
                          ? palette.success
                          : isResult
                            ? palette.tones.amber.solid
                            : palette.heading
                    }
                  >
                    {token.text}
                  </BoardText>
                )}
              </Glide>
            );
          })}
        </>
      )}
    </Stage>
  );
};

const styles = StyleSheet.create({
  sign: { alignItems: "center", justifyContent: "center" },
  pressed: { opacity: 0.7 },
});

export default memo(ExpressionBoard);
