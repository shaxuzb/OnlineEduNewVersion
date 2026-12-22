import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import LinearGradient from "@/src/components/ui/LinearGradient";
import AppText from "@/src/components/ui/AppText";
import Art from "@/src/components/ui/Art";
import ProgressBar from "@/src/components/ui/ProgressBar";
import { AccentKey, s } from "@/src/theme";
import { HomeSubject } from "../hooks/useHomeSubjects";

const BADGE_SIZE = 44;

/** Bar colors that stay readable on the blue header. */
const BAR_COLORS: Record<AccentKey, string> = {
  blue: "#8FE9FF",
  violet: "#D5CDFF",
  green: "#8FF3D0",
  amber: "#FFD98A",
};

/** One glass pill in the header: emblem, name, thin progress bar, percent. */
const SubjectProgressRow = ({ subject }: { subject: HomeSubject }) => (
  <View style={styles.row}>
    <LinearGradient
      colors={["rgba(255, 255, 255, 0.02)", "rgba(255, 255, 255, 0.14)"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0 }}
      style={styles.pill}
    >
      <View style={styles.details}>
        <AppText
          size={13}
          weight="semibold"
          color="white"
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.85}
        >
          {subject.subjectName}
        </AppText>
        <ProgressBar
          percent={subject.percent}
          height={4.5}
          color={BAR_COLORS[subject.look.accent]}
          trackColor="rgba(255, 255, 255, 0.42)"
        />
      </View>
      <AppText
        size={12.5}
        weight="bold"
        color="white"
        align="right"
        style={styles.percent}
      >
        {`${subject.percent.toFixed(1)}%`}
      </AppText>
    </LinearGradient>
    <Art name={subject.look.badge} size={BADGE_SIZE} style={styles.badge} />
  </View>
);

const styles = StyleSheet.create({
  row: { height: s(BADGE_SIZE), justifyContent: "center" },
  pill: {
    flexDirection: "row",
    alignItems: "flex-end",
    height: s(40),
    marginLeft: s(22),
    paddingLeft: s(33),
    paddingRight: s(9),
    paddingBottom: s(6),
    gap: s(6),
    borderRadius: s(20),
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.28)",
  },
  details: { flex: 1, gap: s(3), paddingBottom: s(1) },
  percent: { minWidth: s(34), fontVariant: ["tabular-nums"] },
  badge: { position: "absolute", left: 0 },
});

export default memo(SubjectProgressRow);
