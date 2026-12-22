import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import { GUTTER, s, SubjectLook } from "@/src/theme";
import Appear from "../ui/Appear";
import AppText from "../ui/AppText";
import Art from "../ui/Art";
import ProgressBar from "../ui/ProgressBar";

type SubjectHeroProps = {
  look: SubjectLook;
  title: string;
  subtitle?: string;
  percent: number;
};

/** Title, tagline, progress and 3D art on the subject's color. */
const SubjectHero = ({
  look,
  title,
  subtitle = look.tagline,
  percent,
}: SubjectHeroProps) => (
  <View style={styles.hero}>
    <View style={styles.texts}>
      <AppText
        accessibilityRole="header"
        size={27}
        weight="bold"
        color="white"
        numberOfLines={2}
        style={styles.title}
      >
        {title}
      </AppText>
      <AppText
        size={14}
        weight="semibold"
        color="white"
        numberOfLines={2}
        style={styles.subtitle}
      >
        {subtitle}
      </AppText>
      <View style={styles.progress}>
        <ProgressBar
          percent={percent}
          height={7}
          color="#FFFFFF"
          trackColor="rgba(255, 255, 255, 0.4)"
          style={styles.bar}
        />
        <AppText size={14} weight="bold" color="white">
          {percent}%
        </AppText>
      </View>
    </View>
    <Appear kind="pop" delay={60}>
      <Art name={look.art} size={150} height={140} />
    </Appear>
  </View>
);

const styles = StyleSheet.create({
  hero: {
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: s(22),
    paddingRight: GUTTER - s(2),
    minHeight: s(136),
  },
  texts: { flex: 1 },
  title: {
    lineHeight: s(30),
    textShadowColor: "rgba(0, 0, 0, 0.16)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 5,
  },
  subtitle: {
    marginTop: s(5),
    textShadowColor: "rgba(0, 0, 0, 0.2)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  progress: {
    flexDirection: "row",
    alignItems: "center",
    gap: s(9),
    marginTop: s(12),
  },
  bar: { width: s(128) },
});

export default memo(SubjectHero);
