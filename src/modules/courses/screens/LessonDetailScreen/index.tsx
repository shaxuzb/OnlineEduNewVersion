import React, { useCallback, useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import Toast from "react-native-toast-message";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import EmptyModal from "@/src/components/feedback/EmptyModal";
import ErrorData from "@/src/components/feedback/ErrorData";
import { Screen, ScreenScroll } from "@/src/components/layout";
import { modalService } from "@/src/components/modals/modalService";
import Appear from "@/src/components/ui/Appear";
import AppText from "@/src/components/ui/AppText";
import GlassButton from "@/src/components/ui/GlassButton";
import ListSkeleton from "@/src/components/ui/ListSkeleton";
import ProgressBar from "@/src/components/ui/ProgressBar";
import { useBookmark } from "@/src/context/BookmarkContext";
import { RootStackParamList } from "@/src/navigation/rootTypes";
import { s, usePalette } from "@/src/theme";
import { BookmarkedLesson } from "@/src/types";
import LessonMaterialCard from "./components/LessonMaterialCard";
import LessonVideoCard from "./components/LessonVideoCard";
import { useThemeDetails } from "../../hooks/useThemeDetails";

type Props = NativeStackScreenProps<RootStackParamList, "LessonDetail">;

type EmptyModalState = { open: boolean; title: string; description: string };

const CLOSED_MODAL: EmptyModalState = {
  open: false,
  title: "",
  description: "",
};

export default function LessonDetailScreen({ navigation, route }: Props) {
  const palette = usePalette();
  const { themeId, themeName, themeOrdinalNumber, percent } = route.params;
  const {
    addBookmark,
    removeBookmark,
    isBookmarked: isLessonBookmarked,
  } = useBookmark();
  const [emptyModal, setEmptyModal] = useState(CLOSED_MODAL);
  const { data, isLoading, isError, refetch } = useThemeDetails(themeId);
  const featureCodes = useMemo(
    () => new Set((data?.features ?? []).map((item) => item.code)),
    [data?.features],
  );
  const hasLessonFeature = featureCodes.has("LESSON");
  const hasAbstractFeature = featureCodes.has("ABSTRACT");
  const hasTestFeature = featureCodes.has("TEST");

  const isBookmarked = isLessonBookmarked(data?.id ?? 0, "algebra");
  const handleBookmark = useCallback(async () => {
    try {
      if (isBookmarked) {
        await removeBookmark(data?.id ?? 0, "algebra");
        Toast.show({
          type: "success",
          text1: "Dars saqlashdan olib tashlandi!",
        });
      } else if (data) {
        const bookmarkData: BookmarkedLesson = {
          id: data.id,
          title: data.name,
          mavzu: `${data.ordinalNumber}-mavzu`,
          courseType: "algebra",
          courseName: data.subject,
          sectionTitle: `${data.ordinalNumber}-mavzu`,
          duration: "15:30",
          bookmarkedAt: new Date().toISOString(),
        };

        await addBookmark(bookmarkData);
        Toast.show({
          type: "success",
          text1: "Dars muvaffaqiyatli saqlandi!",
        });
      }
    } catch {
      Toast.show({
        type: "error",
        text1: "Darsni saqlashda xatolik yuz berdi!",
      });
    }
  }, [addBookmark, data, isBookmarked, removeBookmark]);

  const handlePlayVideo = useCallback(() => {
    if (!hasLessonFeature) {
      modalService.open();
      return;
    }

    if (!data?.video?.fileId) {
      setEmptyModal({
        open: true,
        title: "Video dars mavjud emas",
        description: "Ushbu mavzu uchun video dars hali yuklanmagan.",
      });
      return;
    }

    navigation.navigate("VideoPlayer", {
      lessonTitle: data.name,
      videoFileId: data.video.fileId,
      mavzu: `${data.ordinalNumber}-mavzu`,
    });
  }, [data, hasLessonFeature, navigation]);

  const handleThemeAbstract = useCallback(() => {
    if (!hasAbstractFeature) {
      modalService.open();
      return;
    }

    if (!data) {
      setEmptyModal({
        open: true,
        title: "Konspekt mavjud emas",
        description: "Mavzu ma'lumotlari hali yuklanmagan.",
      });
      return;
    }

    navigation.navigate("ThemeAbstract", {
      themeId: data.id,
      mavzu: `${data.ordinalNumber}-mavzu`,
    });
  }, [data, hasAbstractFeature, navigation]);

  const handleMashqlar = useCallback(() => {
    if (!hasTestFeature) {
      modalService.open();
      return;
    }

    if (!data?.testId) {
      setEmptyModal({
        open: true,
        title: "Testlar hali mavjud emas",
        description: "Bu mavzu bo‘yicha testlar hali joylanmagan.",
      });
      return;
    }

    navigation.navigate("QuizScreen", {
      testId: data.testId,
      percent,
      title: "Mashqlar",
      mavzu: `${data.ordinalNumber}-mavzu`,
    });
  }, [data, hasTestFeature, navigation, percent]);

  const closeEmptyModal = useCallback(() => setEmptyModal(CLOSED_MODAL), []);

  let content: React.ReactNode;
  if (isLoading) content = <ListSkeleton rows={4} rowHeight={88} />;
  else if (isError) content = <ErrorData refetch={() => void refetch()} />;
  else {
    content = (
      <ScreenScroll>
        <Appear>
          <AppText
            accessibilityRole="header"
            size={23}
            weight="bold"
            color="heading"
            style={styles.title}
          >
            {themeName}
          </AppText>
        </Appear>
        {percent === undefined ? null : (
          <Appear index={1} style={styles.progress}>
            <ProgressBar
              percent={percent}
              height={7}
              trackColor={palette.track}
              style={styles.bar}
            />
            <AppText size={14} weight="bold" color="link">
              {`${percent}% o‘tildi`}
            </AppText>
          </Appear>
        )}
        <Appear index={2}>
          <LessonVideoCard
            locked={!hasLessonFeature}
            onPress={handlePlayVideo}
          />
        </Appear>
        <Appear index={3}>
          <AppText
            accessibilityRole="header"
            size={19}
            weight="bold"
            color="heading"
            style={styles.sectionTitle}
          >
            Dars materiallari
          </AppText>
        </Appear>
        <Appear index={4}>
          <LessonMaterialCard
            art="notebook"
            title="Mavzu konspekti"
            subtitle="Qo‘lyozma konspekt"
            locked={!hasAbstractFeature}
            onPress={handleThemeAbstract}
          />
        </Appear>
        <Appear index={5}>
          <LessonMaterialCard
            art="test"
            title="Mashqlar"
            subtitle="IDS kitobidan testlar"
            locked={!hasTestFeature}
            onPress={handleMashqlar}
          />
        </Appear>
      </ScreenScroll>
    );
  }

  return (
    <Screen
      title={`${themeOrdinalNumber}-mavzu`}
      subtitle={data?.subject}
      right={
        data ? (
          <GlassButton
            icon={isBookmarked ? "bookmark" : "bookmarkOutline"}
            iconSize={19}
            accessibilityLabel={
              isBookmarked ? "Saqlanganlardan olib tashlash" : "Saqlash"
            }
            onPress={handleBookmark}
          />
        ) : null
      }
    >
      <View style={styles.body}>{content}</View>
      <EmptyModal
        visible={emptyModal.open}
        onBack={closeEmptyModal}
        title={emptyModal.title}
        description={emptyModal.description}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1 },
  title: { marginHorizontal: s(4), lineHeight: s(27) },
  progress: {
    flexDirection: "row",
    alignItems: "center",
    gap: s(10),
    marginHorizontal: s(4),
    marginBottom: s(4),
  },
  bar: { flex: 1 },
  sectionTitle: { marginHorizontal: s(4), marginTop: s(8) },
});
