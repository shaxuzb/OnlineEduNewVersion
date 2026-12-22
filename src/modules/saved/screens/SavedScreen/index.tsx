import { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import {
  CompositeNavigationProp,
  useNavigation,
} from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import React, { useCallback, useMemo } from "react";
import { FlatList, ListRenderItemInfo } from "react-native";
import EmptyState from "@/src/components/feedback/EmptyState";
import { Screen, useSheetContentStyle } from "@/src/components/layout";
import Appear from "@/src/components/ui/Appear";
import ListSkeleton from "@/src/components/ui/ListSkeleton";
import { useBookmark } from "@/src/context/BookmarkContext";
import { MainTabParamList } from "@/src/navigation/mainTabTypes";
import { RootStackParamList } from "@/src/navigation/rootTypes";
import { BookmarkedLesson } from "@/src/types";
import { BookmarkRow } from "./components/BookmarkRow";

type SaveNavigation = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, "Save">,
  NativeStackNavigationProp<RootStackParamList>
>;

export default function SaveScreen() {
  const navigation = useNavigation<SaveNavigation>();
  const contentStyle = useSheetContentStyle(13);
  const {
    bookmarkedLessons,
    getBookmarksByCategory,
    isLoading,
    removeBookmark,
  } = useBookmark();

  // Grouped by course, in the order the lessons go inside each course.
  const lessons = useMemo(() => {
    const categorized = getBookmarksByCategory();
    return Object.keys(categorized).flatMap((categoryName) =>
      [...categorized[categoryName]].sort((a, b) => a.id - b.id),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookmarkedLessons]);

  const handleLessonPress = useCallback(
    (lesson: BookmarkedLesson) => {
      navigation.navigate("LessonDetail", {
        themeId: lesson.id,
        themeOrdinalNumber: lesson.mavzu.split("-")[0],
        themeName: lesson.title,
      });
    },
    [navigation],
  );

  const handleRemoveBookmark = useCallback(
    (lesson: BookmarkedLesson) => {
      void removeBookmark(lesson.id, lesson.courseType);
    },
    [removeBookmark],
  );

  const keyExtractor = useCallback(
    (item: BookmarkedLesson) => `${item.id}-${item.courseType}`,
    [],
  );

  const renderItem = useCallback(
    ({ item, index }: ListRenderItemInfo<BookmarkedLesson>) => (
      <Appear index={index}>
        <BookmarkRow
          lesson={item}
          onPress={handleLessonPress}
          onRemove={handleRemoveBookmark}
        />
      </Appear>
    ),
    [handleLessonPress, handleRemoveBookmark],
  );

  return (
    <Screen title="Saqlanganlar" back="none">
      {isLoading ? (
        <ListSkeleton rows={4} rowHeight={96} />
      ) : lessons.length === 0 ? (
        <EmptyState
          art="bookmark"
          title="Saqlangan darslar yo‘q"
          description="Darsni keyin ko‘rish uchun uning sahifasidagi belgini bosing."
        />
      ) : (
        <FlatList
          data={lessons}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          contentContainerStyle={contentStyle}
          showsVerticalScrollIndicator={false}
          initialNumToRender={8}
          maxToRenderPerBatch={8}
          windowSize={7}
          removeClippedSubviews
        />
      )}
    </Screen>
  );
}
