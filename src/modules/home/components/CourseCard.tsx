import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import LinearGradient from "@/src/components/ui/LinearGradient";
import AppText from "@/src/components/ui/AppText";
import Art from "@/src/components/ui/Art";
import DotGrid from "@/src/components/ui/DotGrid";
import Icon from "@/src/components/ui/Icon";
import PressableScale from "@/src/components/ui/PressableScale";
import { dropShadow, gloss, s, usePalette } from "@/src/theme";
import { COURSE_CARD_ASPECT } from "../constants/layout";
import { HomeSubject } from "../hooks/useHomeSubjects";
import { liteShadow } from "@/src/utils/devicePerformance";

type CourseCardProps = {
  subject: HomeSubject;
  width: number;
  onPress: (subject: HomeSubject) => void;
};

const CourseCard = ({ subject, width, onPress }: CourseCardProps) => {
  const { accent, art, cardTagline } = subject.look;
  const tone = usePalette().tones[accent];

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={subject.subjectName}
      onPress={() => onPress(subject)}
      style={[
        styles.host,
        {
          width,
          height: width * COURSE_CARD_ASPECT,
        },
        dropShadow(tone.glow, 10, 20, tone.gradient[1]),
      ]}
    >
      <LinearGradient
        colors={tone.gradient}
        start={{ x: 0.35, y: 0 }}
        end={{ x: 0.65, y: 1 }}
        style={styles.card}
      >
        <DotGrid style={styles.dots} />
        <Art name={art} size={118} height={112} style={styles.art} />
        <AppText
          size={16.5}
          weight="bold"
          color="white"
          numberOfLines={2}
          adjustsFontSizeToFit
          minimumFontScale={0.8}
          style={styles.title}
        >
          {subject.subjectName}
        </AppText>
        <AppText
          size={12.5}
          color="white"
          numberOfLines={3}
          style={styles.tagline}
        >
          {cardTagline}
        </AppText>
        <View style={styles.arrow}>
          <Icon
            name="arrowRight"
            size={18}
            color={tone.gradient[1]}
            strokeWidth={2.4}
          />
        </View>
      </LinearGradient>
    </PressableScale>
  );
};

const styles = StyleSheet.create({
  host: { borderRadius: s(24) },
  card: {
    flex: 1,
    borderRadius: s(24),
    padding: s(14),
    overflow: "hidden",
    boxShadow: gloss(),
  },
  dots: { position: "absolute", top: s(12), right: s(11) },
  art: { position: "absolute", right: 0, bottom: 0 },
  title: {
    maxWidth: "84%",
    lineHeight: s(19),
    textShadowColor: "rgba(0, 0, 0, 0.16)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  tagline: {
    marginTop: s(3),
    lineHeight: s(16),
    textShadowColor: "rgba(0, 0, 0, 0.2)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  arrow: {
    position: "absolute",
    left: s(14),
    bottom: s(14),
    width: s(34),
    height: s(34),
    borderRadius: s(17),
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    boxShadow: liteShadow("0px 5px 10px 0px rgba(0, 0, 0, 0.14)"),
  },
});

export default memo(CourseCard);
