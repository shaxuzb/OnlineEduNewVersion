import {
  InfiniteData,
  keepPreviousData,
  useInfiniteQuery,
} from "@tanstack/react-query";
import { chatKeys } from "@/src/hooks/useChat";
import { adminChatService } from "@/src/services/chat/adminChatService";
import {
  ChatThreadsPage,
  getNextThreadsPage,
  listThreads,
} from "@/src/services/chat/adminChatUtils";
import { adminUserService } from "../services/adminUserService";
import type { AdminUserPage, AdminUserSummary } from "../types";

export const useChatThreads = () =>
  useInfiniteQuery({
    queryKey: chatKeys.threads,
    queryFn: ({ pageParam }) => adminChatService.getThreads(pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage: ChatThreadsPage, pages) =>
      getNextThreadsPage(lastPage, pages),
    select: listThreads,
  });

const listUsers = (
  data: InfiniteData<AdminUserPage, number>,
): AdminUserSummary[] => [
  ...new Map(
    data.pages.flatMap((page) => page.results).map((user) => [user.id, user]),
  ).values(),
];

/** Any student by name, phone or login, also those who never wrote. */
export const useUserSearch = (search: string) =>
  useInfiniteQuery({
    queryKey: ["admin", "user-search", search],
    queryFn: ({ pageParam }) => adminUserService.search(search, pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage: AdminUserPage, pages) => {
      const loaded = pages.reduce((sum, page) => sum + page.results.length, 0);
      return lastPage.results.length > 0 && loaded < lastPage.count
        ? pages.length + 1
        : undefined;
    },
    select: listUsers,
    enabled: search.length > 0,
    placeholderData: keepPreviousData,
  });
