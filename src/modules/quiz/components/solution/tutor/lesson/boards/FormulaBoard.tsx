import React, { memo, useCallback, useRef, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import Appear from "@/src/components/ui/Appear";
import AppText from "@/src/components/ui/AppText";
import MathAnswer from "@/src/components/ui/MathAnswer";
import type { LessonBoard } from "@/src/services/ai/lesson/types";
import { s, usePalette } from "@/src/theme";

const PADDING = s(18);

type FormulaBoardProps = {
  board: Extract<LessonBoard, { kind: "formula" }>;
  step: number;
};

/** The question, and under it the solution written line by line. */
const FormulaBoard = ({ board, step }: FormulaBoardProps) => {
  const palette = usePalette();
  const scrollRef = useRef<ScrollView>(null);
  const [width, setWidth] = useState(0);
  const written = board.lines.slice(0, step);
  // The newest line is the one being read.
  const followEnd = useCallback(
    () => scrollRef.current?.scrollToEnd({ animated: true }),
    [],
  );

  return (
    <ScrollView
      ref={scrollRef}
      style={styles.board}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
      onContentSizeChange={step > 0 ? followEnd : undefined}
    >
      <AppText
        size={board.task ? 15.5 : 19}
        weight="semibold"
        color={board.task ? "muted" : "heading"}
        align="center"
      >
        {board.question}
      </AppText>
      {board.task && width ? (
        <MathAnswer
          math={board.task}
          maxHeight={s(80)}
          lineWidth={width - 2 * PADDING}
        />
      ) : null}
      {width
        ? written.map((lines, index) => {
            const isNewest = index === written.length - 1;
            return lines.length ? (
              <Appear key={index} kind="pop" style={styles.step}>
                <View
                  style={[
                    styles.lines,
                    {
                      backgroundColor: isNewest
                        ? palette.tones.amber.soft
                        : palette.inset,
                    },
                  ]}
                >
                  {lines.map((line, at) => (
                    <MathAnswer
                      key={at}
                      math={line}
                      maxHeight={s(72)}
                      lineWidth={width - 2 * PADDING - s(28)}
                    />
                  ))}
                </View>
              </Appear>
            ) : null;
          })
        : null}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  board: { flex: 1 },
  content: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: s(12),
    padding: PADDING,
  },
  step: { alignSelf: "stretch" },
  lines: {
    alignItems: "center",
    gap: s(8),
    paddingVertical: s(11),
    paddingHorizontal: s(14),
    borderRadius: s(18),
  },
});

export default memo(FormulaBoard);
