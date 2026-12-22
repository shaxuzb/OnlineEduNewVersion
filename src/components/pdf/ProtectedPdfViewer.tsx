import React, { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Pdf from "react-native-pdf";
import { s, usePalette } from "@/src/theme";
import AppText from "../ui/AppText";
import Art from "../ui/Art";
import Button from "../ui/Button";
import PdfLoadingState from "./PdfLoadingState";
import useProtectedPdfSource from "./useProtectedPdfSource";

interface ProtectedPdfViewerProps {
  /**
   * API path of the document, with or without the `/api` prefix
   * (e.g. `themeabstract/12` or `/api/mock-tests/3/pdf`).
   */
  path: string;
  onLoadStateChange?: (loading: boolean) => void;
}

export default function ProtectedPdfViewer({
  path,
  onLoadStateChange,
}: ProtectedPdfViewerProps) {
  const palette = usePalette();
  const {
    source,
    status,
    errorMessage,
    reloadKey,
    handleLoadComplete,
    handleError,
    retry,
  } = useProtectedPdfSource(path);

  useEffect(() => {
    onLoadStateChange?.(status === "loading");
  }, [onLoadStateChange, status]);

  if (status === "error") {
    // The document is not on the server yet: nothing is wrong with the phone.
    const isMissing = errorMessage === "HTTP 404";
    // The viewer also sits in small panes, so everything here is compact.
    return (
      <View style={[styles.error, { backgroundColor: palette.card }]}>
        <Art name="notebook" size={84} />
        <AppText size={17} weight="bold" color="heading">
          {isMissing ? "PDF hali qo‘shilmagan" : "PDF yuklanmadi"}
        </AppText>
        {errorMessage ? (
          <AppText size={13} color="muted" align="center" numberOfLines={3}>
            {isMissing
              ? "Bu fayl serverga hali yuklanmagan. Keyinroq qayta urinib ko‘ring."
              : errorMessage}
          </AppText>
        ) : null}
        <Button
          title="Qayta urinish"
          icon="refresh"
          onPress={retry}
          style={styles.retry}
        />
      </View>
    );
  }

  if (!source) return <PdfLoadingState />;

  return (
    <View style={styles.container}>
      <Pdf
        key={reloadKey}
        source={source}
        onLoadComplete={handleLoadComplete}
        onError={handleError}
        style={[styles.pdf, { backgroundColor: palette.card }]}
        trustAllCerts={false}
        enablePaging={false}
        horizontal={false}
        spacing={0}
        password=""
        scale={1}
        enableDoubleTapZoom
        minScale={1}
        maxScale={5}
        renderActivityIndicator={() => <View />}
      />
      {status === "loading" ? <PdfLoadingState /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  pdf: { flex: 1, width: "100%" },
  error: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: s(4),
    padding: s(16),
  },
  retry: { minWidth: s(190), marginTop: s(10) },
});
