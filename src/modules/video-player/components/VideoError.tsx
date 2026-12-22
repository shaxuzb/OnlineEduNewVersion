import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import AppText from "@/src/components/ui/AppText";
import Art from "@/src/components/ui/Art";
import Button from "@/src/components/ui/Button";
import { s } from "@/src/theme";

/** Shown inside the player, so the lesson continues from the same second. */
const VideoError = ({ onRetry }: { onRetry: () => void }) => (
  <View style={styles.box} pointerEvents="box-none">
    <Art name="phone" size={96} />
    <AppText size={19} weight="bold" color="white" align="center">
      Video yuklanmadi
    </AppText>
    <AppText size={14.5} color="white" align="center" style={styles.text}>
      Internet aloqasini tekshirib, qayta urinib ko‘ring. Video to‘xtagan
      joyidan davom etadi.
    </AppText>
    <Button
      title="Qayta urinish"
      icon="refresh"
      onPress={onRetry}
      style={styles.button}
    />
  </View>
);

const styles = StyleSheet.create({
  box: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: s(32),
  },
  text: { maxWidth: 360, marginTop: s(4), opacity: 0.85 },
  button: { minWidth: s(190), marginTop: s(16) },
});

export default memo(VideoError);
