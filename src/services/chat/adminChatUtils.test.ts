/// <reference types="jest" />

import {
  applyMessageToThreads,
  applyUnreadToThreads,
  ChatThread,
  ChatThreadsCache,
  getNextThreadsPage,
  listThreads,
  markThreadRead,
  normalizeThreadsPage,
} from "./adminChatUtils";
import { normalizeIncomingMessage } from "./chatRealtimeUtils";

const thread = (threadId: number, lastMessageAt: string): ChatThread => ({
  threadId,
  userId: threadId * 10,
  userName: `User ${threadId}`,
  unreadForAdmin: 1,
  lastMessageAt,
  lastSnippet: "old",
});

const cache = (...pages: ChatThread[][]): ChatThreadsCache => ({
  pages: pages.map((items) => ({ items, total: 3 })),
  pageParams: pages.map((_, index) => index + 1),
});

const first = thread(1, "2026-12-20T10:00:00Z");
const second = thread(2, "2026-12-21T10:00:00Z");

describe("admin chat threads", () => {
  it("reads a page and drops rows without a student", () => {
    const page = normalizeThreadsPage({
      items: [{ threadId: 1, userId: "10", userName: null }, { threadId: 2 }],
      total: 45,
    });
    expect(page.total).toBe(45);
    expect(page.items).toEqual([
      {
        threadId: 1,
        userId: 10,
        userName: "",
        unreadForAdmin: 0,
        lastMessageAt: null,
        lastSnippet: "",
      },
    ]);
    expect(normalizeThreadsPage(null)).toEqual({ items: [], total: 0 });
  });

  it("asks for pages until all threads are loaded", () => {
    const page = { items: [first, second], total: 3 };
    expect(getNextThreadsPage(page, [page])).toBe(2);
    expect(getNextThreadsPage(page, [page, page])).toBeUndefined();
    expect(getNextThreadsPage({ items: [], total: 3 }, [])).toBeUndefined();
  });

  it("lists each thread once, the latest first", () => {
    expect(
      listThreads(cache([first, second], [first])).map((t) => t.threadId),
    ).toEqual([2, 1]);
  });

  it("moves a thread up when its student writes", () => {
    const event = normalizeIncomingMessage({
      threadId: 1,
      userId: 10,
      message: {
        id: 5,
        text: "Savol",
        senderType: 0,
        createdAt: "2026-12-22T10:00:00Z",
      },
    });
    expect(event?.userId).toBe(10);
    const [top] = listThreads(
      applyMessageToThreads(cache([first, second]), event!),
    );
    expect(top).toMatchObject({ threadId: 1, lastSnippet: "Savol" });
  });

  it("follows the server's unread counts and clears a read thread", () => {
    const unread = applyUnreadToThreads(cache([first, second]), {
      unreadThreadsCount: 1,
      totalUnreadMessages: 4,
      threads: [{ threadId: "2", unreadCount: 4 }],
    });
    expect(listThreads(unread).map((t) => t.unreadForAdmin)).toEqual([4, 0]);
    expect(
      listThreads(markThreadRead(unread, 20)).map((t) => t.unreadForAdmin),
    ).toEqual([0, 0]);
    expect(markThreadRead(undefined, 20)).toBeUndefined();
  });
});
