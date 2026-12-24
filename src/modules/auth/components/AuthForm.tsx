import React, { ReactNode } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AppText from "@/src/components/ui/AppText";
import Appear from "@/src/components/ui/Appear";
import { s, usePalette } from "@/src/theme";

type AuthFormProps = {
  title: string;
  subtitle?: string;
  children: ReactNode;
};

/** Scrolling form inside the sheet: centered title, then the fields. */
const AuthForm = ({ title, subtitle, children }: AuthFormProps) => {
  const insets = useSafeAreaInsets();

  return (
    <KeyboardAwareScrollView
      ScrollViewComponent={ScrollView}
      bottomOffset={s(24)}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: Math.max(insets.bottom, s(12)) + s(16) },
      ]}
    >
      <Appear style={styles.header}>
        <AppText
          accessibilityRole="header"
          size={26}
          weight="bold"
          color="heading"
          align="center"
        >
          {title}
        </AppText>
        {subtitle ? (
          <AppText
            size={15}
            color="muted"
            align="center"
            style={styles.subtitle}
          >
            {subtitle}
          </AppText>
        ) : null}
      </Appear>
      <Appear delay={80} style={styles.fields}>
        {children}
      </Appear>
    </KeyboardAwareScrollView>
  );
};

/** Why the server refused the form, right above its buttons. */
export const FormError = ({ message }: { message?: string }) => {
  const palette = usePalette();
  if (!message) return null;
  return (
    <View
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
      style={[
        styles.error,
        {
          backgroundColor: `${palette.danger}1A`,
          borderColor: `${palette.danger}55`,
        },
      ]}
    >
      <AppText size={14} weight="semibold" color={palette.danger}>
        {message}
      </AppText>
    </View>
  );
};

/** "Orqaga" next to the step's main button. */
export const StepButtons = ({ children }: { children: ReactNode }) => (
  <View style={styles.buttons}>{children}</View>
);

const styles = StyleSheet.create({
  content: { paddingHorizontal: s(20), paddingTop: s(26), gap: s(16) },
  header: { alignItems: "center", gap: s(5) },
  subtitle: { maxWidth: s(300) },
  fields: { gap: s(16) },
  error: {
    borderWidth: 1,
    borderRadius: s(16),
    paddingHorizontal: s(14),
    paddingVertical: s(11),
  },
  buttons: { flexDirection: "row", gap: s(12), marginTop: s(4) },
});

export default AuthForm;
