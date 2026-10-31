import React, { memo, useCallback, useState } from "react";
import {
  NativeSyntheticEvent,
  StyleSheet,
  Text,
  TextLayoutEventData,
  View,
} from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import PressableScale from "@/src/components/ui/PressableScale";
import { BrandPalette, radius, softShadow } from "@/src/theme";
import { HomeSubject } from "../hooks/useHomeSubjects";
import { COURSE_CARD_ASPECT } from "../constants/layout";
import CourseEmblem from "./CourseEmblem";
import DotGrid from "./DotGrid";

type CourseCardProps = {
  subject: HomeSubject;
  width: number;
  palette: BrandPalette;
  onPress: (subject: HomeSubject) => void;
};

const CourseCard = ({ subject, width, palette, onPress }: CourseCardProps) => {
  const accent = palette.subjects[subject.appearance.accent];
  const height = width * COURSE_CARD_ASPECT;
  const padding = width * 0.08;
  const arrowSize = width * 0.17;
  const titleSize = width * 0.098;
  const [isTitleWrapped, setIsTitleWrapped] = useState(false);
  // A two-line title pushes the tagline down; the emblem then shrinks and the
  // tagline may use the full width, so the two never overlap.
  const emblemSize = width * (isTitleWrapped ? 0.4 : 0.5);
  const subtitleMaxWidth = width * (isTitleWrapped ? 0.84 : 0.62);
  // Never below 11 (caption size) so the tagline stays readable.
  const subtitleSize = Math.max(11, width * 0.066);

  const handlePress = useCallback(() => onPress(subject), [onPress, subject]);

  const handleTitleLayout = useCallback(
    (event: NativeSyntheticEvent<TextLayoutEventData>) => {
      setIsTitleWrapped(event.nativeEvent.lines.length > 1);
    },
    [],
  );

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={subject.subjectName}
      onPress={handlePress}
      style={[
        styles.shadowHost,
        { width, height, boxShadow: softShadow(accent.glow, 12, 24) },
      ]}
    >
      <LinearGradient
        colors={accent.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.card, { padding }]}
      >
        <View style={[styles.dots, { top: padding, right: padding }]}>
          <DotGrid dotSize={width * 0.022} color="rgba(255, 255, 255, 0.35)" />
        </View>

        <View style={[styles.emblem, { right: 0, bottom: -width * 0.02 }]}>
          <CourseEmblem
            badge={subject.appearance.badge}
            accent={accent}
            accentKey={subject.appearance.accent}
            size={emblemSize}
          />
        </View>

        <Text
          style={[
            styles.title,
            { fontSize: titleSize, lineHeight: titleSize * 1.15 },
          ]}
          numberOfLines={2}
          onTextLayout={handleTitleLayout}
        >
          {subject.subjectName}
        </Text>
        {subject.appearance.subtitle ? (
          <Text
            style={[
              styles.subtitle,
              {
                fontSize: subtitleSize,
                lineHeight: subtitleSize * 1.3,
                maxWidth: subtitleMaxWidth,
              },
            ]}
            numberOfLines={2}
          >
            {subject.appearance.subtitle}
          </Text>
        ) : null}

        <View
          style={[
            styles.arrow,
            {
              width: arrowSize,
              height: arrowSize,
              borderRadius: arrowSize / 2,
              left: padding,
              bottom: padding,
            },
          ]}
        >
          <Ionicons
            name="arrow-forward"
            size={arrowSize * 0.5}
            color={accent.solid}
          />
        </View>
      </LinearGradient>
    </PressableScale>
  );
};

const styles = StyleSheet.create({
  shadowHost: {
    borderRadius: radius.lg,
  },
  card: {
    flex: 1,
    borderRadius: radius.lg,
    overflow: "hidden",
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: "rgba(255, 255, 255, 0.28)",
  },
  dots: {
    position: "absolute",
  },
  emblem: {
    position: "absolute",
  },
  title: {
    color: "#FFFFFF",
    fontWeight: "800",
    maxWidth: "85%",
  },
  subtitle: {
    color: "rgba(255, 255, 255, 0.92)",
    // Keeps the tagline legible where it passes over the light emblem.
    textShadowColor: "rgba(0, 0, 0, 0.18)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
    fontWeight: "500",
    marginTop: 6,
  },
  arrow: {
    position: "absolute",
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0px 6px 14px 0px rgba(0, 0, 0, 0.16)",
  },
});

export default memo(CourseCard);
