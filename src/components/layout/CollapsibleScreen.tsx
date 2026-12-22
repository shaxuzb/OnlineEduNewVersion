import React, {
  ReactNode,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Animated,
  Platform,
  StyleSheet,
  useAnimatedValue,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AppText from "@/src/components/ui/AppText";
import LinearGradient from "@/src/components/ui/LinearGradient";
import { AccentKey, radius, s, usePalette } from "@/src/theme";
import { HeroContext } from "./heroContext";
import ScreenHeader, { ScreenHeaderProps } from "./ScreenHeader";

const CORNER = radius.xl;
const HEADER_HEIGHT = s(50);
const HEADER_GAP = s(14);
/** Room around the hero for its glow: a hardware layer clips at its edges. */
const BLEED = s(20);

/** Styles that follow the scroll offset without any JS. */
const getMotion = (scrollY: Animated.Value, height: number) => {
  const follow = (from: number, to: number, start: number, end: number) =>
    scrollY.interpolate({
      inputRange: [height * from, height * to],
      outputRange: [start, end],
      extrapolate: "clamp",
    });

  return {
    sheet: {
      transform: [
        {
          translateY: scrollY.interpolate({
            inputRange: [0, height],
            outputRange: [height, 0],
            // Follows a pull past the top too, so no gap opens above the
            // content.
            extrapolateLeft: "extend",
            extrapolateRight: "clamp",
          }),
        },
      ],
    },
    hero: {
      opacity: follow(0.1, 0.7, 1, 0),
      transform: [
        { translateY: follow(0, 1, 0, -height * 0.55) },
        { scale: follow(0, 1, 1, 0.65) },
      ],
    },
    title: { opacity: follow(0.05, 0.3, 1, 0) },
    compact: {
      opacity: follow(0.6, 1, 0, 1),
      transform: [{ translateY: follow(0.6, 1, 18, 0) }],
    },
  };
};

type CollapsibleScreenProps = Omit<ScreenHeaderProps, "center" | "subtitle"> & {
  /** Header in a subject's colors. Blue by default. */
  accent?: AccentKey;
  /** Not touchable: the content scrolls over it. */
  hero: ReactNode;
  /** What stays in the header once the hero is scrolled away. */
  compactTitle: string;
  /** Under the compact title: a plan, or progress. */
  compactDetail?: ReactNode;
  /** Before the compact title, for example a small avatar. Without it the
   * compact title is centered. */
  compactLeading?: ReactNode;
  /** `HeroScrollView`, `HeroSectionList` or `HeroFill`. */
  children: ReactNode;
};

/**
 * A `Screen` whose hero folds into the header as the content scrolls.
 *
 * The content is a plain native scroll view that starts below the hero. The
 * sheet behind it, the hero and the compact title only follow the offset with
 * transforms and opacity, so nothing is laid out again while scrolling.
 *
 * React Native's own `Animated` is used on purpose. Its native driver changes
 * the views directly, while Reanimated 3 commits the whole tree on each frame
 * under the new architecture, which budget phones cannot do in time.
 */
const CollapsibleScreen = ({
  accent,
  hero,
  title,
  compactTitle,
  compactDetail,
  compactLeading,
  children,
  ...header
}: CollapsibleScreenProps) => {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const heroRef = useRef<View>(null);
  const [heroHeight, setHeroHeight] = useState(0);
  const scrollY = useAnimatedValue(0);
  const colors = accent ? palette.tones[accent].gradient : palette.header;
  const headerTop = insets.top + s(2);
  const sheetTop = headerTop + HEADER_HEIGHT + HEADER_GAP;

  // Measured before the first paint, so the content never jumps.
  useLayoutEffect(() => {
    heroRef.current?.measure((_x, _y, _width, height) => {
      if (height) setHeroHeight(height - BLEED * 2);
    });
  }, []);

  const motion = useMemo(
    () => getMotion(scrollY, heroHeight || 1),
    [heroHeight, scrollY],
  );

  const heroState = useMemo(
    () => ({ heroHeight, scrollY }),
    [heroHeight, scrollY],
  );

  return (
    <View style={[styles.root, { backgroundColor: palette.sheet[1] }]}>
      {/* Seen only while iOS pulls the sheet down past its place. */}
      {Platform.OS === "ios" ? (
        <View
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: colors[colors.length - 1] },
          ]}
        />
      ) : null}
      <LinearGradient
        colors={colors}
        start={{ x: 0.35, y: 0 }}
        end={{ x: 0.65, y: 1 }}
        style={[styles.top, { height: sheetTop + heroHeight + CORNER }]}
      />
      <Animated.View
        ref={heroRef}
        // Drawn once: its shadows and art are costly to repaint while it fades.
        renderToHardwareTextureAndroid
        pointerEvents="none"
        onLayout={(event) =>
          setHeroHeight(event.nativeEvent.layout.height - BLEED * 2)
        }
        style={[
          styles.top,
          styles.hero,
          { top: headerTop + HEADER_HEIGHT - BLEED },
          motion.hero,
        ]}
      >
        {hero}
      </Animated.View>

      <View style={{ marginTop: headerTop, height: HEADER_HEIGHT }}>
        <ScreenHeader
          {...header}
          center={
            <View style={styles.center}>
              {title ? (
                <Animated.View style={motion.title}>
                  <AppText
                    accessibilityRole="header"
                    size={19}
                    weight="bold"
                    color="white"
                    align="center"
                    numberOfLines={1}
                  >
                    {title}
                  </AppText>
                </Animated.View>
              ) : null}
              {/* Repeats the hero, so screen readers skip it. */}
              <Animated.View
                renderToHardwareTextureAndroid
                pointerEvents="none"
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
                style={[
                  StyleSheet.absoluteFill,
                  styles.compact,
                  motion.compact,
                ]}
              >
                {compactLeading}
                <View
                  style={[styles.texts, !compactLeading && styles.centered]}
                >
                  <AppText
                    size={16.5}
                    weight="bold"
                    color="white"
                    numberOfLines={1}
                  >
                    {compactTitle}
                  </AppText>
                  {typeof compactDetail === "string" ? (
                    <AppText
                      size={12.5}
                      weight="semibold"
                      color="white"
                      numberOfLines={1}
                    >
                      {compactDetail}
                    </AppText>
                  ) : (
                    compactDetail
                  )}
                </View>
              </Animated.View>
            </View>
          }
        />
      </View>

      <View style={styles.body}>
        <Animated.View style={[StyleSheet.absoluteFill, motion.sheet]}>
          <LinearGradient colors={palette.sheet} style={styles.sheet} />
        </Animated.View>
        <HeroContext.Provider value={heroState}>
          {children}
        </HeroContext.Provider>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  top: { position: "absolute", top: 0, left: 0, right: 0 },
  hero: { paddingVertical: BLEED },
  center: {
    alignSelf: "stretch",
    height: HEADER_HEIGHT,
    justifyContent: "center",
  },
  compact: { flexDirection: "row", alignItems: "center", gap: s(10) },
  texts: { flex: 1, gap: s(1) },
  centered: { alignItems: "center", gap: s(3) },
  body: {
    flex: 1,
    marginTop: HEADER_GAP,
    borderTopLeftRadius: CORNER,
    borderTopRightRadius: CORNER,
    overflow: "hidden",
  },
  sheet: {
    flex: 1,
    borderTopLeftRadius: CORNER,
    borderTopRightRadius: CORNER,
  },
});

export default CollapsibleScreen;
