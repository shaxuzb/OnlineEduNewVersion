import React, { memo } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import LinearGradient from "@/src/components/ui/LinearGradient";
import AppText from "@/src/components/ui/AppText";
import Art from "@/src/components/ui/Art";
import Card from "@/src/components/ui/Card";
import Icon from "@/src/components/ui/Icon";
import { getSubjectLook, s, usePalette } from "@/src/theme";
import { BookmarkedLesson } from "@/src/types";

type BookmarkRowProps = {
  lesson: BookmarkedLesson;
  onPress: (lesson: BookmarkedLesson) => void;
  onRemove: (lesson: BookmarkedLesson) => void;
};

/** A saved lesson: subject art, title, and the bookmark that removes it. */
export const BookmarkRow = memo(function BookmarkRow({
  lesson,
  onPress,
  onRemove,
}: BookmarkRowProps) {
  const palette = usePalette();
  const look = getSubjectLook(lesson.courseType, lesson.courseName);
  const tone = palette.tones[look.accent];

  return (
    <Card
      onPress={() => onPress(lesson)}
      accessibilityLabel={`${lesson.courseName}, ${lesson.mavzu}, ${lesson.title}`}
      style={styles.card}
    >
      <LinearGradient
        colors={tone.gradient}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.8, y: 1 }}
        style={styles.cover}
      >
        <Art name={look.art} size={88} height={84} style={styles.art} />
      </LinearGradient>
      <View style={styles.body}>
        <AppText
          size={13}
          weight="semibold"
          color={tone.solid}
          numberOfLines={1}
        >
          {`${lesson.courseName}, ${lesson.mavzu}`}
        </AppText>
        <AppText
          size={15.5}
          weight="bold"
          numberOfLines={2}
          style={styles.title}
        >
          {lesson.title}
        </AppText>
        {lesson.duration || lesson.sectionTitle ? (
          <AppText size={13} color="muted" numberOfLines={1}>
            {lesson.duration ?? lesson.sectionTitle}
          </AppText>
        ) : null}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Saqlanganlardan olib tashlash"
        hitSlop={10}
        onPress={() => onRemove(lesson)}
        style={({ pressed }) => [styles.remove, pressed && styles.pressed]}
      >
        <Icon name="bookmark" size={20} color={palette.primary} />
      </Pressable>
    </Card>
  );
});

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 0,
    overflow: "hidden",
  },
  cover: { width: s(104), height: s(96), overflow: "hidden" },
  art: { position: "absolute", right: s(4), bottom: s(2) },
  body: {
    flex: 1,
    gap: s(3),
    paddingVertical: s(10),
    paddingHorizontal: s(12),
  },
  title: { lineHeight: s(19) },
  remove: { paddingRight: s(14), paddingLeft: s(4), paddingVertical: s(8) },
  pressed: { opacity: 0.6 },
});
