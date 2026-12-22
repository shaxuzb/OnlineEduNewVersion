import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import { usePalette } from "@/src/theme";
import LoadingData from "../feedback/LoadingData";

/** Covers the viewer until the document is drawn. */
const PdfLoadingState = () => (
  <View
    pointerEvents="none"
    style={[
      StyleSheet.absoluteFill,
      styles.cover,
      { backgroundColor: usePalette().card },
    ]}
  >
    <LoadingData label="PDF yuklanmoqda..." />
  </View>
);

const styles = StyleSheet.create({ cover: { zIndex: 2 } });

export default memo(PdfLoadingState);
