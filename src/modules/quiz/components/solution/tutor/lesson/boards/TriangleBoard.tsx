import React, { memo, useEffect, useMemo, useRef, useState } from "react";
import { PanResponder, Pressable, StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import type { LessonBoard } from "@/src/services/ai/lesson/types";
import { usePalette } from "@/src/theme";
import Glide from "../Glide";
import Stage, { BoardText, STAGE_WIDTH } from "./Stage";
import {
  anglesOf,
  dragTop,
  drawTriangle,
  pointAt,
  slicePath,
} from "./triangleShape";

const HEIGHT = 354;
const LINE_Y = 336;
const SUM_Y = 240;
/** Steps of the lesson that this board plays. */
const DRAG_STEP = 2;
const LABEL_GAP = 19;

type TriangleBoardProps = {
  board: Extract<LessonBoard, { kind: "triangle" }>;
  step: number;
  collected: string[];
  onPick: ((id: string) => void) | null;
};

/** The corners of a triangle, laid side by side on a straight line. */
const TriangleBoard = ({
  board: { first, second },
  step,
  collected,
  onPick,
}: TriangleBoardProps) => {
  const palette = usePalette();
  const start = useMemo(() => drawTriangle(first, second), [first, second]);
  const [shape, setShape] = useState(start);
  const [isDragging, setIsDragging] = useState(false);
  const canDrag = step === DRAG_STEP;
  const isFinished = step > DRAG_STEP + 1;
  const isLaid = (id: string) => step > 0 || collected.includes(id);

  // The lesson goes on with the triangle of the question.
  useEffect(() => {
    if (!canDrag) setShape(start);
  }, [canDrag, start]);

  const scaleRef = useRef(1);
  const fromRef = useRef(start.c);
  const topRef = useRef(shape.c);
  topRef.current = shape.c;
  const drag = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onPanResponderGrant: () => {
          fromRef.current = topRef.current;
          setIsDragging(true);
        },
        onPanResponderMove: (_, { dx, dy }) =>
          setShape((current) =>
            dragTop(
              current,
              fromRef.current.x + dx / scaleRef.current,
              fromRef.current.y + dy / scaleRef.current,
            ),
          ),
        onPanResponderRelease: () => setIsDragging(false),
        onPanResponderTerminate: () => setIsDragging(false),
      }),
    [],
  );

  const { a, b, c, radius } = shape;
  const angles = canDrag
    ? anglesOf(shape)
    : { first, second, third: 180 - first - second };
  const isKnown = canDrag || isFinished;
  const corners = [
    {
      id: "a",
      at: a,
      from: 0,
      to: angles.first,
      tone: "blue",
      text: `${angles.first}°`,
    },
    {
      id: "c",
      at: c,
      from: angles.first,
      to: 180 - angles.second,
      tone: "green",
      text: isKnown ? `${angles.third}°` : "?",
    },
    {
      id: "b",
      at: b,
      from: 180 - angles.second,
      to: 180,
      tone: "amber",
      text: `${angles.second}°`,
    },
  ] as const;

  return (
    <Stage height={HEIGHT}>
      {(k) => {
        scaleRef.current = k;
        const box = 2 * radius * k;
        return (
          <>
            <Svg
              width={STAGE_WIDTH * k}
              height={HEIGHT * k}
              viewBox={`0 0 ${STAGE_WIDTH} ${HEIGHT}`}
              style={StyleSheet.absoluteFill}
            >
              <Path
                d={`M56 ${LINE_Y}H302`}
                stroke={palette.heading}
                strokeWidth={4}
                strokeLinecap="round"
                opacity={step > 0 ? 1 : 0.35}
              />
              <Path
                d={`M${a.x} ${a.y}L${b.x} ${b.y}L${c.x} ${c.y}Z`}
                fill="none"
                stroke={palette.heading}
                strokeWidth={4}
                strokeLinejoin="round"
              />
            </Svg>
            {corners.map(({ id, at, from, to, tone, text }) => {
              const fill = palette.tones[tone].gradient[1];
              const slice = (opacity: number) => (
                <Svg width={box} height={box}>
                  <Path
                    d={slicePath(from, to, radius * k)}
                    fill={fill}
                    opacity={opacity}
                  />
                </Svg>
              );
              const middle = (from + to) / 2;
              const turned = id === "c" ? 180 : 0;
              const home = pointAt(middle + turned, radius + LABEL_GAP);
              const laid = pointAt(middle, radius + LABEL_GAP);
              const label = <BoardText size={17 * k}>{text}</BoardText>;
              return (
                <React.Fragment key={id}>
                  <View
                    pointerEvents="none"
                    style={{
                      position: "absolute",
                      left: (at.x - radius) * k,
                      top: (at.y - radius) * k,
                      transform: [{ rotate: `${turned}deg` }],
                    }}
                  >
                    {slice(0.2)}
                  </View>
                  <View
                    pointerEvents="none"
                    style={[
                      styles.label,
                      {
                        left: (at.x + home.x - 40) * k,
                        top: (at.y + home.y - 12) * k,
                        width: 80 * k,
                      },
                    ]}
                  >
                    {label}
                  </View>
                  <Glide
                    x={(isLaid(id) ? STAGE_WIDTH / 2 : at.x) * k}
                    y={(isLaid(id) ? LINE_Y : at.y) * k}
                    width={box}
                    height={box}
                    rotate={isLaid(id) ? 0 : turned}
                  >
                    {slice(0.92)}
                  </Glide>
                  <Glide
                    x={(STAGE_WIDTH / 2 + laid.x) * k}
                    y={(LINE_Y + laid.y) * k}
                    width={80 * k}
                    height={24 * k}
                    opacity={isLaid(id) ? 1 : 0}
                  >
                    {label}
                  </Glide>
                  {onPick && !isLaid(id) ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`${id.toUpperCase()} burchagi`}
                      onPress={() => onPick(id)}
                      style={{
                        position: "absolute",
                        left: (at.x - 44) * k,
                        top: (at.y - 44) * k,
                        width: 88 * k,
                        height: 88 * k,
                      }}
                    />
                  ) : null}
                </React.Fragment>
              );
            })}
            {step >= DRAG_STEP ? (
              <View style={[styles.sum, { top: (SUM_Y - 16) * k }]}>
                <BoardText
                  size={21 * k}
                  color={isFinished ? palette.success : palette.link}
                >
                  {`${angles.first}° + ${angles.second}° + ${isKnown ? `${angles.third}°` : "?"} = 180°`}
                </BoardText>
              </View>
            ) : null}
            {canDrag ? (
              <View
                {...drag.panHandlers}
                accessible
                accessibilityLabel="C uchini suring"
                style={[
                  styles.handle,
                  {
                    left: (c.x - 32) * k,
                    top: (c.y - 32) * k,
                    width: 64 * k,
                    height: 64 * k,
                  },
                ]}
              >
                <View
                  style={{
                    width: (isDragging ? 34 : 26) * k,
                    height: (isDragging ? 34 : 26) * k,
                    borderRadius: 20 * k,
                    borderWidth: 4 * k,
                    borderColor: "#FFFFFF",
                    backgroundColor: palette.tones.green.gradient[1],
                    boxShadow: "0px 3px 8px 0px rgba(6, 28, 120, 0.35)",
                  }}
                />
              </View>
            ) : null}
          </>
        );
      }}
    </Stage>
  );
};

const styles = StyleSheet.create({
  label: { position: "absolute", alignItems: "center" },
  sum: { position: "absolute", left: 0, right: 0, alignItems: "center" },
  handle: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },
});

export default memo(TriangleBoard);
