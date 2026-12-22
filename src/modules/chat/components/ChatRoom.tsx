import { useFocusEffect } from "@react-navigation/native";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  InteractionManager,
  Platform,
  Pressable,
  SectionList,
  View,
} from "react-native";
import {
  KeyboardGestureArea,
  useReanimatedKeyboardAnimation,
} from "react-native-keyboard-controller";
import Animated, {
  FadeIn,
  FadeOut,
  useAnimatedStyle,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import ErrorData from "@/src/components/feedback/ErrorData";
import AppText from "@/src/components/ui/AppText";
import Icon from "@/src/components/ui/Icon";
import ListSkeleton from "@/src/components/ui/ListSkeleton";
import { useChat, useSendMessage } from "@/src/hooks/useChat";
import { setChatScreenVisible } from "@/src/services/chat/chatPresenceService";
import type { ChatReader } from "@/src/services/chat/chatService";
import { s, shadow, usePalette } from "@/src/theme";
import { ChatMessage } from "@/src/types";
import { useChatScroll } from "../hooks/useChatScroll";
import { useMarkAsRead } from "../hooks/useMarkAsRead";
import {
  buildChatSections,
  ChatSection,
  findUnreadMarker,
} from "../utils/chatSections";
import { styles } from "./chatRoomStyles";
import MessageInput from "./MessageInput";
import MessageItem from "./MessageItem";

const CHAT_INPUT_ID = "chat-message-input";

type ChatRoomProps = {
  /** The student whose conversation it is. */
  userId: number;
  /** Who is looking: their own messages sit on the right. */
  viewer: ChatReader;
};

/** Messages of one conversation with the composer under them. */
export default function ChatRoom({ userId, viewer }: ChatRoomProps) {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const ownSender = viewer === "Admin" ? 1 : 0;
  const [message, setMessage] = useState("");
  const [isInteractionReady, setIsInteractionReady] = useState(false);

  const canTrackReadRef = useRef(false);

  // The composer follows the keyboard frame by frame (native-driven on both
  // platforms). The chat area reaches the bottom of the screen, so the
  // keyboard height can be used as is: no layout measuring, no offsets.
  const { height: keyboardHeight } = useReanimatedKeyboardAnimation();
  // Plain numbers only: the worklet runs on the UI thread, where JS helpers
  // such as `s()` do not exist.
  const restingPadding = Math.max(insets.bottom, s(12));
  const keyboardGap = s(8);
  const composerAnimatedStyle = useAnimatedStyle(() => ({
    paddingBottom: Math.max(
      restingPadding,
      -keyboardHeight.value + keyboardGap,
    ),
  }));

  const handleChangeInput = useCallback((e: string) => {
    setMessage(e);
  }, []);

  const mutation = useSendMessage(viewer);
  const { data = [], isLoading, isError, refetch } = useChat(userId);
  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 50 }).current;

  useFocusEffect(
    useCallback(() => {
      setChatScreenVisible(userId, true);
      return () => setChatScreenVisible(userId, false);
    }, [userId]),
  );

  const messageSections = useMemo(
    () => (isInteractionReady ? buildChatSections(data) : []),
    [data, isInteractionReady],
  );
  const unreadMarker = useMemo(
    () => findUnreadMarker(messageSections, ownSender),
    [messageSections, ownSender],
  );
  const unreadMarkerMessageId = unreadMarker?.messageId;

  const totalMessages = useMemo(
    () => messageSections.reduce((sum, s) => sum + s.data.length, 0),
    [messageSections],
  );

  const onViewableItemsChanged = useMarkAsRead(userId, viewer, canTrackReadRef);
  const {
    sectionListRef,
    isAtBottomRef,
    showScrollToBottom,
    scrollToBottom,
    handleScroll,
    onScrollToIndexFailed,
  } = useChatScroll(messageSections, unreadMarker, totalMessages);

  const sendMessage = useCallback(() => {
    const text = message.trim();
    // A second tap while the message is on its way would send it twice.
    if (!text || mutation.isPending) return;
    mutation.mutate(
      { userId, text },
      {
        onError: () =>
          Toast.show({
            type: "error",
            text1: "Xabar yuborilmadi",
            text2: "Internetni tekshirib, qayta urinib ko‘ring.",
          }),
        onSuccess: () => {
          // Keeps what was typed while the message was being sent.
          setMessage((current) => (current.trim() === text ? "" : current));
          // Your own message is always shown, wherever the list was.
          isAtBottomRef.current = true;
          requestAnimationFrame(scrollToBottom);
        },
      },
    );
  }, [isAtBottomRef, message, mutation, scrollToBottom, userId]);

  const keyExtractor = useCallback((item: ChatMessage) => String(item.id), []);

  const renderItem = useCallback(
    ({ item }: { item: ChatMessage }) => (
      // One view: an inverted list lays the children of a row out bottom-up.
      <View>
        {unreadMarkerMessageId === item.id && (
          <View style={styles.unread}>
            <View
              style={[styles.unreadLine, { backgroundColor: palette.primary }]}
            />
            <AppText size={12.5} weight="bold" color={palette.primary}>
              O‘qilmagan xabarlar
            </AppText>
            <View
              style={[styles.unreadLine, { backgroundColor: palette.primary }]}
            />
          </View>
        )}
        <MessageItem msg={item} isOwn={item.senderType === ownSender} />
      </View>
    ),
    [ownSender, palette.primary, unreadMarkerMessageId],
  );

  // The list is inverted, so a section's footer sits above its messages.
  const renderSectionFooter = useCallback(
    ({ section }: { section: ChatSection }) => (
      <View style={[styles.day, { backgroundColor: palette.inset }]}>
        <AppText size={13} weight="semibold" color="muted">
          {section.date}
        </AppText>
      </View>
    ),
    [palette.inset],
  );

  useEffect(() => {
    canTrackReadRef.current = false;
    const task = InteractionManager.runAfterInteractions(() => {
      setIsInteractionReady(true);
      canTrackReadRef.current = true;
    });
    return () => {
      setIsInteractionReady(false);
      canTrackReadRef.current = false;
      task.cancel();
    };
  }, []);

  return (
    <View style={styles.flex}>
      {/* Fills the space above the composer even while loading, so the
            composer is pinned to the bottom from the first frame. */}
      <KeyboardGestureArea
        style={styles.flex}
        interpolator="ios"
        offset={s(70)}
        textInputNativeID={CHAT_INPUT_ID}
      >
        {/* On iOS the gesture area renders no view of its own. */}
        <View style={styles.flex}>
          {isLoading ? (
            <ListSkeleton rows={5} rowHeight={64} />
          ) : isError && !data?.length ? (
            <ErrorData refetch={refetch} />
          ) : (
            <SectionList
              ref={sectionListRef}
              sections={messageSections}
              keyExtractor={keyExtractor}
              renderItem={renderItem}
              renderSectionFooter={renderSectionFooter}
              style={styles.flex}
              contentContainerStyle={styles.list}
              onScroll={handleScroll}
              scrollEventThrottle={16}
              showsVerticalScrollIndicator={false}
              inverted
              stickySectionHeadersEnabled={false}
              onViewableItemsChanged={onViewableItemsChanged}
              viewabilityConfig={viewabilityConfig}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="interactive"
              initialNumToRender={12}
              maxToRenderPerBatch={8}
              windowSize={7}
              updateCellsBatchingPeriod={40}
              removeClippedSubviews={Platform.OS === "android"}
              onScrollToIndexFailed={onScrollToIndexFailed}
            />
          )}

          {showScrollToBottom && (
            <Animated.View
              entering={FadeIn.duration(160)}
              exiting={FadeOut.duration(140)}
              style={styles.toBottom}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Oxirgi xabarlarga tushish"
                onPress={scrollToBottom}
                style={({ pressed }) => [
                  styles.toBottomButton,
                  {
                    backgroundColor: palette.card,
                    boxShadow: shadow(palette.shadow, 6, 14),
                  },
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.down}>
                  <Icon
                    name="chevronLeft"
                    size={20}
                    strokeWidth={2.6}
                    color={palette.primary}
                  />
                </View>
              </Pressable>
            </Animated.View>
          )}
        </View>
      </KeyboardGestureArea>

      <Animated.View style={[styles.composer, composerAnimatedStyle]}>
        <MessageInput
          nativeID={CHAT_INPUT_ID}
          handleChangeInput={handleChangeInput}
          message={message}
          sendMessage={sendMessage}
        />
      </Animated.View>
    </View>
  );
}
