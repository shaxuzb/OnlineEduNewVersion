import React, { memo, useEffect, useRef, useState } from "react";
import { LayoutChangeEvent, Pressable, StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import AppText from "@/src/components/ui/AppText";
import GradientSurface from "@/src/components/ui/GradientSurface";
import { gloss, GradientStops, s, usePalette } from "@/src/theme";

type SegmentedTab = {
  key: string | number;
  label: string;
  /** Colors of the thumb and of its text while this tab is chosen. */
  colors: GradientStops;
  glow: string;
  ink: string;
};

type SegmentedTabsProps = {
  items: SegmentedTab[];
  selectedIndex: number;
  onSelect: (index: number) => void;
};

const SPRING = { damping: 20, stiffness: 220 };

/** Pill tabs; a thumb in the chosen tab's own color springs to it. */
const SegmentedTabs = ({
  items,
  selectedIndex,
  onSelect,
}: SegmentedTabsProps) => {
  const palette = usePalette();
  const [width, setWidth] = useState(0);
  const offset = useSharedValue(0);
  const placedSegmentRef = useRef(0);
  const segment = items.length > 0 ? width / items.length : 0;
  const selected = items[selectedIndex];

  useEffect(() => {
    const target = Math.max(selectedIndex, 0) * segment;
    // The first position, or one after a new width, is not a movement.
    offset.value =
      placedSegmentRef.current === segment
        ? withSpring(target, SPRING)
        : target;
    placedSegmentRef.current = segment;
  }, [offset, segment, selectedIndex]);

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: offset.value }],
  }));

  return (
    <View
      accessibilityRole="tablist"
      onLayout={(event: LayoutChangeEvent) =>
        setWidth(event.nativeEvent.layout.width - PADDING * 2)
      }
      style={[
        styles.track,
        { backgroundColor: palette.inset, borderColor: palette.insetBorder },
      ]}
    >
      {segment > 0 && selected ? (
        <Animated.View
          pointerEvents="none"
          style={[styles.thumb, { width: segment }, thumbStyle]}
        >
          <GradientSurface
            colors={selected.colors}
            start={{ x: 0.2, y: 0 }}
            end={{ x: 0.8, y: 1 }}
            radius={THUMB_HEIGHT / 2}
            shadow={`0px 5px 12px 0px ${selected.glow}`}
            inset={gloss(0.5)}
            contentStyle={styles.fill}
          />
        </Animated.View>
      ) : null}
      {items.map((item, index) => {
        const active = index === selectedIndex;
        return (
          <Pressable
            key={item.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onSelect(index)}
            style={({ pressed }) => [
              styles.tab,
              pressed && !active && styles.pressed,
            ]}
          >
            <AppText
              size={14.5}
              weight={active ? "bold" : "semibold"}
              color={active ? item.ink : "muted"}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.75}
            >
              {item.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
};

/** Inner space around the thumb, the border included. */
const PADDING = s(5);
const HEIGHT = s(54);
const THUMB_HEIGHT = HEIGHT - PADDING * 2;

const styles = StyleSheet.create({
  track: {
    height: HEIGHT,
    borderRadius: HEIGHT / 2,
    borderWidth: 1,
    padding: PADDING - 1,
    flexDirection: "row",
  },
  // Placed inside the border, so the border width is already counted.
  thumb: { position: "absolute", left: PADDING - 1, top: PADDING - 1 },
  fill: { height: THUMB_HEIGHT },
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: s(6),
  },
  pressed: { opacity: 0.6 },
});

export default memo(SegmentedTabs);
