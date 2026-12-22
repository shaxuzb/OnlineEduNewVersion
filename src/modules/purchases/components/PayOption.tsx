import React, { memo, ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import AppText from "@/src/components/ui/AppText";
import Card from "@/src/components/ui/Card";
import { s, usePalette } from "@/src/theme";

type PayOptionProps = {
  icon: ReactNode;
  title: string;
  subtitle: string;
  selected: boolean;
  onPress: () => void;
};

/** A way to pay, picked with a radio circle. */
const PayOption = ({
  icon,
  title,
  subtitle,
  selected,
  onPress,
}: PayOptionProps) => {
  const palette = usePalette();

  return (
    <Card
      selected={selected}
      onPress={onPress}
      accessibilityLabel={`${title}, ${subtitle}`}
      style={styles.card}
    >
      {icon}
      <View style={styles.texts}>
        <AppText size={17} weight="bold">
          {title}
        </AppText>
        <AppText size={14} color="muted">
          {subtitle}
        </AppText>
      </View>
      <View
        style={[
          styles.radio,
          selected
            ? { borderWidth: s(8), borderColor: palette.primary }
            : { borderWidth: 2, borderColor: palette.fieldBorder },
          { backgroundColor: palette.card },
        ]}
      />
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: s(14),
    paddingVertical: s(12),
    paddingLeft: s(12),
    paddingRight: s(16),
  },
  texts: { flex: 1 },
  radio: { width: s(26), height: s(26), borderRadius: s(13) },
});

export default memo(PayOption);
