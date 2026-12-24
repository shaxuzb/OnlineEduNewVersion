import React, { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import Animated from "react-native-reanimated";
import AppText from "@/src/components/ui/AppText";
import type { TutorErrorCode } from "@/src/services/ai/geminiClient";
import { GUTTER, s, usePalette } from "@/src/theme";
import MessageInput from "../components/MessageInput";
import { useComposerStyle } from "../hooks/useComposerStyle";
import TutorIntro from "./TutorIntro";
import TutorMessage, { TutorAvatar } from "./TutorMessage";
import type { TutorChat, TutorMessageData } from "./useTutorChat";

const FOLLOW_UPS = [
  "Yo‘l-yo‘riq bering",
  "Osonroq tushuntiring",
  "O‘xshash misol bering",
];

const ERROR_TEXT: Record<TutorErrorCode, string> = {
  limit: "Gemini’ning bepul limiti tugadi. Birozdan keyin urinib ko‘ring.",
  busy: "AI Ustoz hozir band. Birozdan keyin urinib ko‘ring.",
  network: "Javob kelmadi. Internetni tekshirib, qayta urinib ko‘ring.",
  blocked: "Bu savolga javob bo‘lmadi. Boshqacharoq yozib ko‘ring.",
  key: "Gemini kaliti ishlamadi. Kalitni tekshiring.",
};

const keyExtractor = (item: TutorMessageData) => String(item.id);
const renderItem = ({ item }: { item: TutorMessageData }) => (
  <TutorMessage message={item} />
);

/** Conversation with the AI tutor and the composer under it. */
export default function TutorRoom({ chat }: { chat: TutorChat }) {
  const { messages, isAnswering, error, ask, retry } = chat;
  const palette = usePalette();
  const composerStyle = useComposerStyle();
  const [draft, setDraft] = useState("");
  // The list is inverted: the newest message comes first.
  const newestFirst = useMemo(() => [...messages].reverse(), [messages]);
  const canFollowUp = messages.at(-1)?.role === "model" && !isAnswering;

  const send = useCallback(() => {
    if (ask(draft)) setDraft("");
  }, [ask, draft]);

  const status = isAnswering ? (
    <View
      style={styles.thinking}
      accessibilityLiveRegion="polite"
      accessibilityLabel="AI Ustoz o‘ylayapti"
    >
      <TutorAvatar />
      <ActivityIndicator color={palette.primary} />
      <AppText size={14.5} color="muted">
        O‘ylayapman…
      </AppText>
    </View>
  ) : error ? (
    <View style={[styles.error, { backgroundColor: palette.tones.red.soft }]}>
      <AppText size={15} color={palette.tones.red.onSoft}>
        {ERROR_TEXT[error]}
      </AppText>
      <Pressable
        accessibilityRole="button"
        hitSlop={10}
        onPress={retry}
        style={styles.retry}
      >
        <AppText size={15} weight="bold" color={palette.tones.red.onSoft}>
          Qayta urinish
        </AppText>
      </Pressable>
    </View>
  ) : null;

  return (
    <View style={styles.flex}>
      {messages.length ? (
        <FlatList
          data={newestFirst}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          ListHeaderComponent={status}
          inverted
          style={styles.flex}
          contentContainerStyle={styles.list}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <TutorIntro onAsk={ask} />
      )}

      <Animated.View style={[styles.composer, composerStyle]}>
        {canFollowUp ? (
          <ScrollView
            horizontal
            keyboardShouldPersistTaps="handled"
            showsHorizontalScrollIndicator={false}
            style={styles.followUps}
            contentContainerStyle={styles.followUpRow}
          >
            {FOLLOW_UPS.map((question) => (
              <Pressable
                key={question}
                accessibilityRole="button"
                onPress={() => ask(question)}
                style={({ pressed }) => [
                  styles.followUp,
                  { backgroundColor: palette.selected },
                  pressed && styles.pressed,
                ]}
              >
                <AppText size={14.5} weight="bold" color="link">
                  {question}
                </AppText>
              </Pressable>
            ))}
          </ScrollView>
        ) : null}
        <MessageInput
          message={draft}
          handleChangeInput={setDraft}
          sendMessage={send}
          placeholder="Savolingizni yozing…"
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: { paddingHorizontal: GUTTER, paddingTop: s(8), paddingBottom: s(18) },
  composer: { paddingHorizontal: GUTTER, paddingTop: s(6), gap: s(10) },
  thinking: {
    flexDirection: "row",
    alignItems: "center",
    gap: s(8),
    paddingVertical: s(8),
  },
  error: { gap: s(6), marginTop: s(8), padding: s(14), borderRadius: s(18) },
  retry: { alignSelf: "flex-start" },
  followUps: { flexGrow: 0, marginHorizontal: -GUTTER },
  followUpRow: { gap: s(8), paddingHorizontal: GUTTER },
  followUp: {
    height: s(44),
    justifyContent: "center",
    paddingHorizontal: s(14),
    borderRadius: s(22),
  },
  pressed: { opacity: 0.7 },
});
