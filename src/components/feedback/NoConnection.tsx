import React from "react";
import { StyleSheet } from "react-native";
import LinearGradient from "@/src/components/ui/LinearGradient";
import { usePalette } from "@/src/theme";
import EmptyState from "./EmptyState";

type NoConnectionProps = { onRetry: () => void | Promise<void> };

/** Covers the whole app until the device is online again. */
const NoConnection = ({ onRetry }: NoConnectionProps) => (
  <LinearGradient
    colors={usePalette().sheet}
    style={[StyleSheet.absoluteFill, styles.cover]}
  >
    <EmptyState
      art="phone"
      title="Internet aloqasi yo‘q"
      description="Internetga ulanib, qayta urinib ko‘ring."
      action={{
        title: "Qayta urinish",
        icon: "refresh",
        onPress: () => void onRetry(),
      }}
    />
  </LinearGradient>
);

const styles = StyleSheet.create({ cover: { zIndex: 10 } });

export default NoConnection;
