import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import Appear from "@/src/components/ui/Appear";
import SkeletonBlock from "@/src/components/ui/SkeletonBlock";
import { s } from "@/src/theme";
import { HomeSubject } from "../hooks/useHomeSubjects";
import SubjectProgressRow from "./SubjectProgressRow";

const PLACEHOLDER_ROWS = [0, 1, 2, 3];

type SubjectProgressListProps = {
  subjects: HomeSubject[];
  isLoading: boolean;
};

const SubjectProgressList = ({
  subjects,
  isLoading,
}: SubjectProgressListProps) => (
  <View style={styles.list}>
    {isLoading
      ? PLACEHOLDER_ROWS.map((row) => (
          <SkeletonBlock
            key={row}
            color="rgba(255, 255, 255, 0.2)"
            height={s(44)}
            radius={s(22)}
          />
        ))
      : subjects.map((subject, index) => (
          <Appear key={subject.subjectId} index={index}>
            <SubjectProgressRow subject={subject} />
          </Appear>
        ))}
  </View>
);

const styles = StyleSheet.create({ list: { gap: s(5) } });

export default memo(SubjectProgressList);
