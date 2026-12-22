import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import Art from "@/src/components/ui/Art";
import GlassButton from "@/src/components/ui/GlassButton";
import { GUTTER, s } from "@/src/theme";

type HomeTopBarProps = {
  onProfilePress: () => void;
  onNotificationsPress: () => void;
};

const HomeTopBar = ({
  onProfilePress,
  onNotificationsPress,
}: HomeTopBarProps) => (
  <View style={styles.bar}>
    <GlassButton
      icon="person"
      iconSize={25}
      accessibilityLabel="Profil"
      onPress={onProfilePress}
    />
    <Art name="logo" size={134} height={29} />
    <GlassButton
      icon="bell"
      iconSize={24}
      accessibilityLabel="Yangiliklar"
      onPress={onNotificationsPress}
    />
  </View>
);

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: s(50),
    paddingHorizontal: GUTTER,
  },
});

export default memo(HomeTopBar);
