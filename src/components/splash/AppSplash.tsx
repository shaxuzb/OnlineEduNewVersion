import { Image } from "expo-image";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Appearance,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import LinearGradient from "@/src/components/ui/LinearGradient";
import Animated, {
  interpolate,
  useAnimatedStyle,
} from "react-native-reanimated";
import { illustrations, s, usePalette } from "@/src/theme";
import Appear from "../ui/Appear";
import {
  LOADER_DELAY_MS,
  LOGO_RATIO,
  LOGO_START_SCALE,
  nativeSplashColor,
} from "./constants";
import SplashDecor from "./SplashDecor";
import { useSplashTimeline } from "./useSplashTimeline";

type AppSplashProps = {
  /** The app under the splash has what it needs for its first screen. */
  isReady: boolean;
  onFinish: () => void;
};

/**
 * Takes over from the native splash. The native splash is only the brand
 * color (some Android launchers, MIUI among them, draw a native logo as a
 * small square), so the first frame here is that same color and the logo
 * fades and grows in on top of it.
 */
const AppSplash = ({ isReady, onFinish }: AppSplashProps) => {
  const palette = usePalette();
  const { width } = useWindowDimensions();
  // The native splash follows the system, the app may use its own theme.
  const [startColor] = useState(() =>
    nativeSplashColor(Appearance.getColorScheme()),
  );
  const { hasStarted, isLeaving, intro, exit, start } = useSplashTimeline(
    isReady,
    onFinish,
  );

  const logoWidth = Math.min(s(250), width - s(56));

  const containerStyle = useAnimatedStyle(() => ({ opacity: 1 - exit.value }));
  const backgroundStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, Math.max(0, intro.value)),
  }));
  // Gone before the background, so nothing ghosts over the first screen.
  const stageStyle = useAnimatedStyle(() => ({
    opacity: Math.max(0, 1 - exit.value * 2.5),
    transform: [{ scale: 1 + exit.value * 0.12 }],
  }));
  const logoStyle = useAnimatedStyle(() => ({
    opacity: interpolate(intro.value, [0, 0.6], [0, 1], "clamp"),
    transform: [
      { scale: interpolate(intro.value, [0, 1], [LOGO_START_SCALE, 1]) },
    ],
  }));

  return (
    <Animated.View
      pointerEvents={isLeaving ? "none" : "auto"}
      style={[
        StyleSheet.absoluteFill,
        styles.container,
        { backgroundColor: startColor },
        containerStyle,
      ]}
    >
      <Animated.View style={[StyleSheet.absoluteFill, backgroundStyle]}>
        <LinearGradient colors={palette.header} style={styles.fill} />
      </Animated.View>

      <Animated.View
        style={[StyleSheet.absoluteFill, styles.center, stageStyle]}
      >
        {hasStarted ? <SplashDecor /> : null}
        <Animated.View style={logoStyle}>
          <Image
            source={illustrations.logo}
            contentFit="contain"
            cachePolicy="memory"
            accessibilityLabel="MATH ME"
            onLoad={start}
            onError={start}
            style={{ width: logoWidth, height: logoWidth * LOGO_RATIO }}
          />
        </Animated.View>
      </Animated.View>

      {hasStarted ? (
        <View style={styles.loader}>
          <Appear delay={LOADER_DELAY_MS}>
            <ActivityIndicator size="small" color="#FFFFFF" />
          </Appear>
        </View>
      ) : null}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: { zIndex: 20 },
  fill: { flex: 1 },
  center: { alignItems: "center", justifyContent: "center" },
  loader: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: s(72),
    alignItems: "center",
  },
});

export default AppSplash;
