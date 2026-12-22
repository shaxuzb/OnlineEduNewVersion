import React, { memo, useEffect, useState } from "react";
import { LayoutChangeEvent, Pressable, StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import AppText from "@/src/components/ui/AppText";
import { s, usePalette } from "@/src/theme";

type SegmentedTabsProps = {
  items: { key: string | number; label: string }[];
  selectedIndex: number;
  onSelect: (index: number) => void;
};

/** Pill tabs; the white thumb springs to the chosen one. */
const SegmentedTabs = ({
  items,
  selectedIndex,
  onSelect,
}: SegmentedTabsProps) => {
  const palette = usePalette();
  const [width, setWidth] = useState(0);
  const offset = useSharedValue(0);
  const segment = items.length > 0 ? width / items.length : 0;

  useEffect(() => {
    offset.value = withSpring(Math.max(selectedIndex, 0) * segment, {
      damping: 20,
      stiffness: 220,
    });
  }, [offset, segment, selectedIndex]);

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: offset.value }],
  }));

  return (
    <View
      accessibilityRole="tablist"
      onLayout={(event: LayoutChangeEvent) =>
        setWidth(event.nativeEvent.layout.width - s(8))
      }
      style={[styles.track, { backgroundColor: palette.inset }]}
    >
      {segment > 0 ? (
        <Animated.View
          style={[
            styles.thumb,
            { width: segment, backgroundColor: palette.card },
            thumbStyle,
          ]}
        />
      ) : null}
      {items.map((item, index) => {
        const active = index === selectedIndex;
        return (
          <Pressable
            key={item.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onSelect(index)}
            style={styles.tab}
          >
            <AppText
              size={14.5}
              weight="bold"
              color={active ? "heading" : "muted"}
              numberOfLines={1}
            >
              {item.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  track: {
    height: s(50),
    borderRadius: s(25),
    padding: s(4),
    flexDirection: "row",
    boxShadow: "inset 0px 2px 4px 0px rgba(37, 74, 190, 0.12)",
  },
  thumb: {
    position: "absolute",
    left: s(4),
    top: s(4),
    bottom: s(4),
    borderRadius: s(21),
    boxShadow: "0px 5px 12px 0px rgba(37, 74, 190, 0.18)",
  },
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: s(4),
  },
});

export default memo(SegmentedTabs);
