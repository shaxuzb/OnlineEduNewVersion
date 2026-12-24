import React, { FC, memo, useRef } from "react";
import { Platform, Pressable, StyleSheet, TextInput, View } from "react-native";
import GradientSurface from "@/src/components/ui/GradientSurface";
import Icon from "@/src/components/ui/Icon";
import { font, s, usePalette } from "@/src/theme";
import { liteShadow } from "@/src/utils/devicePerformance";

interface MessageInputProps {
  message: string;
  handleChangeInput: (text: string) => void;
  sendMessage: () => void;
  /** Links the field to the keyboard gesture area of the chat. */
  nativeID?: string;
  placeholder?: string;
}

/** Rounded field with the send button inside it. */
const MessageInput: FC<MessageInputProps> = ({
  handleChangeInput,
  message,
  sendMessage,
  nativeID,
  placeholder = "Xabar yozing…",
}) => {
  const palette = usePalette();
  const inputRef = useRef<TextInput>(null);
  const canSend = message.trim().length > 0;

  const handleSend = () => {
    if (!canSend) return;
    sendMessage();
    if (Platform.OS === "android") {
      inputRef.current?.focus();
    }
  };

  return (
    <View
      style={[
        styles.bar,
        {
          backgroundColor: palette.field,
          boxShadow: liteShadow(`0px 10px 24px 0px ${palette.shadow}`),
        },
      ]}
    >
      <TextInput
        ref={inputRef}
        nativeID={nativeID}
        style={[styles.input, { color: palette.text }]}
        placeholder={placeholder}
        placeholderTextColor={palette.placeholder}
        value={message}
        onChangeText={handleChangeInput}
        multiline
        maxLength={1000}
        returnKeyType="default"
        submitBehavior="newline"
        textAlignVertical="center"
        maxFontSizeMultiplier={1.2}
        accessibilityLabel="Xabar maydoni"
      />
      <Pressable
        onPress={handleSend}
        disabled={!canSend}
        accessibilityLabel="Yuborish"
        accessibilityRole="button"
        accessibilityState={{ disabled: !canSend }}
        hitSlop={8}
        style={({ pressed }) => [
          !canSend && styles.idle,
          pressed && styles.pressed,
        ]}
      >
        <GradientSurface
          colors={palette.buttons.primary.gradient}
          radius={s(23)}
          shadow={`0px 6px 12px 0px ${palette.buttons.primary.glow}`}
          contentStyle={styles.send}
        >
          <Icon name="send" size={21} color="#FFFFFF" />
        </GradientSurface>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  bar: {
    minHeight: s(58),
    borderRadius: s(29),
    paddingLeft: s(20),
    paddingRight: s(6),
    paddingVertical: s(6),
    flexDirection: "row",
    alignItems: "flex-end",
    gap: s(8),
  },
  input: {
    flex: 1,
    minHeight: s(46),
    maxHeight: s(120),
    paddingTop: s(12),
    paddingBottom: s(12),
    fontFamily: font.medium,
    fontSize: s(16),
  },
  send: {
    width: s(46),
    height: s(46),
    borderRadius: s(23),
    alignItems: "center",
    justifyContent: "center",
  },
  idle: { opacity: 0.45 },
  pressed: { transform: [{ scale: 0.92 }] },
});

export default memo(MessageInput);
