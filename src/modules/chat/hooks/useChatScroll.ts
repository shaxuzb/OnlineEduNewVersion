import { useCallback, useEffect, useRef, useState } from "react";
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  SectionList,
} from "react-native";
import { ChatMessage } from "@/src/types";
import { ChatSection, findUnreadMarker } from "../utils/chatSections";

/**
 * Where the inverted chat list sits: first at the unread line (or the newest
 * message), then following new messages while the student is at the bottom.
 */
export const useChatScroll = (
  messageSections: ChatSection[],
  unreadMarker: ReturnType<typeof findUnreadMarker>,
  totalMessages: number,
) => {
  const sectionListRef = useRef<SectionList<ChatMessage, ChatSection>>(null);
  const isAtBottomRef = useRef(true);
  const previousMessageCountRef = useRef(0);
  const initialPositionHandledRef = useRef(false);
  const showScrollToBottomRef = useRef(false);
  const [showScrollToBottom, setShowScrollToBottom] = useState(false);

  const scrollToLatest = useCallback(
    (animated = true) => {
      if (!messageSections.length || !messageSections[0]?.data.length) return;
      sectionListRef.current?.scrollToLocation({
        sectionIndex: 0,
        itemIndex: 0,
        animated,
        viewOffset: 0,
      });
    },
    [messageSections],
  );

  const scrollToBottom = useCallback(() => {
    scrollToLatest(true);
    showScrollToBottomRef.current = false;
    setShowScrollToBottom(false);
  }, [scrollToLatest]);

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const { contentOffset } = event.nativeEvent;
      const isScrolledUp = contentOffset.y > 50;
      isAtBottomRef.current = !isScrolledUp;
      if (showScrollToBottomRef.current !== isScrolledUp) {
        showScrollToBottomRef.current = isScrolledUp;
        setShowScrollToBottom(isScrolledUp);
      }
    },
    [],
  );

  useEffect(() => {
    if (!totalMessages) {
      previousMessageCountRef.current = 0;
      initialPositionHandledRef.current = false;
      return;
    }

    if (!initialPositionHandledRef.current) {
      initialPositionHandledRef.current = true;

      if (unreadMarker) {
        isAtBottomRef.current = false;
        showScrollToBottomRef.current = true;
        setShowScrollToBottom(true);
        requestAnimationFrame(() => {
          sectionListRef.current?.scrollToLocation({
            sectionIndex: unreadMarker.sectionIndex,
            itemIndex: unreadMarker.itemIndex,
            animated: false,
            viewPosition: 0.2,
          });
        });
      } else {
        isAtBottomRef.current = true;
        showScrollToBottomRef.current = false;
        requestAnimationFrame(() => scrollToLatest(false));
      }

      previousMessageCountRef.current = totalMessages;
      return;
    }

    const prevCount = previousMessageCountRef.current;
    if (totalMessages > prevCount && isAtBottomRef.current) {
      requestAnimationFrame(() => scrollToLatest(false));
    }
    previousMessageCountRef.current = totalMessages;
  }, [totalMessages, unreadMarker, scrollToLatest]);

  const onScrollToIndexFailed = useCallback(() => {
    requestAnimationFrame(() => {
      if (unreadMarker && !isAtBottomRef.current) {
        sectionListRef.current?.scrollToLocation({
          sectionIndex: unreadMarker.sectionIndex,
          itemIndex: unreadMarker.itemIndex,
          animated: false,
          viewPosition: 0.2,
        });
        return;
      }
      scrollToLatest(false);
    });
  }, [scrollToLatest, unreadMarker]);

  return {
    sectionListRef,
    isAtBottomRef,
    showScrollToBottom,
    scrollToLatest,
    scrollToBottom,
    handleScroll,
    onScrollToIndexFailed,
  };
};
