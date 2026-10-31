import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import SkeletonBlock from "@/src/components/ui/SkeletonBlock";
import { BrandPalette, radius, space } from "@/src/theme";
import { HomeSubject } from "../hooks/useHomeSubjects";
import SubjectProgressRow from "./SubjectProgressRow";

const PLACEHOLDER_ROWS = [0, 1, 2, 3];

type SubjectProgressListProps = {
  subjects: HomeSubject[];
  isLoading: boolean;
  palette: BrandPalette;
  badgeSize: number;
};

const SubjectProgressList = ({
  subjects,
  isLoading,
  palette,
  badgeSize,
}: SubjectProgressListProps) => {
  if (isLoading) {
    return (
      <View style={styles.list}>
        {PLACEHOLDER_ROWS.map((row) => (
          <SkeletonBlock
            key={row}
            color={palette.glass.fill}
            height={badgeSize}
            radius={radius.pill}
          />
        ))}
      </View>
    );
  }

  return (
    <View style={styles.list}>
      {subjects.map((subject) => (
        <SubjectProgressRow
          key={subject.subjectId}
          subject={subject}
          palette={palette}
          badgeSize={badgeSize}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  list: {
    gap: space.sm,
  },
});

export default memo(SubjectProgressList);
