import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import { GUTTER, radius, s, usePalette } from "@/src/theme";
import SkeletonBlock from "./SkeletonBlock";

type ListSkeletonProps = { rows?: number; rowHeight?: number };

/** Placeholder for a list of cards while its data loads. */
const ListSkeleton = ({ rows = 6, rowHeight = 72 }: ListSkeletonProps) => {
  const { skeleton } = usePalette();
  return (
    <View
      accessible
      accessibilityLabel="Yuklanmoqda"
      accessibilityState={{ busy: true }}
      style={styles.list}
    >
      {Array.from({ length: rows }, (_, row) => (
        <SkeletonBlock
          key={row}
          color={skeleton}
          height={s(rowHeight)}
          radius={radius.lg}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  list: { gap: s(11), paddingHorizontal: GUTTER, paddingTop: s(20) },
});

export default memo(ListSkeleton);
