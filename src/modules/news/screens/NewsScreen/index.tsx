import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useCallback, useEffect } from "react";
import { FlatList, ListRenderItemInfo, RefreshControl } from "react-native";
import EmptyState from "@/src/components/feedback/EmptyState";
import ErrorData from "@/src/components/feedback/ErrorData";
import { Screen, useSheetContentStyle } from "@/src/components/layout";
import Appear from "@/src/components/ui/Appear";
import GlassButton from "@/src/components/ui/GlassButton";
import ListSkeleton from "@/src/components/ui/ListSkeleton";
import { RootStackParamList } from "@/src/navigation/rootTypes";
import { usePalette } from "@/src/theme";
import { NewsItem } from "@/src/types";
import { useNews } from "../../hooks/useNews";
import { NewsCard } from "./components/NewsCard";

type Props = NativeStackScreenProps<RootStackParamList, "News">;

export default function NewsScreen({ navigation }: Props) {
  const palette = usePalette();
  const contentStyle = useSheetContentStyle(12);
  const { data, isLoading, isFetching, refetch, error } = useNews();

  const keyExtractor = useCallback((item: NewsItem) => String(item.id), []);
  const renderItem = useCallback(
    ({ item, index }: ListRenderItemInfo<NewsItem>) => (
      <Appear index={index}>
        <NewsCard item={item} />
      </Appear>
    ),
    [],
  );

  useEffect(() => {
    navigation.setOptions({ freezeOnBlur: true });
  }, [navigation]);

  return (
    <Screen
      title="Yangiliklar"
      right={
        <GlassButton
          icon="refresh"
          iconSize={20}
          accessibilityLabel="Yangilash"
          onPress={() => refetch()}
        />
      }
    >
      {isLoading ? (
        <ListSkeleton rows={4} rowHeight={120} />
      ) : error ? (
        <ErrorData refetch={refetch} />
      ) : (
        <FlatList
          data={data?.items ?? []}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          contentContainerStyle={contentStyle}
          showsVerticalScrollIndicator={false}
          initialNumToRender={8}
          maxToRenderPerBatch={8}
          windowSize={7}
          removeClippedSubviews
          refreshControl={
            <RefreshControl
              refreshing={isFetching}
              onRefresh={refetch}
              tintColor={palette.primary}
              colors={[palette.primary]}
            />
          }
          ListEmptyComponent={
            <EmptyState
              art="bell"
              title="Yangiliklar yo‘q"
              description="Yangi dars yoki test chiqsa, shu yerda ko‘rasiz."
            />
          }
        />
      )}
    </Screen>
  );
}
