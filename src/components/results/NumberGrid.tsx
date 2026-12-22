import React, { memo, useMemo } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import LinearGradient from "@/src/components/ui/LinearGradient";
import AppText from "@/src/components/ui/AppText";
import { s, usePalette } from "@/src/theme";

/**
 * - `wrong`: a mistake in a result list
 * - `skipped`: no answer given
 * - `correct` / `incorrect`: graded answers in a solution
 * - `idle`: not reached yet
 * - `current`: the question on screen
 */
export type CellTone =
  "wrong" | "skipped" | "correct" | "incorrect" | "idle" | "current";

export type GridCell = { key: string | number; label: string; tone: CellTone };

type NumberGridProps = {
  cells: GridCell[];
  columns?: number;
  onPress?: (key: GridCell["key"]) => void;
};

const GRADIENTS: Partial<Record<CellTone, string[]>> = {
  skipped: ["#FFD05C", "#FFA928"],
  correct: ["#37C496", "#0D7D5B"],
  incorrect: ["#F7686B", "#CF2F3A"],
  current: ["#4A8BFF", "#1A55F1"],
};

const TEXT: Record<CellTone, string> = {
  wrong: "",
  idle: "",
  skipped: "#4A2C00",
  correct: "#FFFFFF",
  incorrect: "#FFFFFF",
  current: "#FFFFFF",
};

/** Question numbers in even rows, colored by how each one went. */
const NumberGrid = ({ cells, columns = 8, onPress }: NumberGridProps) => {
  const palette = usePalette();
  const rows = useMemo(() => {
    const out: GridCell[][] = [];
    for (let i = 0; i < cells.length; i += columns) {
      out.push(cells.slice(i, i + columns));
    }
    return out;
  }, [cells, columns]);

  const flat = {
    wrong: palette.tones.red,
    idle: palette.tones.blue,
  } as const;

  return (
    <View style={styles.grid}>
      {rows.map((row, rowIndex) => (
        <View key={rowIndex} style={styles.row}>
          {row.map((cell) => {
            const gradient = GRADIENTS[cell.tone];
            const tone =
              cell.tone === "wrong" || cell.tone === "idle"
                ? flat[cell.tone]
                : null;
            const label = (
              <AppText
                size={14}
                weight="bold"
                color={tone ? tone.onSoft : TEXT[cell.tone]}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                {cell.label}
              </AppText>
            );
            const body = gradient ? (
              <LinearGradient colors={gradient} style={styles.cell}>
                {label}
              </LinearGradient>
            ) : (
              <View
                style={[
                  styles.cell,
                  styles.flat,
                  { backgroundColor: tone?.soft, borderColor: tone?.glow },
                ]}
              >
                {label}
              </View>
            );

            return onPress ? (
              <Pressable
                key={cell.key}
                accessibilityRole="button"
                accessibilityLabel={`${cell.label}-savol`}
                accessibilityState={{ selected: cell.tone === "current" }}
                onPress={() => onPress(cell.key)}
                style={({ pressed }) => [
                  styles.slot,
                  pressed && styles.pressed,
                ]}
              >
                {body}
              </Pressable>
            ) : (
              <View key={cell.key} style={styles.slot}>
                {body}
              </View>
            );
          })}
          {/* Keeps the last row on the same columns. */}
          {Array.from({ length: columns - row.length }, (_, i) => (
            <View key={`gap-${i}`} style={styles.slot} />
          ))}
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  grid: { gap: s(7) },
  row: { flexDirection: "row", gap: s(7) },
  slot: { flex: 1 },
  cell: {
    height: s(36),
    borderRadius: s(12),
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 2,
  },
  flat: { borderWidth: 1 },
  pressed: { opacity: 0.7, transform: [{ scale: 0.94 }] },
});

export default memo(NumberGrid);
