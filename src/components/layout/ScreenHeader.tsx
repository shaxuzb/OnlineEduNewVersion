import { useNavigation } from "@react-navigation/native";
import React, { memo, ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { GUTTER, s } from "@/src/theme";
import AppText from "../ui/AppText";
import GlassButton from "../ui/GlassButton";

export type ScreenHeaderProps = {
  title?: string;
  subtitle?: string;
  /** `none` for tab roots. */
  back?: "back" | "close" | "none";
  /** Replaces going back, for screens that confirm first. */
  onBack?: () => void;
  right?: ReactNode;
  /** Replaces the title, for example with step dots. */
  center?: ReactNode;
};

const ScreenHeader = ({
  title,
  subtitle,
  back = "back",
  onBack,
  right,
  center,
}: ScreenHeaderProps) => {
  const navigation = useNavigation();
  const goBack = () => {
    // A second quick tap, while this screen slides out, must not close the
    // screen under it too.
    if (navigation.isFocused() && navigation.canGoBack()) navigation.goBack();
  };

  return (
    <View style={styles.row}>
      <View style={styles.side}>
        {back === "none" ? null : (
          <GlassButton
            icon={back === "close" ? "close" : "chevronLeft"}
            iconSize={22}
            strokeWidth={2.6}
            accessibilityLabel={back === "close" ? "Yopish" : "Orqaga"}
            onPress={onBack ?? goBack}
          />
        )}
      </View>
      <View style={styles.center}>
        {center ?? (
          <>
            {title ? (
              <AppText
                accessibilityRole="header"
                size={19}
                weight="bold"
                color="white"
                align="center"
                numberOfLines={1}
                style={styles.title}
              >
                {title}
              </AppText>
            ) : null}
            {subtitle ? (
              <AppText
                size={13}
                weight="semibold"
                color="white"
                align="center"
                numberOfLines={1}
              >
                {subtitle}
              </AppText>
            ) : null}
          </>
        )}
      </View>
      <View style={[styles.side, styles.right]}>{right}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: s(8),
    minHeight: s(50),
    paddingHorizontal: GUTTER,
  },
  side: { minWidth: s(42) },
  right: { alignItems: "flex-end" },
  center: { flex: 1, alignItems: "center" },
  title: {
    textShadowColor: "rgba(8, 32, 140, 0.28)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
});

export default memo(ScreenHeader);
