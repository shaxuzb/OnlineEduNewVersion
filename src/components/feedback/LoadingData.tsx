import React, { memo } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { s, usePalette } from "@/src/theme";
import AppText from "../ui/AppText";

const LoadingData = ({ label = "Yuklanmoqda..." }: { label?: string }) => (
  <View style={styles.container}>
    <ActivityIndicator size="large" color={usePalette().primary} />
    <AppText weight="semibold" color="muted">
      {label}
    </AppText>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: s(12),
    padding: s(24),
  },
});

export default memo(LoadingData);
