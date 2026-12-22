import React, { memo, ReactNode } from "react";
import { Modal, ScrollView, StyleSheet, View } from "react-native";
import LinearGradient from "@/src/components/ui/LinearGradient";
import { IllustrationName, s, usePalette } from "@/src/theme";
import Appear from "../ui/Appear";
import AppText from "../ui/AppText";
import Art from "../ui/Art";
import { liteShadow } from "@/src/utils/devicePerformance";

type DialogProps = {
  visible?: boolean;
  /** Android back button. */
  onRequestClose: () => void;
  /** iOS: called once the dialog has finished closing. */
  onDismiss?: () => void;
  art: IllustrationName;
  title: string;
  description?: string;
  /** Buttons, stacked. */
  children: ReactNode;
};

/** Centered card over a dimmed screen: art, title, text and buttons. */
const Dialog = ({
  visible = true,
  onRequestClose,
  onDismiss,
  art,
  title,
  description,
  children,
}: DialogProps) => {
  const palette = usePalette();

  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      navigationBarTranslucent
      animationType="fade"
      onRequestClose={onRequestClose}
      onDismiss={onDismiss}
    >
      <View style={[styles.overlay, { backgroundColor: palette.overlay }]}>
        <Appear style={styles.host}>
          <LinearGradient
            accessibilityViewIsModal
            colors={palette.sheet}
            style={styles.card}
          >
            <Appear kind="pop" delay={80}>
              <Art name={art} size={140} />
            </Appear>
            <AppText
              accessibilityRole="header"
              size={22}
              weight="bold"
              color="heading"
              align="center"
            >
              {title}
            </AppText>
            {description ? (
              // Long server messages scroll instead of pushing buttons out.
              <ScrollView
                style={styles.description}
                showsVerticalScrollIndicator={false}
                bounces={false}
              >
                <AppText size={15.5} color="muted" align="center">
                  {description}
                </AppText>
              </ScrollView>
            ) : null}
            <View style={styles.actions}>{children}</View>
          </LinearGradient>
        </Appear>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: s(20),
  },
  host: { width: "100%", maxWidth: 420 },
  card: {
    alignItems: "center",
    borderRadius: s(34),
    paddingHorizontal: s(20),
    paddingTop: s(12),
    paddingBottom: s(20),
    boxShadow: liteShadow("0px 30px 60px 0px rgba(6, 18, 80, 0.4)"),
  },
  description: { flexGrow: 0, maxHeight: s(200), marginTop: s(4) },
  actions: { alignSelf: "stretch", gap: s(11), marginTop: s(18) },
});

export default memo(Dialog);
