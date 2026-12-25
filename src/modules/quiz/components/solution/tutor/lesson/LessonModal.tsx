import React, { memo, ReactNode } from "react";
import { Modal, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AppText from "@/src/components/ui/AppText";
import Art from "@/src/components/ui/Art";
import Button from "@/src/components/ui/Button";
import Floating from "@/src/components/ui/Floating";
import GlassButton from "@/src/components/ui/GlassButton";
import LinearGradient from "@/src/components/ui/LinearGradient";
import { GUTTER, s, usePalette } from "@/src/theme";
import type { RetryReason } from "@/src/services/ai/lesson/lessonTutor";
import type { LessonLoadState } from "../useSolutionTutor";
import LiveLesson from "./LiveLesson";

type ErrorCode = Extract<LessonLoadState, { status: "error" }>["code"];

const ERRORS: Record<ErrorCode, { title: string; text: string }> = {
  noBook: {
    title: "Test kitobi yuklanmagan",
    text: "AI Ustoz savolni kitobdan o‘qiydi. Bu testning PDF kitobi hali qo‘shilmagan.",
  },
  bigBook: {
    title: "Kitob juda katta",
    text: "Bu testning PDF kitobini AI Ustoz o‘qiy olmaydi. Video yechimni ko‘ring.",
  },
  notFound: {
    title: "Savol topilmadi",
    text: "AI Ustoz bu savolni kitobdan topa olmadi. Video yechimni ko‘ring.",
  },
  unsure: {
    title: "Ishonchli yechim chiqmadi",
    text: "AI Ustozning javobi to‘g‘ri javobga mos kelmadi, shuning uchun uni ko‘rsatmadik. Video yechimni ko‘ring yoki ustozga yozing.",
  },
  limit: {
    title: "Limit tugadi",
    text: "Gemini’ning bepul limiti tugadi. Birozdan keyin urinib ko‘ring.",
  },
  busy: {
    title: "AI Ustoz hozir band",
    text: "Birozdan keyin qayta urinib ko‘ring.",
  },
  blocked: {
    title: "Javob bo‘lmadi",
    text: "AI Ustoz bu savolga javob bermadi. Video yechimni ko‘ring.",
  },
  network: {
    title: "Javob kelmadi",
    text: "Internetni tekshirib, qayta urinib ko‘ring.",
  },
  key: {
    title: "Gemini kaliti ishlamadi",
    text: "Kalitni tekshiring.",
  },
};
/** Trying again would end the same way. */
const FINAL: ErrorCode[] = ["noBook", "bigBook", "key"];

type NoticeProps = { title: string; text: string; children?: ReactNode };

const Notice = ({ title, text, children }: NoticeProps) => (
  <View style={styles.notice} accessibilityLiveRegion="polite">
    <Floating>
      <Art name="ai" size={190} />
    </Floating>
    <AppText size={22} weight="bold" color="white" align="center">
      {title}
    </AppText>
    <AppText size={16} color="rgba(255, 255, 255, 0.9)" align="center">
      {text}
    </AppText>
    {children}
  </View>
);

const RETRIES: Record<RetryReason, { title: string; text: string }> = {
  wrong: {
    title: "Qayta tekshiryapman…",
    text: "Birinchi urinishda ishonchli yechim chiqmadi, yana bir bor yechyapman.",
  },
  busy: {
    title: "Yana ozgina…",
    text: "Hozir savollar juda ko‘p, navbat kutyapman. Bir daqiqadan oshmaydi.",
  },
};

type LessonModalProps = {
  title: string;
  intro: string;
  state: LessonLoadState;
  onRetry: () => void;
  onClose: () => void;
  onOpenChat: () => void;
};

/** The lesson over the solution screen, from the wait to its last move. */
const LessonModal = ({
  title,
  intro,
  state,
  onRetry,
  onClose,
  onOpenChat,
}: LessonModalProps) => {
  const palette = usePalette();
  const { top, bottom } = useSafeAreaInsets();
  const isFinal = state.status === "error" && FINAL.includes(state.code);

  return (
    <Modal
      visible
      statusBarTranslucent
      navigationBarTranslucent
      animationType="slide"
      onRequestClose={onClose}
    >
      <LinearGradient
        accessibilityViewIsModal
        colors={palette.header}
        style={[
          styles.screen,
          { paddingTop: top + s(8), paddingBottom: bottom + s(12) },
        ]}
      >
        {state.status === "ready" ? (
          <LiveLesson
            lesson={state.lesson}
            intro={intro}
            onClose={onClose}
            onOpenChat={onOpenChat}
          />
        ) : (
          <>
            <GlassButton
              icon="close"
              accessibilityLabel="Yopish"
              onPress={onClose}
              style={styles.close}
            />
            {state.status === "loading" ? (
              <Notice
                {...(state.retry
                  ? RETRIES[state.retry]
                  : {
                      title: "Dars tayyorlayapman…",
                      text: `Kitobdan ${title}ni o‘qib, yechimini yurishlarga bo‘lyapman. Odatda 10–20 soniya.`,
                    })}
              />
            ) : (
              <Notice {...ERRORS[state.code]}>
                <Button
                  title={isFinal ? "Tushunarli" : "Qayta urinish"}
                  variant="premium"
                  icon={isFinal ? undefined : "refresh"}
                  onPress={isFinal ? onClose : onRetry}
                  style={styles.action}
                />
              </Notice>
            )}
          </>
        )}
      </LinearGradient>
    </Modal>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, gap: s(10) },
  close: { marginLeft: GUTTER },
  notice: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: s(10),
    paddingHorizontal: s(28),
    paddingBottom: s(60),
  },
  action: { alignSelf: "stretch", marginTop: s(14) },
});

export default memo(LessonModal);
