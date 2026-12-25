import React, { memo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import AppText from "@/src/components/ui/AppText";
import Icon from "@/src/components/ui/Icon";
import { font, s, shadow, usePalette } from "@/src/theme";

type SpeechBubbleProps = {
  say: string;
  /** The word being said; -1 while the tutor is silent. */
  word: number;
  isOn: boolean;
  status: "ready" | "preparing" | "missing";
  onPress: () => void;
};

const labelOf = ({ word, isOn, status }: SpeechBubbleProps) => {
  if (!isOn) return "Ovozni yoqish";
  if (word >= 0) return "Gapiryapti";
  if (status === "ready") return "Eshitish";
  return status === "preparing" ? "Ovoz tayyorlanyapti…" : "Ovozsiz";
};

/** What the tutor says; the words light up as they are spoken. */
const SpeechBubble = (props: SpeechBubbleProps) => {
  const { say, word, isOn, status, onPress } = props;
  const palette = usePalette();
  const label = labelOf(props);
  const isTalking = word >= 0;
  const canPlay = !isOn || status === "ready";

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={say}
      accessibilityHint={label}
      accessibilityLiveRegion="polite"
      disabled={!canPlay}
      onPress={onPress}
      style={[
        styles.bubble,
        {
          backgroundColor: palette.card,
          boxShadow: shadow("rgba(6, 28, 120, 0.24)", 10, 22),
        },
      ]}
    >
      <View style={[styles.tail, { backgroundColor: palette.card }]} />
      <Text
        maxFontSizeMultiplier={1.1}
        numberOfLines={5}
        adjustsFontSizeToFit
        minimumFontScale={0.75}
        style={[styles.text, { color: palette.text }]}
      >
        {say.split(" ").map((part, index) => (
          <Text
            key={index}
            style={
              !isTalking
                ? undefined
                : index === word
                  ? {
                      color: palette.tones.amber.onSoft,
                      backgroundColor: palette.isDark
                        ? palette.tones.amber.soft
                        : "#FFE39A",
                    }
                  : index > word
                    ? { color: palette.muted }
                    : undefined
            }
          >
            {index ? ` ${part}` : part}
          </Text>
        ))}
      </Text>
      <View style={styles.status}>
        {canPlay ? (
          <Icon
            name={isTalking ? "pause" : isOn ? "play" : "volumeOff"}
            size={13}
            color={palette.link}
          />
        ) : null}
        <AppText
          size={12.5}
          weight="bold"
          color={canPlay ? "link" : "muted"}
          numberOfLines={1}
        >
          {label}
        </AppText>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  bubble: {
    flex: 1,
    minHeight: s(100),
    justifyContent: "center",
    gap: s(5),
    paddingVertical: s(10),
    paddingHorizontal: s(14),
    borderRadius: s(22),
  },
  tail: {
    position: "absolute",
    left: -s(6),
    top: s(40),
    width: s(16),
    height: s(16),
    borderRadius: s(4),
    transform: [{ rotate: "45deg" }],
  },
  text: {
    fontFamily: font.semibold,
    fontSize: s(15),
    lineHeight: s(19.5),
    includeFontPadding: false,
  },
  status: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: s(5),
  },
});

export default memo(SpeechBubble);
