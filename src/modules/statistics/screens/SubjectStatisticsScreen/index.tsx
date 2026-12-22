import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useCallback, useMemo, useState } from "react";
import { RefreshControl, StyleSheet } from "react-native";
import EmptyState from "@/src/components/feedback/EmptyState";
import ErrorData from "@/src/components/feedback/ErrorData";
import {
  CollapsibleScreen,
  HeroFill,
  HeroSectionList,
  useSheetContentStyle,
} from "@/src/components/layout";
import {
  LessonRow,
  SubjectHero,
  SubjectProgress,
} from "@/src/components/subject";
import AppText from "@/src/components/ui/AppText";
import Appear from "@/src/components/ui/Appear";
import ListSkeleton from "@/src/components/ui/ListSkeleton";
import { useThemeStatistics } from "@/src/hooks/useStatistics";
import { RootStackParamList } from "@/src/navigation/rootTypes";
import { getSubjectLook, s, usePalette } from "@/src/theme";
import { ChapterThemeStatistic } from "@/src/types";
import NoTestResultsModal from "../../components/NoTestResultsModal";
import { getStatisticsResultSource } from "../../utils/statisticsSourceUtils";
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

  const isMockSubject = getStatisticsResultSource(subjectCode) === "mockTest";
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
    ({
      item,
      index,
      section,
    }: {
      item: ChapterThemeStatistic;
      index: number;
      section: StatisticsSubjectSection;
    }) => (
      // Later chapters mount while the list flies, so they skip the entrance.
      <Appear
        index={section === sections[0] ? index : Infinity}
        style={styles.item}
      >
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
    [handleThemePress, look.accent, sections],
  );

  return (
    <CollapsibleScreen
      accent={look.accent}
      compactTitle={subjectName}
      compactDetail={<SubjectProgress percent={subjectPercent} />}
      hero={
        <SubjectHero look={look} title={subjectName} percent={subjectPercent} />
      }
    >
      {isLoading || (isFetching && !data) ? (
        <HeroFill>
          <ListSkeleton rows={6} rowHeight={78} />
        </HeroFill>
      ) : isError && !data ? (
        <HeroFill>
          <ErrorData refetch={refetch} />
        </HeroFill>
      ) : (
        <HeroSectionList
          sections={sections}
          keyExtractor={getStatisticsThemeKey}
          renderSectionHeader={renderSectionHeader}
          renderItem={renderItem}
          stickySectionHeadersEnabled={false}
          initialNumToRender={8}
          maxToRenderPerBatch={4}
          updateCellsBatchingPeriod={50}
          // Subjects have under a hundred light rows. They are all prepared in
          // small batches while the screen is idle, so a fling mounts nothing.
          windowSize={41}
          contentContainerStyle={contentStyle}
          ListEmptyComponent={
            <EmptyState
              art="test"
              title={isMockSubject ? "Mock testlar yo‘q" : "Testlar yo‘q"}
              description="Testlar qo‘shilishi bilan natijalaringiz shu yerda ko‘rinadi."
            />
          }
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
    </CollapsibleScreen>
  );
}

const styles = StyleSheet.create({
  section: { marginHorizontal: s(4), marginBottom: s(12), marginTop: s(4) },
  item: { marginBottom: s(11) },
});
