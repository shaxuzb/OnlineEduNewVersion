import React, { memo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { BrandPalette, fontSize, radius, space } from "@/src/theme";
import { HomeSubject } from "../hooks/useHomeSubjects";
import SubjectBadge from "./SubjectBadge";

type SubjectProgressRowProps = {
  subject: HomeSubject;
  palette: BrandPalette;
  badgeSize: number;
};

/** One glass pill in the header: emblem, name, thin progress bar, percent. */
const SubjectProgressRow = ({
  subject,
  palette,
  badgeSize,
}: SubjectProgressRowProps) => {
  const accent = palette.subjects[subject.appearance.accent];
  const progress = Math.min(100, Math.max(0, subject.percent));

  return (
    <View style={styles.row}>
      <View
        style={[
          styles.pill,
          {
            marginLeft: badgeSize / 2,
            paddingLeft: badgeSize / 2 + space.xs,
            minHeight: badgeSize * 0.86,
            backgroundColor: palette.glass.fill,
            borderColor: palette.glass.border,
          },
        ]}
      >
        <Text
          style={[styles.name, { color: palette.onBrand }]}
          numberOfLines={1}
        >
          {subject.subjectName}
        </Text>
        <View style={styles.meter}>
          <View
            style={[styles.track, { backgroundColor: palette.glass.track }]}
          >
            <View
              style={[
                styles.fill,
                // Keep a visible dot for 0% so the track still reads as a bar.
                { width: `${Math.max(progress, 2)}%` },
                { backgroundColor: accent.gradient[0] },
              ]}
            />
          </View>
          <Text style={[styles.percent, { color: palette.onBrand }]}>
            {`${subject.percent.toFixed(1)}%`}
          </Text>
        </View>
      </View>
      <View style={styles.badgeSlot}>
        <SubjectBadge
          badge={subject.appearance.badge}
          gradient={accent.gradient}
          glow={accent.glow}
          size={badgeSize}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    justifyContent: "center",
  },
  pill: {
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth * 2,
    paddingRight: space.sm,
    paddingVertical: space.xs,
    justifyContent: "center",
  },
  badgeSlot: {
    position: "absolute",
    left: 0,
  },
  name: {
    // One size for every subject; a long name is ellipsized, not shrunk.
    fontSize: fontSize.body,
    fontWeight: "700",
  },
  meter: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: space.xxs,
    gap: space.xs,
  },
  track: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: 2,
  },
  percent: {
    fontSize: fontSize.caption,
    fontWeight: "700",
    minWidth: 36,
    textAlign: "right",
    fontVariant: ["tabular-nums"],
  },
});

export default memo(SubjectProgressRow);
