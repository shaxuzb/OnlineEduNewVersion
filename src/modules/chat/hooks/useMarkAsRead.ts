import { MutableRefObject, useCallback, useRef } from "react";
import { useReadMessage } from "@/src/hooks/useChat";
import type { ChatReader } from "@/src/services/chat/chatService";
import { ChatMessage } from "@/src/types";

/**
 * Marks the other side's messages as read once they are seen, one request at a time
 * and only for ids past the last one marked.
 */
export const useMarkAsRead = (
  userId: number | null | undefined,
  reader: ChatReader,
  canTrackReadRef: MutableRefObject<boolean>,
) => {
  const readMutation = useReadMessage(Number(userId), reader);
  const otherSide = reader === "Admin" ? 0 : 1;
  const markedUpToIdRef = useRef(0);
  const pendingReadUpToIdRef = useRef<number | null>(null);
  const isReadFlushInProgressRef = useRef(false);

  const flushPendingRead = useCallback(() => {
    if (!userId || isReadFlushInProgressRef.current) return;
    const pendingUpToId = pendingReadUpToIdRef.current;
    if (pendingUpToId == null || pendingUpToId <= markedUpToIdRef.current)
      return;

    pendingReadUpToIdRef.current = null;
    isReadFlushInProgressRef.current = true;

    readMutation.mutate(
      { upToMessageId: pendingUpToId },
      {
        onSuccess: () => {
          markedUpToIdRef.current = Math.max(
            markedUpToIdRef.current,
            pendingUpToId,
          );
        },
        onSettled: () => {
          isReadFlushInProgressRef.current = false;
          if (
            pendingReadUpToIdRef.current != null &&
            pendingReadUpToIdRef.current > markedUpToIdRef.current
          ) {
            flushPendingRead();
          }
        },
      },
    );
  }, [readMutation, userId]);

  const scheduleMarkAsRead = useCallback(
    (messageId: number) => {
      if (messageId <= markedUpToIdRef.current) return;
      pendingReadUpToIdRef.current = Math.max(
        pendingReadUpToIdRef.current ?? 0,
        messageId,
      );
      flushPendingRead();
    },
    [flushPendingRead],
  );

  const onViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: { item?: ChatMessage }[] }) => {
      if (!canTrackReadRef.current) return;
      viewableItems.forEach(({ item }) => {
        if (!item) return;
        if (!item.isRead && item.senderType === otherSide) {
          scheduleMarkAsRead(item.id);
        }
      });
    },
    [canTrackReadRef, otherSide, scheduleMarkAsRead],
  );

  return onViewableItemsChanged;
};
