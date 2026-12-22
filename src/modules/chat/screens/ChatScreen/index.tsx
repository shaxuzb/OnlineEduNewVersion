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
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Screen } from "@/src/components/layout";
import AppText from "@/src/components/ui/AppText";
import Art from "@/src/components/ui/Art";
import Floating from "@/src/components/ui/Floating";
import Icon from "@/src/components/ui/Icon";
import ListSkeleton from "@/src/components/ui/ListSkeleton";
import { useChat, useSendMessage } from "@/src/hooks/useChat";
import { useCurrentUserId } from "@/src/hooks/useQuiz";
import { setChatScreenVisible } from "@/src/services/chat/chatPresenceService";
import { s, shadow, usePalette } from "@/src/theme";
import { ChatMessage } from "@/src/types";
import MessageInput from "../../components/MessageInput";
import MessageItem from "../../components/MessageItem";
import { styles } from "./styles";
import { useChatScroll } from "../../hooks/useChatScroll";
import { useMarkAsRead } from "../../hooks/useMarkAsRead";
import {
  buildChatSections,
  ChatSection,
  findUnreadMarker,
} from "../../utils/chatSections";

export default function ChatScreen({ navigation }: { navigation: any }) {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const userId = useCurrentUserId();
  const [message, setMessage] = useState("");
  const [isInteractionReady, setIsInteractionReady] = useState(false);

  const canTrackReadRef = useRef(false);

  const handleChangeInput = useCallback((e: string) => {
    setMessage(e);
  }, []);

  const mutation = useSendMessage();
  const { data = [], isLoading } = useChat(Number(userId));
  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 50 }).current;

  useFocusEffect(
    useCallback(() => {
      setChatScreenVisible(Number(userId), true);
      return () => setChatScreenVisible(Number(userId), false);
    }, [userId]),
  );

  const messageSections = useMemo(
    () => (isInteractionReady ? buildChatSections(data) : []),
    [data, isInteractionReady],
  );
  const unreadMarker = useMemo(
    () => findUnreadMarker(messageSections),
    [messageSections],
  );
  const unreadMarkerMessageId = unreadMarker?.messageId;

  const totalMessages = useMemo(
    () => messageSections.reduce((sum, s) => sum + s.data.length, 0),
    [messageSections],
  );

  const onViewableItemsChanged = useMarkAsRead(userId, canTrackReadRef);
  const {
    sectionListRef,
    isAtBottomRef,
    showScrollToBottom,
    scrollToLatest,
    scrollToBottom,
    handleScroll,
    onScrollToIndexFailed,
  } = useChatScroll(messageSections, unreadMarker, totalMessages);

  const sendMessage = useCallback(() => {
    if (!message.trim()) return;
    mutation.mutate(
      { userId: Number(userId), text: message.trim(), attachmentUrl: "" },
      {
        onSuccess: () => {
          setMessage("");
          if (isAtBottomRef.current) {
            requestAnimationFrame(() => scrollToLatest(false));
          }
        },
      },
    );
  }, [isAtBottomRef, message, mutation, scrollToLatest, userId]);

  const keyExtractor = useCallback((item: ChatMessage) => String(item.id), []);

  const renderItem = useCallback(
    ({ item }: { item: ChatMessage }) => (
      <>
        {unreadMarkerMessageId === item.id && (
          <View style={styles.unread}>
            <View
              style={[styles.unreadLine, { backgroundColor: palette.primary }]}
            />
            <AppText size={12.5} weight="bold" color="primary">
              O‘qilmagan xabarlar
            </AppText>
            <View
              style={[styles.unreadLine, { backgroundColor: palette.primary }]}
            />
          </View>
        )}
        <MessageItem msg={item} />
      </>
    ),
    [palette.primary, unreadMarkerMessageId],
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

  useEffect(() => {
    navigation.setOptions({ freezeOnBlur: true });
  }, [navigation]);

  return (
    <Screen
      title="Xabarlar"
      subtitle="Odatda 1 soatda javob beramiz"
      right={
        <Floating distance={4}>
          <Art name="chat" size={58} />
        </Floating>
      }
    >
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? -insets.bottom : 0}
      >
        {isLoading ? (
          <ListSkeleton rows={5} rowHeight={64} />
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
            initialNumToRender={10}
            maxToRenderPerBatch={8}
            windowSize={5}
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

        <View
          style={[
            styles.composer,
            { paddingBottom: Math.max(insets.bottom, s(12)) },
          ]}
        >
          <MessageInput
            handleChangeInput={handleChangeInput}
            message={message}
            sendMessage={sendMessage}
          />
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}
