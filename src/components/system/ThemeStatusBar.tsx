import React, { useEffect } from "react";
import { Platform, StatusBar } from "react-native";
import SystemNavigationBar from "react-native-system-navigation-bar";
import { useTheme } from "@/src/context/ThemeContext";
import { usePalette } from "@/src/theme";

/**
 * Status bar icons are always light, because every screen starts with the
 * blue header. The Android navigation bar follows the color scheme.
 */
const ThemeStatusBar: React.FC = () => {
  const { isDark } = useTheme();
  const navigationColor = usePalette().sheet[1];
  const systemBarMode = isDark ? "light" : "dark";

  useEffect(() => {
    StatusBar.setBarStyle("light-content", true);
    // On Android 11+ this call makes React Native set
    // `decorFitsSystemWindows(true)`, which turns edge-to-edge off for the
    // whole activity. The bars are already visible there on launch.
    if (Platform.OS === "android") return;
    StatusBar.setHidden(false, "none");
  }, []);

  useEffect(() => {
    if (Platform.OS !== "android") return;

    void SystemNavigationBar.setBarMode(systemBarMode, "navigation").catch(
      () => undefined,
    );
    void SystemNavigationBar.setNavigationColor(
      navigationColor,
      systemBarMode,
      "navigation",
    ).catch(() => undefined);
  }, [navigationColor, systemBarMode]);

  // Keep this controller imperative-only. Rendering a persistent native
  // StatusBar view alongside screen-level StatusBar instances can trigger
  // Fabric's "Attempt to recycle a mounted view" crash on iOS.
  return null;
};

export default ThemeStatusBar;
