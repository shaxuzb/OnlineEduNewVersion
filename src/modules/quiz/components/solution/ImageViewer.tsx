import React, { useCallback, useMemo, useState } from "react";
import {
  Image,
  LayoutChangeEvent,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import AppText from "@/src/components/ui/AppText";
import { s } from "@/src/theme";
import {
  GestureViewer,
  useGestureViewerState,
} from "react-native-gesture-image-viewer";
import { LocalQuizAnswer } from "./types";

export const ImageViewer = React.memo(
  ({
    images,
    viewerKey,
  }: {
    images: LocalQuizAnswer["photos"];
    viewerKey: string;
  }) => {
    const { width } = useWindowDimensions();
    const imageSignature = useMemo(
      () => images.map((item) => item.fileId).join("|"),
      [images],
    );
    const viewerId = useMemo(
      () => `solution-inline-${viewerKey}-${imageSignature}-${images.length}`,
      [viewerKey, imageSignature, images.length],
    );
    const { currentIndex, totalCount } = useGestureViewerState(viewerId);
    const imageUris = useMemo(
      () => images.map((item) => item.relativePath),
      [images],
    );
    const [viewerSize, setViewerSize] = useState({
      width: width - s(32),
      height: s(300),
    });

    const handleViewerLayout = useCallback((event: LayoutChangeEvent) => {
      const { width: layoutWidth, height: layoutHeight } =
        event.nativeEvent.layout;
      if (layoutWidth <= 0 || layoutHeight <= 0) return;

      setViewerSize((prev) => {
        if (
          Math.abs(prev.width - layoutWidth) < 1 &&
          Math.abs(prev.height - layoutHeight) < 1
        ) {
          return prev;
        }
        return { width: layoutWidth, height: layoutHeight };
      });
    }, []);

    const renderImage = useCallback((imageUrl: string) => {
      return (
        <Image
          source={{ uri: imageUrl }}
          style={{ flex: 1, width: "100%", height: "100%" }}
          resizeMode="contain"
        />
      );
    }, []);

    const total = totalCount || images.length;

    return (
      <View style={styles.root}>
        {total > 1 ? (
          <View style={styles.counter}>
            <AppText size={12.5} weight="bold" color="white">
              {`${Math.min(currentIndex + 1, total)} / ${total}`}
            </AppText>
          </View>
        ) : null}
        <View style={styles.root} onLayout={handleViewerLayout}>
          <GestureViewer
            id={viewerId}
            data={imageUris}
            initialIndex={0}
            width={viewerSize.width}
            height={viewerSize.height}
            renderItem={renderImage}
            ListComponent={ScrollView}
            dismiss={{ enabled: false }}
            backdropStyle={styles.clear}
            containerStyle={styles.clear}
            listProps={{
              showsHorizontalScrollIndicator: false,
              removeClippedSubviews: true,
            }}
            maxZoomScale={2.5}
            enableHorizontalSwipe
            enablePinchZoom
            enableDoubleTapZoom
          />
        </View>
      </View>
    );
  },
);

const styles = StyleSheet.create({
  root: { flex: 1 },
  clear: { backgroundColor: "transparent" },
  counter: {
    position: "absolute",
    top: s(12),
    right: s(12),
    zIndex: 1,
    paddingHorizontal: s(10),
    paddingVertical: s(4),
    borderRadius: s(12),
    backgroundColor: "rgba(18, 49, 141, 0.7)",
  },
});
