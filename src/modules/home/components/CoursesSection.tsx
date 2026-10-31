import React, { memo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import EmptyData from "@/src/components/exceptions/EmptyData";
import ErrorData from "@/src/components/exceptions/ErrorData";
import SkeletonBlock from "@/src/components/ui/SkeletonBlock";
import { BrandPalette, fontSize, radius, space } from "@/src/theme";
import { HomeSubject } from "../hooks/useHomeSubjects";
import { COURSE_CARD_ASPECT } from "../constants/layout";
import CourseCard from "./CourseCard";

const PLACEHOLDER_CARDS = [0, 1, 2, 3];

type CoursesSectionProps = {
  subjects: HomeSubject[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onSubjectPress: (subject: HomeSubject) => void;
  palette: BrandPalette;
  cardWidth: number;
  gap: number;
};

const CoursesSection = ({
  subjects,
  isLoading,
  isError,
  onRetry,
  onSubjectPress,
  palette,
  cardWidth,
  gap,
}: CoursesSectionProps) => {
  let content: React.ReactNode;

  if (isLoading) {
    content = (
      <View style={[styles.grid, { gap }]}>
        {PLACEHOLDER_CARDS.map((card) => (
          <SkeletonBlock
            key={card}
            color={palette.skeleton}
            width={cardWidth}
            height={cardWidth * COURSE_CARD_ASPECT}
            radius={radius.lg}
          />
        ))}
      </View>
    );
  } else if (isError) {
    content = <ErrorData refetch={onRetry} />;
  } else if (subjects.length === 0) {
    content = <EmptyData />;
  } else {
    content = (
      <View style={[styles.grid, { gap }]}>
        {subjects.map((subject) => (
          <CourseCard
            key={subject.subjectId}
            subject={subject}
            width={cardWidth}
            palette={palette}
            onPress={onSubjectPress}
          />
        ))}
      </View>
    );
  }

  return (
    <View>
      <View style={styles.header}>
        <Text style={[styles.title, { color: palette.heading }]}>Kurslar</Text>
        <Ionicons
          name="star"
          size={fontSize.heading * 0.9}
          color={palette.subjects.blue.gradient[0]}
          accessibilityElementsHidden
          importantForAccessibility="no"
        />
      </View>
      {content}
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: space.md,
  },
  title: {
    fontSize: fontSize.heading,
    fontWeight: "800",
    letterSpacing: -0.4,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
});

export default memo(CoursesSection);
