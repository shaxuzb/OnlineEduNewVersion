import type { InfiniteData } from "@tanstack/react-query";
import type { ChatUnreadState, IncomingChatMessage } from "./chatRealtimeUtils";

/** One student's conversation in the admin's list. */
export interface ChatThread {
  threadId: number;
  userId: number;
  userName: string;
  unreadForAdmin: number;
  lastMessageAt: string | null;
  lastSnippet: string;
}

export interface ChatThreadsPage {
  items: ChatThread[];
  total: number;
}

export type ChatThreadsCache = InfiniteData<ChatThreadsPage, number>;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const toNumber = (value: unknown): number | null => {
  if (value === null || value === undefined || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const toText = (value: unknown) => (typeof value === "string" ? value : "");

export const normalizeThreadsPage = (payload: unknown): ChatThreadsPage => {
  const root = isRecord(payload) ? payload : {};
  const value = isRecord(root.data) ? root.data : root;
  const items = (Array.isArray(value.items) ? value.items : []).flatMap(
    (item: unknown): ChatThread[] => {
      if (!isRecord(item)) return [];
      const threadId = toNumber(item.threadId);
      const userId = toNumber(item.userId);
      if (threadId === null || userId === null) return [];
      return [
        {
          threadId,
          userId,
          userName: toText(item.userName),
          unreadForAdmin: toNumber(item.unreadForAdmin) ?? 0,
          lastMessageAt: toText(item.lastMessageAt) || null,
          lastSnippet: toText(item.lastSnippet),
        },
      ];
    },
  );
  return { items, total: toNumber(value.total) ?? items.length };
};

export const getNextThreadsPage = (
  lastPage: ChatThreadsPage,
  pages: ChatThreadsPage[],
): number | undefined => {
  const loaded = pages.reduce((sum, page) => sum + page.items.length, 0);
  return lastPage.items.length > 0 && loaded < lastPage.total
    ? pages.length + 1
    : undefined;
};

const lastActivity = (thread: ChatThread) =>
  (thread.lastMessageAt && Date.parse(thread.lastMessageAt)) || 0;

/** Every loaded conversation once, the most recent first. */
export const listThreads = (
  cache: ChatThreadsCache | undefined,
): ChatThread[] => {
  const unique = new Map<number, ChatThread>();
  cache?.pages.forEach((page) =>
    page.items.forEach((item) => {
      // Threads move between pages as messages come, so one may load twice.
      if (!unique.has(item.threadId)) unique.set(item.threadId, item);
    }),
  );
  return [...unique.values()].sort((a, b) => lastActivity(b) - lastActivity(a));
};

const mapThreads = (
  cache: ChatThreadsCache | undefined,
  update: (thread: ChatThread) => ChatThread,
): ChatThreadsCache | undefined =>
  cache && {
    ...cache,
    pages: cache.pages.map((page) => ({
      ...page,
      items: page.items.map(update),
    })),
  };

export const applyUnreadToThreads = (
  cache: ChatThreadsCache | undefined,
  unread: ChatUnreadState,
) => {
  const counts = new Map(
    unread.threads.map((thread) => [
      String(thread.threadId),
      thread.unreadCount,
    ]),
  );
  return mapThreads(cache, (thread) => ({
    ...thread,
    unreadForAdmin: counts.get(String(thread.threadId)) ?? 0,
  }));
};

export const applyMessageToThreads = (
  cache: ChatThreadsCache | undefined,
  { threadId, message }: IncomingChatMessage,
) =>
  mapThreads(cache, (thread) =>
    String(thread.threadId) === String(threadId)
      ? {
          ...thread,
          lastSnippet: message.text,
          lastMessageAt: message.createdAt.toISOString(),
        }
      : thread,
  );

export const markThreadRead = (
  cache: ChatThreadsCache | undefined,
  userId: number,
) =>
  mapThreads(cache, (thread) =>
    thread.userId === userId ? { ...thread, unreadForAdmin: 0 } : thread,
  );
