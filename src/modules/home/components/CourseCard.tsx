import React, { memo, useCallback } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import PressableScale from "@/src/components/ui/PressableScale";
import { BrandPalette, radius, softShadow } from "@/src/theme";
import { HomeSubject } from "../hooks/useHomeSubjects";
import { COURSE_CARD_ASPECT } from "../constants/layout";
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
  const illustrationSize = width * 0.56;
  // Never below 12 so the tagline stays readable on narrow phones.
  const subtitleSize = Math.max(12, width * 0.068);

  const handlePress = useCallback(() => onPress(subject), [onPress, subject]);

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

        <Image
          source={subject.appearance.illustration}
          resizeMode="contain"
          style={[
            styles.illustration,
            {
              width: illustrationSize,
              height: illustrationSize,
              right: -width * 0.02,
              bottom: -width * 0.02,
            },
          ]}
        />

        <Text
          style={[styles.title, { fontSize: width * 0.105 }]}
          numberOfLines={2}
          adjustsFontSizeToFit
          minimumFontScale={0.75}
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
                maxWidth: width * 0.62,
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
  illustration: {
    position: "absolute",
  },
  title: {
    color: "#FFFFFF",
    fontWeight: "800",
    maxWidth: "85%",
  },
  subtitle: {
    color: "rgba(255, 255, 255, 0.9)",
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
