import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import Appear from "@/src/components/ui/Appear";
import type { LessonBoard } from "@/src/services/ai/lesson/types";
import { usePalette } from "@/src/theme";
import Glide from "../Glide";
import Stage, { BoardText } from "./Stage";

const HEIGHT = 244;
const TILT = 7;
const BEAM_Y = 190;
const PAN_Y = 160;
/** Where pieces come from and go to. */
const AWAY_Y = 50;
const ARM = 87;
const PAN_WIDTH = 152;
const BOX = 40;
const BALL = 18;

type BalanceBoardProps = {
  board: Extract<LessonBoard, { kind: "balance" }>;
  step: number;
  trap: string | null;
};

/** The equation as a pair of scales: boxes with x inside against balls. */
const BalanceBoard = ({
  board: { a, b, c },
  step,
  trap,
}: BalanceBoardProps) => {
  const palette = usePalette();
  const rest = c - b;
  const x = rest / a;
  const isTipped = trap !== null;
  const hasLoose = (step === 0 && !isTipped) || step === 4;
  const isSolo = step === 3;
  const isGrouped = step === 2 || isSolo;
  const drop = isTipped ? ARM * Math.sin((TILT * Math.PI) / 180) : 0;
  const middle = Math.floor((a - 1) / 2);

  const equation = isTipped
    ? `${a}x ≠ ${c}`
    : step === 0
      ? `${a}x + ${b} = ${c}`
      : step < 3
        ? `${a}x = ${rest}`
        : isSolo
          ? `x = ${x}`
          : `${a} · ${x} + ${b} = ${c}`;

  const leftX = 179 - ARM;
  const rightX = 179 + ARM;
  const boxAt = (index: number) =>
    leftX + (index - (a - 1) / 2) * Math.min(BOX + 5, PAN_WIDTH / a);

  const ballAt = (index: number) => {
    if (isGrouped && index < rest) {
      const group = Math.floor(index / x);
      const inGroup = index % x;
      const across = x > 4 ? 3 : 2;
      const pitch = Math.min(BALL + 1, PAN_WIDTH / a / across - 1);
      return {
        x:
          rightX +
          (group - (a - 1) / 2) * (PAN_WIDTH / a) +
          ((inGroup % across) - (Math.min(x, across) - 1) / 2) * pitch,
        y: PAN_Y - 14 - Math.floor(inGroup / across) * pitch,
        isShown: !isSolo || group === middle,
      };
    }
    const total = step === 0 || step === 4 ? c : rest;
    const columns = total % 5 === 0 || total > 12 ? 5 : 4;
    return {
      x: rightX + ((index % columns) - (columns - 1) / 2) * 21,
      y: PAN_Y - 14 - Math.floor(index / columns) * 20,
      isShown: index < total,
    };
  };

  return (
    <Stage height={HEIGHT}>
      {(k) => (
        <>
          <View style={[styles.equation, { height: 60 * k }]}>
            <Appear key={equation} kind="pop">
              <BoardText
                size={34 * k}
                color={
                  isTipped
                    ? palette.danger
                    : step >= 3
                      ? palette.success
                      : palette.heading
                }
              >
                {equation}
              </BoardText>
            </Appear>
          </View>

          <Glide
            x={179 * k}
            y={BEAM_Y * k}
            width={214 * k}
            height={9 * k}
            rotate={isTipped ? TILT : 0}
            style={{
              borderRadius: 5 * k,
              backgroundColor: isTipped ? palette.danger : palette.heading,
            }}
          />
          <View
            style={[
              styles.stand,
              {
                left: (179 - 24) * k,
                top: (BEAM_Y + 5) * k,
                borderLeftWidth: 24 * k,
                borderRightWidth: 24 * k,
                borderBottomWidth: 42 * k,
                borderBottomColor: palette.primary,
              },
            ]}
          />
          {[leftX, rightX].map((panX, side) => (
            <Glide
              key={panX}
              x={panX * k}
              y={(PAN_Y + 9 + (side ? drop : -drop)) * k}
              width={PAN_WIDTH * k}
              height={9 * k}
              style={{
                borderRadius: 5 * k,
                backgroundColor: palette.isDark ? palette.link : "#9DB8F5",
              }}
            >
              {/* Joins the pan to the beam. */}
              <View
                style={{
                  position: "absolute",
                  top: 8 * k,
                  width: 12 * k,
                  height: 16 * k,
                  backgroundColor: palette.isDark ? palette.muted : "#7F9EEA",
                }}
              />
            </Glide>
          ))}

          {Array.from({ length: a }, (_, index) => (
            <Glide
              key={`box${index}`}
              x={boxAt(index) * k}
              y={(PAN_Y - BOX / 2 + 3 - drop) * k}
              width={BOX * k}
              height={BOX * k}
              opacity={isSolo && index !== middle ? 0 : 1}
              scale={isSolo && index !== middle ? 0.3 : 1}
              style={{
                borderRadius: 12 * k,
                backgroundColor:
                  palette.buttons[step >= 3 ? "success" : "primary"]
                    .gradient[1],
              }}
            >
              <BoardText size={22 * k} color="#FFFFFF">
                {step >= 3 ? x : "x"}
              </BoardText>
            </Glide>
          ))}
          {Array.from({ length: b }, (_, index) => (
            <Glide
              key={`loose${index}`}
              x={(leftX + (index - (b - 1) / 2) * 22) * k}
              y={(hasLoose ? PAN_Y - BOX - 8 : AWAY_Y) * k}
              width={BALL * k}
              height={BALL * k}
              opacity={hasLoose ? 1 : 0}
              style={{
                borderRadius: BALL,
                backgroundColor: palette.tones.amber.gradient[1],
              }}
            />
          ))}
          {Array.from({ length: c }, (_, index) => {
            const ball = ballAt(index);
            return (
              <Glide
                key={`ball${index}`}
                x={ball.x * k}
                y={(ball.isShown ? ball.y + drop : AWAY_Y) * k}
                width={BALL * k}
                height={BALL * k}
                opacity={ball.isShown ? 1 : 0}
                delay={index * 14}
                style={{
                  borderRadius: BALL,
                  backgroundColor: palette.tones.amber.gradient[1],
                }}
              />
            );
          })}
        </>
      )}
    </Stage>
  );
};

const styles = StyleSheet.create({
  equation: { alignItems: "center", justifyContent: "center" },
  stand: {
    position: "absolute",
    width: 0,
    height: 0,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
  },
});

export default memo(BalanceBoard);
