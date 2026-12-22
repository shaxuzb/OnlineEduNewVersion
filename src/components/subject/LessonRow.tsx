import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import { AccentKey, s, usePalette } from "@/src/theme";
import AppText from "../ui/AppText";
import Card from "../ui/Card";
import Icon from "../ui/Icon";
import Tile from "../ui/Tile";

type LessonRowProps = {
  accent: AccentKey;
  number: number | string;
  /** Small line above the title. */
  label: string;
  title: string;
  percent: number;
  /** Shows the premium crown; the parent decides what a tap does. */
  locked?: boolean;
  /** Not tappable, e.g. a lesson that cannot be opened yet. */
  disabled?: boolean;
  onPress: () => void;
};

/** One lesson or exam in a subject. */
const LessonRow = ({
  accent,
  number,
  label,
  title,
  percent,
  locked = false,
  disabled = false,
  onPress,
}: LessonRowProps) => {
  const palette = usePalette();
  const tone = palette.tones[accent];

  return (
    <Card
      onPress={onPress}
      disabled={disabled}
      accessibilityLabel={`${label}, ${title}, ${locked ? "Premium" : `${percent}%`}`}
      style={styles.card}
    >
      <Tile tone={accent} label={number} />
      <View style={styles.texts}>
        <AppText size={13} color="muted" numberOfLines={1}>
          {label}
        </AppText>
        <AppText size={15.5} weight="semibold" numberOfLines={2}>
          {title}
        </AppText>
      </View>
      <View style={styles.progress}>
        {locked ? (
          <Icon name="crown" size={22} color="#F79D22" />
        ) : (
          <>
            <AppText size={13} weight="bold" color={tone.solid}>
              {percent}%
            </AppText>
            {/* Still, unlike `ProgressBar`: a list mounts many while it flies. */}
            <View style={[styles.bar, { backgroundColor: palette.track }]}>
              <View
                style={[
                  styles.fill,
                  {
                    width: `${Math.min(100, Math.max(0, percent || 0))}%`,
                    backgroundColor: tone.gradient[1],
                  },
                ]}
              />
            </View>
          </>
        )}
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: s(13),
    minHeight: s(68),
    paddingVertical: s(9),
    paddingLeft: s(9),
    paddingRight: s(12),
  },
  texts: { flex: 1, gap: 1 },
  progress: { minWidth: s(38), alignItems: "flex-end", gap: s(5) },
  bar: {
    width: s(38),
    height: s(5),
    borderRadius: s(5),
    overflow: "hidden",
  },
  // 0% still shows a dot, so the track reads as a progress bar.
  fill: { height: "100%", minWidth: s(5), borderRadius: s(5) },
});

export default memo(LessonRow);
