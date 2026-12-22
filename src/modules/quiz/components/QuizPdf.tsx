import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import ProtectedPdfViewer from "@/src/components/pdf/ProtectedPdfViewer";
import { GUTTER, s, shadow, usePalette } from "@/src/theme";

/** The test book on a sheet of paper that fills the screen body. */
const QuizPdf = ({ path }: { path: string }) => {
  const palette = usePalette();
  return (
    <View
      style={[
        styles.page,
        {
          backgroundColor: palette.card,
          boxShadow: shadow(palette.shadow, 10, 24),
        },
      ]}
    >
      <View style={styles.clip}>
        <ProtectedPdfViewer path={path} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  page: {
    flex: 1,
    marginTop: s(18),
    marginHorizontal: GUTTER,
    marginBottom: s(6),
    borderRadius: s(24),
  },
  clip: { flex: 1, borderRadius: s(24), overflow: "hidden" },
});

export default memo(QuizPdf);
