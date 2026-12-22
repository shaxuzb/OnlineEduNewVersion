import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  View,
} from "react-native";
import EmptyState from "@/src/components/feedback/EmptyState";
import ErrorData from "@/src/components/feedback/ErrorData";
import { Screen, useSheetContentStyle } from "@/src/components/layout";
import ListSkeleton from "@/src/components/ui/ListSkeleton";
import { useChatUnread } from "@/src/hooks/useChat";
import type { RootStackParamList } from "@/src/navigation/rootTypes";
import type { ChatThread } from "@/src/services/chat/adminChatUtils";
import { GUTTER, s, usePalette } from "@/src/theme";
import PersonRow from "../../components/PersonRow";
import SearchBox from "../../components/SearchBox";
import { useChatThreads, useUserSearch } from "../../hooks/useAdminChats";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import type { AdminUserSummary } from "../../types";
import { formatThreadTime } from "../../utils/adminFormat";

type Props = NativeStackScreenProps<RootStackParamList, "AdminChats">;
type Row = ChatThread | AdminUserSummary;

const isThread = (row: Row): row is ChatThread => "threadId" in row;

const getKey = (row: Row) =>
  isThread(row) ? `thread-${row.threadId}` : `user-${row.id}`;

/** Every conversation, and a search over all students. */
export default function AdminChatsScreen({ navigation }: Props) {
  const palette = usePalette();
  const contentStyle = useSheetContentStyle(10);
  const [query, setQuery] = useState("");
  const [isPulled, setIsPulled] = useState(false);
  const search = useDebouncedValue(query.trim());
  const isSearching = search.length > 0;

  const threads = useChatThreads();
  const users = useUserSearch(search);
  const { data: unread } = useChatUnread();
  const list = isSearching ? users : threads;
  const rows: Row[] = list.data ?? [];

  const openChat = useCallback(
    (userId: number, userName: string) =>
      navigation.navigate("AdminChat", { userId, userName }),
    [navigation],
  );

  const refresh = async () => {
    setIsPulled(true);
    await list.refetch();
    setIsPulled(false);
  };

  const loadMore = () => {
    if (list.hasNextPage && !list.isFetching) void list.fetchNextPage();
  };

  const renderItem = useCallback(
    ({ item }: { item: Row }) =>
      isThread(item) ? (
        <PersonRow
          userId={item.userId}
          name={item.userName || "Foydalanuvchi"}
          detail={item.lastSnippet || "Xabar yo‘q"}
          note={formatThreadTime(item.lastMessageAt)}
          unread={item.unreadForAdmin}
          onPress={openChat}
        />
      ) : (
        <PersonRow
          userId={item.id}
          name={item.fullName || item.userName || "Foydalanuvchi"}
          detail={item.phoneNumber || item.userName || ""}
          note={item.currentTariffText ?? undefined}
          onPress={openChat}
        />
      ),
    [openChat],
  );

  const unreadCount = unread?.totalUnreadMessages ?? 0;

  return (
    <Screen
      title="Suhbatlar"
      subtitle={
        unreadCount > 0
          ? `${unreadCount} ta o‘qilmagan xabar`
          : "Hammasi o‘qilgan"
      }
    >
      <View style={styles.search}>
        <SearchBox
          value={query}
          onChangeText={setQuery}
          placeholder="Ism yoki telefon raqam"
        />
      </View>
      {list.isLoading ? (
        <ListSkeleton rows={7} rowHeight={76} />
      ) : list.isError && rows.length === 0 ? (
        <ErrorData refetch={list.refetch} />
      ) : (
        <FlatList
          data={rows}
          keyExtractor={getKey}
          renderItem={renderItem}
          contentContainerStyle={contentStyle}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          onEndReached={loadMore}
          onEndReachedThreshold={0.4}
          refreshControl={
            <RefreshControl
              refreshing={isPulled}
              onRefresh={refresh}
              tintColor={palette.primary}
              colors={[palette.primary]}
            />
          }
          ListEmptyComponent={
            isSearching ? (
              <EmptyState
                art="user"
                title="Hech kim topilmadi"
                description="Ism yoki raqamni boshqacha yozib ko‘ring."
              />
            ) : (
              <EmptyState
                art="chat"
                title="Hali suhbat yo‘q"
                description="O‘quvchi yozganda suhbat shu yerda ko‘rinadi."
              />
            )
          }
          ListFooterComponent={
            list.isFetchingNextPage ? (
              <ActivityIndicator color={palette.primary} />
            ) : null
          }
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  search: { paddingHorizontal: GUTTER, paddingTop: s(18) },
});
