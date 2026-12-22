import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import LinearGradient from "@/src/components/ui/LinearGradient";
import AppText from "@/src/components/ui/AppText";
import Art from "@/src/components/ui/Art";
import { s, usePalette } from "@/src/theme";

/** Green note that card details are protected. */
const SecureNote = ({ text }: { text: string }) => {
  const palette = usePalette();
  const tone = palette.tones.green;

  return (
    <LinearGradient colors={[tone.soft, tone.soft]} style={styles.box}>
      <Art name="shield" size={84} />
      <View style={styles.texts}>
        <AppText size={16.5} weight="bold" color={tone.onSoft}>
          Xavfsiz to‘lov
        </AppText>
        <AppText size={14} color={tone.onSoft} style={styles.text}>
          {text}
        </AppText>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  box: {
    flexDirection: "row",
    alignItems: "center",
    gap: s(6),
    borderRadius: s(24),
    paddingVertical: s(8),
    paddingLeft: s(6),
    paddingRight: s(16),
  },
  texts: { flex: 1, gap: s(2) },
  text: { opacity: 0.9 },
});

export default memo(SecureNote);
