import React, { memo, ReactNode } from "react";
import { Modal, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Appear from "@/src/components/ui/Appear";
import AppText from "@/src/components/ui/AppText";
import Art from "@/src/components/ui/Art";
import Button from "@/src/components/ui/Button";
import Floating from "@/src/components/ui/Floating";
import Icon from "@/src/components/ui/Icon";
import LinearGradient from "@/src/components/ui/LinearGradient";
import { GUTTER, s, usePalette } from "@/src/theme";
import SolutionSteps from "./SolutionSteps";
import type { ExplanationState } from "./useSolutionTutor";

type ErrorCode = Extract<ExplanationState, { status: "error" }>["code"];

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

type TutorSheetProps = {
  title: string;
  state: ExplanationState;
  onRetry: () => void;
  onClose: () => void;
};

const Notice = ({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  children?: ReactNode;
}) => (
  <View style={styles.notice} accessibilityLiveRegion="polite">
    <Floating>
      <Art name="ai" size={150} />
    </Floating>
    <AppText size={19} weight="bold" color="heading" align="center">
      {title}
    </AppText>
    <AppText size={15.5} color="muted" align="center">
      {text}
    </AppText>
    {children}
  </View>
);

/** The AI tutor's explanation of one question, over the solution screen. */
const TutorSheet = ({ title, state, onRetry, onClose }: TutorSheetProps) => {
  const palette = usePalette();
  const { top, bottom } = useSafeAreaInsets();

  return (
    <Modal
      visible
      transparent
      statusBarTranslucent
      navigationBarTranslucent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View
        style={[
          styles.overlay,
          { backgroundColor: palette.overlay, paddingTop: top + s(50) },
        ]}
      >
        <Pressable
          accessibilityLabel="Oynani yopish"
          onPress={onClose}
          style={StyleSheet.absoluteFill}
        />
        <Appear style={styles.host}>
          <LinearGradient
            accessibilityViewIsModal
            colors={palette.sheet}
            style={[styles.sheet, { paddingBottom: bottom + s(14) }]}
          >
            <View style={styles.header}>
              <View
                style={[styles.avatar, { backgroundColor: palette.selected }]}
              >
                <Art name="badgeAi" size={42} />
              </View>
              <View style={styles.names}>
                <AppText
                  accessibilityRole="header"
                  size={19}
                  weight="bold"
                  color="heading"
                >
                  AI Ustoz
                </AppText>
                <AppText size={14} color="muted">
                  {title}
                </AppText>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Yopish"
                hitSlop={6}
                onPress={onClose}
                style={({ pressed }) => [
                  styles.close,
                  { backgroundColor: palette.selected },
                  pressed && styles.pressed,
                ]}
              >
                <Icon name="close" color={palette.link} strokeWidth={2.4} />
              </Pressable>
            </View>

            {state.status === "ready" ? (
              <SolutionSteps
                explanation={state.explanation}
                onFinish={onClose}
              />
            ) : state.status === "loading" ? (
              <Notice
                title={
                  state.isRetrying ? "Qayta tekshiryapman…" : "Yechyapman…"
                }
                text={
                  state.isRetrying
                    ? "Birinchi urinishda ishonchli javob chiqmadi, yana bir bor yechyapman."
                    : "Savolni kitobdan o‘qib, qadam-baqadam yechib chiqaman. Odatda 10 soniyagacha."
                }
              />
            ) : (
              <Notice {...ERRORS[state.code]}>
                <Button
                  title={
                    FINAL.includes(state.code) ? "Tushunarli" : "Qayta urinish"
                  }
                  icon={FINAL.includes(state.code) ? undefined : "refresh"}
                  onPress={FINAL.includes(state.code) ? onClose : onRetry}
                  style={styles.action}
                />
              </Notice>
            )}
          </LinearGradient>
        </Appear>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: "flex-end" },
  host: { flexShrink: 1 },
  sheet: {
    flexShrink: 1,
    gap: s(14),
    paddingTop: s(18),
    borderTopLeftRadius: s(34),
    borderTopRightRadius: s(34),
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: s(12),
    paddingHorizontal: GUTTER,
  },
  avatar: {
    width: s(48),
    height: s(48),
    borderRadius: s(24),
    alignItems: "center",
    justifyContent: "center",
  },
  names: { flex: 1 },
  close: {
    width: s(44),
    height: s(44),
    borderRadius: s(22),
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: { opacity: 0.6 },
  notice: {
    alignItems: "center",
    gap: s(8),
    paddingHorizontal: s(28),
    paddingBottom: s(18),
  },
  action: { alignSelf: "stretch", marginTop: s(12) },
});

export default memo(TutorSheet);
