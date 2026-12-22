import React, { useCallback, useMemo } from "react";
import { StyleSheet } from "react-native";
import { CompositeScreenProps } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { alertService } from "@/src/components/alert/alertService";
import EmptyData from "@/src/components/feedback/EmptyData";
import ErrorData from "@/src/components/feedback/ErrorData";
import {
  CollapsibleScreen,
  HeroFill,
  HeroSectionList,
  useSheetContentStyle,
} from "@/src/components/layout";
import { modalService } from "@/src/components/modals/modalService";
import {
  LessonRow,
  SubjectHero,
  SubjectProgress,
} from "@/src/components/subject";
import Appear from "@/src/components/ui/Appear";
import AppText from "@/src/components/ui/AppText";
import GlassButton from "@/src/components/ui/GlassButton";
import ListSkeleton from "@/src/components/ui/ListSkeleton";
import { CoursesStackParamList } from "@/src/navigation/coursesTypes";
import { RootStackParamList } from "@/src/navigation/rootTypes";
import { isMockTestChapter } from "@/src/services/quiz/mockTestUtils";
import { getSubjectLook, s } from "@/src/theme";
import { ChapterTheme, MockTestChapter, SubjectChapter } from "@/src/types";
import MockTestCard from "../../components/MockTestCard";
import { useThemes } from "../../hooks/useThemes";

type SubjectListItem = ChapterTheme | MockTestChapter;

type SubjectSection = {
  title: string;
  data: SubjectListItem[];
  isMockTest: boolean;
};

type Props = CompositeScreenProps<
  NativeStackScreenProps<CoursesStackParamList, "SubjectScreen">,
  NativeStackScreenProps<RootStackParamList>
>;

const CERTIFICATE = "NATIONAL_CERTIFICATE";

const keyExtractor = (item: SubjectListItem) =>
  isMockTestChapter(item) ? `mock-${item.mockTestId}` : `theme-${item.id}`;

export default function SubjectScreen({ navigation, route }: Props) {
  const { subjectId, subjectName, percent, subjectCode } = route.params;
  const look = getSubjectLook(subjectCode, subjectName);
  const isCertificate = subjectCode === CERTIFICATE;
  const contentStyle = useSheetContentStyle(0);
  const { data, isLoading, isError, refetch } = useThemes(subjectId);

  const sections = useMemo<SubjectSection[]>(
    () =>
      data?.results?.map((chapter: SubjectChapter) => ({
        title: chapter.name,
        data: isMockTestChapter(chapter) ? [chapter] : chapter.themes,
        isMockTest: isMockTestChapter(chapter),
      })) ?? [],
    [data?.results],
  );

  const handleThemePress = useCallback(
    (chapterTheme: ChapterTheme) => {
      if (!chapterTheme.hasAccess) {
        modalService.open();
        return;
      }

      if (isCertificate) {
        if (!chapterTheme.testId) {
          alertService.open({
            type: "warning",
            title: "Test tayyor emas",
            description:
              "Test hali yuklanmagan. Tayyor bo‘lgach, siz uni boshlashingiz mumkin.",
            showCancel: false,
            okText: "Yopish",
          });
          return;
        }

        const openExam = (testMode: "timed" | "untimed") =>
          navigation.navigate("QuizScreenSertificate", {
            testId: chapterTheme.testId,
            mavzu: `${chapterTheme.ordinalNumber}-MS imtihoni`,
            testMode,
          });

        alertService.open({
          type: "default",
          art: "clock",
          title: "Imtihon rejimini tanlang",
          description: "Testni qanday ishlamoqchisiz?",
          cancelText: "Bekor qilish",
          secondaryText: "Vaqtga qo‘ymasdan",
          okText: "Vaqtga qo‘yib",
          onSecondary: () => openExam("untimed"),
          onOk: () => openExam("timed"),
        });
        return;
      }

      navigation.navigate("LessonDetail", {
        themeId: chapterTheme.id,
        percent: chapterTheme.percent,
        themeOrdinalNumber: chapterTheme.ordinalNumber,
        themeName: chapterTheme.name,
      });
    },
    [isCertificate, navigation],
  );

  const handleMockTestPress = useCallback(
    (chapter: MockTestChapter) => {
      if (!chapter.hasAccess) {
        modalService.open();
        return;
      }

      navigation.navigate("MockQuizScreen", {
        mockTestId: chapter.mockTestId,
        mockTestName: chapter.mockTestName || chapter.name,
        subjectId: chapter.subjectId,
      });
    },
    [navigation],
  );

  const renderSectionHeader = useCallback(
    ({ section }: { section: SubjectSection }) =>
      section.isMockTest ? null : (
        <AppText
          accessibilityRole="header"
          size={19}
          weight="bold"
          color="heading"
          style={styles.sectionTitle}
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
      item: SubjectListItem;
      index: number;
      section: SubjectSection;
    }) => (
      // Later chapters mount while the list flies, so they skip the entrance.
      <Appear
        index={section === sections[0] ? index : Infinity}
        style={styles.item}
      >
        {isMockTestChapter(item) ? (
          <MockTestCard
            chapter={item}
            onPress={() => handleMockTestPress(item)}
          />
        ) : (
          <LessonRow
            accent={look.accent}
            number={item.ordinalNumber}
            label={
              isCertificate
                ? (item.content ?? `${item.ordinalNumber}-MS imtihon`)
                : `${item.ordinalNumber}-mavzu`
            }
            title={item.name}
            percent={item.percent}
            locked={!item.hasAccess}
            onPress={() => handleThemePress(item)}
          />
        )}
      </Appear>
    ),
    [
      handleMockTestPress,
      handleThemePress,
      isCertificate,
      look.accent,
      sections,
    ],
  );

  let content: React.ReactNode;
  if (isLoading) {
    content = (
      <HeroFill>
        <ListSkeleton />
      </HeroFill>
    );
  } else if (isError) {
    content = (
      <HeroFill>
        <ErrorData refetch={refetch} />
      </HeroFill>
    );
  } else if (sections.length === 0) {
    content = (
      <HeroFill>
        <EmptyData
          title="Darslar hali qo‘shilmagan"
          description="Bu bo‘limga mavzular qo‘shilishi bilan shu yerda ko‘rinadi."
        />
      </HeroFill>
    );
  } else {
    content = (
      <HeroSectionList
        sections={sections}
        keyExtractor={keyExtractor}
        renderSectionHeader={renderSectionHeader}
        renderItem={renderItem}
        stickySectionHeadersEnabled={false}
        initialNumToRender={10}
        maxToRenderPerBatch={4}
        // Subjects have under a hundred light rows. They are all prepared in
        // small batches while the screen is idle, so a fling mounts nothing.
        windowSize={41}
        contentContainerStyle={contentStyle}
      />
    );
  }

  return (
    <CollapsibleScreen
      accent={look.accent}
      compactTitle={subjectName}
      compactDetail={<SubjectProgress percent={percent} />}
      right={
        <GlassButton
          icon="bookmark"
          iconSize={19}
          accessibilityLabel="Saqlanganlar"
          onPress={() => navigation.navigate("MainTabs", { screen: "Save" })}
        />
      }
      hero={<SubjectHero look={look} title={subjectName} percent={percent} />}
    >
      {content}
    </CollapsibleScreen>
  );
}

const styles = StyleSheet.create({
  sectionTitle: { marginHorizontal: s(4), marginBottom: s(12) },
  item: { marginBottom: s(11) },
});
