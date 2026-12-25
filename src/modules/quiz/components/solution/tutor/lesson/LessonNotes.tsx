import React, { memo } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import AppText from "@/src/components/ui/AppText";
import { s, usePalette } from "@/src/theme";

type LessonNotesProps = {
  notes: string[];
  /** How many of them are written already. */
  written: number;
  review: number | null;
  onReview: (note: number | null) => void;
};

/** The finished moves; a tap shows one on the board again. */
const LessonNotes = ({
  notes,
  written,
  review,
  onReview,
}: LessonNotesProps) => {
  const palette = usePalette();
  return (
    <View style={styles.row}>
      {notes.map((note, index) => {
        const isWritten = index < written;
        const isOpen = review === index;
        return (
          <Pressable
            key={index}
            accessibilityRole="button"
            accessibilityLabel={
              isWritten
                ? `${index + 1}-yurishni qayta ko‘rish: ${note}`
                : `${index + 1}-yurish hali bajarilmagan`
            }
            accessibilityState={{ selected: isOpen, disabled: !isWritten }}
            disabled={!isWritten}
            onPress={() => onReview(isOpen ? null : index)}
            style={[
              styles.note,
              {
                borderColor: isOpen
                  ? palette.tones.amber.gradient[1]
                  : palette.insetBorder,
                backgroundColor: isWritten ? palette.selected : palette.card,
              },
            ]}
          >
            <AppText
              size={14.5}
              weight="bold"
              color={isWritten ? "link" : "muted"}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.65}
            >
              {isWritten ? note : index + 1}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: s(7),
    paddingHorizontal: s(12),
    paddingBottom: s(12),
  },
  note: {
    flex: 1,
    height: s(44),
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: s(4),
    borderWidth: 2,
    borderRadius: s(14),
  },
});

export default memo(LessonNotes);
