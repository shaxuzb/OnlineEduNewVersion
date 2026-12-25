import React, { memo, useEffect } from "react";
import {
  Animated,
  StyleSheet,
  useAnimatedValue,
  useWindowDimensions,
  View,
} from "react-native";
import Appear from "@/src/components/ui/Appear";
import AppText from "@/src/components/ui/AppText";
import MathAnswer from "@/src/components/ui/MathAnswer";
import PressableScale from "@/src/components/ui/PressableScale";
import type { LessonOption } from "@/src/services/ai/lesson/types";
import { GUTTER, s, usePalette } from "@/src/theme";

const GAP = s(10);
/** Longer answers get a line of their own. */
const MAX_ROW_TEXT = 9;
const MAX_ROW_MATH = 14;

/** Roughly what is left of a formula once its commands are drawn. */
const drawnLength = (math: string) =>
  math.replace(/\\[a-zA-Z]+/g, "#").replace(/[{}\s^_]/g, "").length;

const fitsRow = ({ math, label = "" }: LessonOption) =>
  math
    ? drawnLength(math) <= (label ? 3 : MAX_ROW_MATH - 4)
    : label.length <= MAX_ROW_TEXT;

type KeyProps = {
  option: LessonOption;
  isRow: boolean;
  /** Text size of a key in a row; the same for all of them. */
  size: number;
  isWrong: boolean;
  isHinted: boolean;
  turn: number;
  width: number;
  onPick: (id: string) => void;
};

const Key = memo(function Key({
  option: { id, math, label },
  isRow,
  size,
  isWrong,
  isHinted,
  turn,
  width,
  onPick,
}: KeyProps) {
  const palette = usePalette();
  const shake = useAnimatedValue(0);

  useEffect(() => {
    if (!isWrong) return;
    shake.setValue(0);
    Animated.timing(shake, {
      toValue: 1,
      duration: 420,
      useNativeDriver: true,
    }).start();
  }, [isWrong, shake, turn]);

  const edge = isWrong
    ? palette.isDark
      ? "#7A2A38"
      : "#EE9BA1"
    : isHinted
      ? "#D98A08"
      : palette.isDark
        ? "#0B1330"
        : "#B9CCF8";
  const color = isWrong ? palette.danger : palette.heading;

  return (
    <Animated.View
      style={{
        transform: [
          {
            translateX: shake.interpolate({
              inputRange: [0, 0.2, 0.4, 0.6, 0.8, 1],
              outputRange: [0, -7, 7, -7, 7, 0],
            }),
          },
        ],
      }}
    >
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={label || math}
        onPress={() => onPick(id)}
        style={[
          styles.key,
          isRow ? styles.tall : styles.line,
          {
            backgroundColor: isWrong ? palette.tones.red.soft : palette.card,
            borderColor: isHinted ? "#FFC83F" : "transparent",
            boxShadow: `0px ${s(5)}px 0px 0px ${edge}`,
          },
        ]}
      >
        {math && label ? (
          // A sign with its name.
          <AppText size={27} weight="bold" color={color}>
            {math}
          </AppText>
        ) : math ? (
          <MathAnswer
            math={math}
            maxHeight={isRow ? s(52) : s(46)}
            lineWidth={width - s(24)}
          />
        ) : null}
        {label ? (
          <AppText
            size={isRow && !math ? size : 15.5}
            weight="bold"
            color={color}
            align="center"
            numberOfLines={isRow ? 1 : 2}
            adjustsFontSizeToFit
            minimumFontScale={0.75}
          >
            {label}
          </AppText>
        ) : null}
      </PressableScale>
    </Animated.View>
  );
});

type LessonKeysProps = {
  options: LessonOption[];
  wrong: string | null;
  isHinted: boolean;
  turn: number;
  onPick: (id: string) => void;
};

/** The answers to choose from: side by side, or one under another. */
const LessonKeys = ({
  options,
  wrong,
  isHinted,
  turn,
  onPick,
}: LessonKeysProps) => {
  const room = useWindowDimensions().width - 2 * GUTTER;
  const isRow = options.every(fitsRow);
  const size = options.some(({ label = "" }) => label.length > 6) ? 17 : 23;
  const width = isRow
    ? (room - GAP * (options.length - 1)) / options.length
    : room;

  return (
    <View style={[styles.keys, isRow && styles.row]}>
      {options.map((option, index) => (
        <Appear key={option.id} index={index} style={{ width }}>
          <Key
            option={option}
            isRow={isRow}
            size={size}
            isWrong={wrong === option.id}
            isHinted={isHinted && option.isRight}
            turn={turn}
            width={width}
            onPick={onPick}
          />
        </Appear>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  keys: { gap: GAP },
  row: { flexDirection: "row" },
  key: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: s(10),
    marginBottom: s(5),
    borderWidth: s(2.5),
  },
  tall: { height: s(70), gap: s(1), borderRadius: s(22) },
  line: { minHeight: s(50), paddingVertical: s(5), borderRadius: s(17) },
});

export default memo(LessonKeys);
