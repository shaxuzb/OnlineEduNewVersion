import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { moderateScale } from "react-native-size-matters";
import Logo from "@/src/assets/icons/logo/logo.svg";
import PressableScale from "@/src/components/ui/PressableScale";
import { BrandPalette, softShadow } from "@/src/theme";

const BUTTON_SIZE = moderateScale(40);
const LOGO_WIDTH = moderateScale(132);

type HomeTopBarProps = {
  palette: BrandPalette;
  onProfilePress: () => void;
  onNotificationsPress: () => void;
};

type GlassIconButtonProps = {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  label: string;
  palette: BrandPalette;
  onPress: () => void;
};

const GlassIconButton = memo(
  ({ icon, label, palette, onPress }: GlassIconButtonProps) => (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      onPress={onPress}
      style={[
        styles.button,
        {
          backgroundColor: palette.glass.fill,
          borderColor: palette.glass.border,
          boxShadow: softShadow("rgba(10, 30, 120, 0.25)", 6, 16),
        },
      ]}
    >
      <Ionicons name={icon} size={BUTTON_SIZE * 0.5} color={palette.onBrand} />
    </PressableScale>
  ),
);

const HomeTopBar = ({
  palette,
  onProfilePress,
  onNotificationsPress,
}: HomeTopBarProps) => (
  <View style={styles.bar}>
    <GlassIconButton
      icon="person"
      label="Profil"
      palette={palette}
      onPress={onProfilePress}
    />
    <Logo width={LOGO_WIDTH} height={LOGO_WIDTH * (57 / 256)} />
    <GlassIconButton
      icon="notifications"
      label="Yangiliklar"
      palette={palette}
      onPress={onNotificationsPress}
    />
  </View>
);

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  button: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: BUTTON_SIZE / 2,
    borderWidth: StyleSheet.hairlineWidth * 2,
    alignItems: "center",
    justifyContent: "center",
  },
});

export default memo(HomeTopBar);
