import { ChatMessage } from "@/src/types";
import { formatDayLabel } from "./formatDayLabel";

export interface ChatSection {
  date: string;
  data: ChatMessage[];
}

/** Newest first, grouped by day: the inverted list shows them bottom-up. */
export const buildChatSections = (
  data: ChatMessage[] | null | undefined,
): ChatSection[] => {
  const normalizedMessages = (data || [])
    .map((item) => ({
      ...item,
      createdAt:
        item.createdAt instanceof Date
          ? item.createdAt
          : new Date(item.createdAt as unknown as string),
    }))
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  const sections: ChatSection[] = [];
  normalizedMessages.forEach((msg) => {
    const dateKey = formatDayLabel(msg.createdAt);
    const lastSection = sections[sections.length - 1];
    if (!lastSection || lastSection.date !== dateKey) {
      sections.push({ date: dateKey, data: [msg] });
      return;
    }
    lastSection.data.push(msg);
  });

  return sections;
};

/** The oldest unread message of the other side, where the "unread" line goes. */
export const findUnreadMarker = (
  sections: ChatSection[],
  ownSender: ChatMessage["senderType"],
) => {
  for (let si = 0; si < sections.length; si++) {
    const section = sections[si];
    for (let ii = section.data.length - 1; ii >= 0; ii--) {
      const item = section.data[ii];
      if (item.senderType !== ownSender && !item.isRead) {
        return { messageId: item.id, sectionIndex: si, itemIndex: ii };
      }
    }
  }
  return null;
};
