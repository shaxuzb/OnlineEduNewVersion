import React, { FC, memo, useMemo } from "react";
import { StyleSheet, View } from "react-native";
import AppText from "@/src/components/ui/AppText";
import GradientSurface from "@/src/components/ui/GradientSurface";
import Icon from "@/src/components/ui/Icon";
import { dropShadow, gloss, s, usePalette } from "@/src/theme";
import { ChatMessage } from "@/src/types";

interface MessageItemProps {
  msg: ChatMessage;
  /** Written by the person looking at the chat. */
  isOwn: boolean;
}

/** One chat bubble: blue on the right for your own, white on the left for the other side. */
const MessageItem: FC<MessageItemProps> = ({ msg, isOwn: isSent }) => {
  const palette = usePalette();
  const timeStr = useMemo(
    () =>
      msg.createdAt.toLocaleTimeString("uz-UZ", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    [msg.createdAt],
  );

  const content = (
    <>
      <AppText size={16} color={isSent ? "white" : "text"}>
        {msg.text}
      </AppText>
      <View style={styles.footer}>
        <AppText
          size={12.5}
          weight="semibold"
          color={isSent ? "rgba(255, 255, 255, 0.85)" : "muted"}
        >
          {timeStr}
        </AppText>
        {isSent ? (
          <Icon
            name="check"
            size={14}
            strokeWidth={2.8}
            color={msg.isRead ? "#9BF0C9" : "rgba(255, 255, 255, 0.7)"}
          />
        ) : null}
      </View>
    </>
  );

  return isSent ? (
    <GradientSurface
      colors={palette.buttons.primary.gradient}
      start={{ x: 0.3, y: 0 }}
      end={{ x: 0.7, y: 1 }}
      radius={SENT_SHAPE}
      shadow={`0px 8px 16px 0px ${palette.buttons.primary.glow}`}
      inset={gloss(0.4)}
      style={styles.sentOuter}
      contentStyle={styles.bubblePadding}
    >
      {content}
    </GradientSurface>
  ) : (
    <View
      style={[
        styles.bubble,
        styles.received,
        {
          backgroundColor: palette.card,
          ...dropShadow(palette.shadow, 8, 18),
        },
      ]}
    >
      {content}
    </View>
  );
};

const SENT_SHAPE = { borderRadius: s(24), borderBottomRightRadius: s(8) };

const styles = StyleSheet.create({
  bubble: {
    maxWidth: "78%",
    paddingTop: s(12),
    paddingBottom: s(9),
    paddingHorizontal: s(16),
    borderRadius: s(24),
    marginVertical: s(6),
  },
  sentOuter: { maxWidth: "78%", marginVertical: s(6), alignSelf: "flex-end" },
  bubblePadding: {
    paddingTop: s(12),
    paddingBottom: s(9),
    paddingHorizontal: s(16),
  },
  received: { alignSelf: "flex-start", borderBottomLeftRadius: s(8) },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: s(4),
    marginTop: s(2),
  },
});

const areEqual = (prev: MessageItemProps, next: MessageItemProps) =>
  prev.msg.id === next.msg.id &&
  prev.msg.text === next.msg.text &&
  prev.msg.isRead === next.msg.isRead &&
  prev.isOwn === next.isOwn &&
  prev.msg.createdAt?.getTime?.() === next.msg.createdAt?.getTime?.();

export default memo(MessageItem, areEqual);
