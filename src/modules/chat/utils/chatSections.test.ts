/// <reference types="jest" />

import { ChatMessage } from "@/src/types";
import { buildChatSections, findUnreadMarker } from "./chatSections";

const message = (
  id: number,
  senderType: 0 | 1,
  isRead: boolean,
): ChatMessage => ({
  id,
  text: String(id),
  senderType,
  createdAt: new Date(2026, 0, 1, 10, id),
  isRead,
  isSent: senderType === 0,
});

describe("unread marker", () => {
  const sections = buildChatSections([
    message(1, 0, false),
    message(2, 1, false),
    message(3, 0, false),
  ]);

  it("marks what the other side wrote, for each viewer", () => {
    expect(findUnreadMarker(sections, 0)?.messageId).toBe(2);
    expect(findUnreadMarker(sections, 1)?.messageId).toBe(1);
  });
});
