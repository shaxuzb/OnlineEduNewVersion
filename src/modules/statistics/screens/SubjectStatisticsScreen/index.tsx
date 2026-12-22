import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useCallback, useMemo, useState } from "react";
import { RefreshControl, SectionList, StyleSheet } from "react-native";
import ErrorData from "@/src/components/feedback/ErrorData";
import { Screen, useSheetContentStyle } from "@/src/components/layout";
import { LessonRow, SubjectHero } from "@/src/components/subject";
import AppText from "@/src/components/ui/AppText";
import Appear from "@/src/components/ui/Appear";
import ListSkeleton from "@/src/components/ui/ListSkeleton";
import { useThemeStatistics } from "@/src/hooks/useStatistics";
import { RootStackParamList } from "@/src/navigation/rootTypes";
import { getSubjectLook, s, usePalette } from "@/src/theme";
import { ChapterThemeStatistic } from "@/src/types";
import NoTestResultsModal from "../../components/NoTestResultsModal";
import {
  buildStatisticsSections,
  getStatisticsThemeKey,
  StatisticsSubjectSection,
} from "../../utils/statistikaSubjectListUtils";

type Props = NativeStackScreenProps<RootStackParamList, "StatistikaDetail">;

export default function StatistikaSubjectScreen({ navigation, route }: Props) {
  const [noTestResult, setNoTestResult] = useState(false);
  const { userId, subjectId, subjectName, subjectPercent, subjectCode } =
    route.params;
  const look = getSubjectLook(subjectCode, subjectName);
  const contentStyle = useSheetContentStyle(0);

  const palette = usePalette();
  const { data, isLoading, isFetching, isRefetching, isError, refetch } =
    useThemeStatistics(userId, subjectId);

  const sections = useMemo(() => buildStatisticsSections(data), [data]);

  const handleThemePress = useCallback(
    (chapterTheme: ChapterThemeStatistic) => {
      if (chapterTheme.isSolved && chapterTheme.testId) {
        navigation.navigate("StatistikaDetailTest", {
          subjectId,
          testId: chapterTheme.testId,
          subjectCode,
          mavzu: `${chapterTheme.ordinalNumber}-MS imtihoni`,
          themeId: chapterTheme.id,
          themePercent: chapterTheme.percent,
          userId,
          themeName: `${chapterTheme.ordinalNumber}-${chapterTheme.name}`,
        });
      } else {
        setNoTestResult(true);
      }
    },
    [navigation, subjectCode, subjectId, userId],
  );

  const renderSectionHeader = useCallback(
    ({ section }: { section: StatisticsSubjectSection }) => (
      <AppText
        accessibilityRole="header"
        size={19}
        weight="bold"
        color="heading"
        style={styles.section}
      >
        {section.title}
      </AppText>
    ),
    [],
  );

  const renderItem = useCallback(
    ({ item, index }: { item: ChapterThemeStatistic; index: number }) => (
      <Appear index={index} style={styles.item}>
        <LessonRow
          accent={look.accent}
          number={item.ordinalNumber}
          label={`${item.ordinalNumber}-mavzu`}
          title={item.name}
          percent={item.percent}
          locked={item.isLocked}
          disabled={item.isLocked}
          onPress={() => handleThemePress(item)}
        />
      </Appear>
    ),
    [handleThemePress, look.accent],
  );

  return (
    <Screen
      accent={look.accent}
      hero={
        <SubjectHero look={look} title={subjectName} percent={subjectPercent} />
      }
    >
      {isLoading || (isFetching && !data) ? (
        <ListSkeleton rows={6} rowHeight={78} />
      ) : isError && !data ? (
        <ErrorData refetch={refetch} />
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={getStatisticsThemeKey}
          renderSectionHeader={renderSectionHeader}
          renderItem={renderItem}
          stickySectionHeadersEnabled={false}
          initialNumToRender={8}
          maxToRenderPerBatch={8}
          updateCellsBatchingPeriod={50}
          windowSize={5}
          contentContainerStyle={contentStyle}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={() => void refetch()}
              tintColor={palette.primary}
              colors={[palette.primary]}
            />
          }
        />
      )}
      <NoTestResultsModal
        visible={noTestResult}
        onClose={() => setNoTestResult(false)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { marginHorizontal: s(4), marginBottom: s(12), marginTop: s(4) },
  item: { marginBottom: s(11) },
});
