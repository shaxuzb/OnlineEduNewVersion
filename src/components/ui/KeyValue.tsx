import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import { s } from "@/src/theme";
import AppText, { AppTextProps } from "./AppText";

type KeyValueProps = {
  label: string;
  value: string | number;
  color?: AppTextProps["color"];
  /** Larger value for a total. */
  emphasized?: boolean;
};

const KeyValue = ({
  label,
  value,
  color,
  emphasized = false,
}: KeyValueProps) => (
  <View style={styles.row}>
    <AppText color="muted">{label}</AppText>
    <AppText
      size={emphasized ? 21 : 15}
      weight="bold"
      color={color}
      align="right"
      style={styles.value}
    >
      {value}
    </AppText>
  </View>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: s(12),
  },
  value: { flexShrink: 1 },
});

export default memo(KeyValue);
