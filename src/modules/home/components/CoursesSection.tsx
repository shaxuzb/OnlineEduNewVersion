import React, { memo, ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import EmptyData from "@/src/components/feedback/EmptyData";
import ErrorData from "@/src/components/feedback/ErrorData";
import Appear from "@/src/components/ui/Appear";
import AppText from "@/src/components/ui/AppText";
import Art from "@/src/components/ui/Art";
import SkeletonBlock from "@/src/components/ui/SkeletonBlock";
import { s, usePalette } from "@/src/theme";
import { COURSE_CARD_ASPECT } from "../constants/layout";
import { HomeSubject } from "../hooks/useHomeSubjects";
import CourseCard from "./CourseCard";

const PLACEHOLDER_CARDS = [0, 1, 2, 3];

type CoursesSectionProps = {
  subjects: HomeSubject[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onSubjectPress: (subject: HomeSubject) => void;
  cardWidth: number;
  gap: number;
};

const CoursesSection = ({
  subjects,
  isLoading,
  isError,
  onRetry,
  onSubjectPress,
  cardWidth,
  gap,
}: CoursesSectionProps) => {
  const palette = usePalette();
  let content: ReactNode;

  if (isLoading) {
    content = (
      <View style={[styles.grid, { gap }]}>
        {PLACEHOLDER_CARDS.map((card) => (
          <SkeletonBlock
            key={card}
            color={palette.skeleton}
            width={cardWidth}
            height={cardWidth * COURSE_CARD_ASPECT}
            radius={s(24)}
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
        {subjects.map((subject, index) => (
          <Appear key={subject.subjectId} index={index} delay={120}>
            <CourseCard
              subject={subject}
              width={cardWidth}
              onPress={onSubjectPress}
            />
          </Appear>
        ))}
      </View>
    );
  }

  return (
    <View>
      <View style={styles.header}>
        <AppText
          accessibilityRole="header"
          size={23}
          weight="bold"
          color="heading"
        >
          Kurslar
        </AppText>
        <Art name="star" size={26} height={29} />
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
    paddingLeft: s(8),
    paddingRight: s(4),
    marginBottom: s(12),
  },
  grid: { flexDirection: "row", flexWrap: "wrap" },
});

export default memo(CoursesSection);
