import React from "react";
import { StyleSheet, View } from "react-native";
import Toast, { ToastConfig } from "react-native-toast-message";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { radius, s, shadow, ToneKey, usePalette } from "@/src/theme";
import AppText from "../ui/AppText";
import type { IconName } from "../ui/Icon";
import Tile from "../ui/Tile";

type ToastCardProps = {
  tone: ToneKey;
  icon: IconName;
  title?: string;
  description?: string;
};

const ToastCard = ({ tone, icon, title, description }: ToastCardProps) => {
  const palette = usePalette();
  return (
    <View
      accessibilityRole="alert"
      style={[
        styles.card,
        {
          backgroundColor: palette.card,
          boxShadow: shadow("rgba(6, 18, 80, 0.28)", 12, 28),
        },
      ]}
    >
      <Tile tone={tone} icon={icon} size={38} radius={13} strokeWidth={3} />
      <View style={styles.texts}>
        {title ? (
          <AppText size={15} weight="bold" numberOfLines={3}>
            {title}
          </AppText>
        ) : null}
        {description ? (
          <AppText size={13} color="muted" numberOfLines={3}>
            {description}
          </AppText>
        ) : null}
      </View>
    </View>
  );
};

const config: ToastConfig = {
  success: ({ text1, text2 }) => (
    <ToastCard tone="green" icon="check" title={text1} description={text2} />
  ),
  error: ({ text1, text2 }) => (
    <ToastCard tone="red" icon="close" title={text1} description={text2} />
  ),
  info: ({ text1, text2 }) => (
    <ToastCard tone="blue" icon="bell" title={text1} description={text2} />
  ),
};

/** Host of `Toast.show`. Mounted once in App. */
const AppToast = () => (
  <Toast config={config} topOffset={useSafeAreaInsets().top + s(8)} />
);

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: s(12),
    width: "92%",
    maxWidth: 480,
    padding: s(12),
    borderRadius: radius.lg,
  },
  texts: { flex: 1, gap: 1 },
});

export default AppToast;
