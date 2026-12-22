import * as SplashScreen from "expo-splash-screen";
import React, { useEffect } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { s, usePalette } from "@/src/theme";
import Appear from "../ui/Appear";
import AppText from "../ui/AppText";
import Art from "../ui/Art";

const SPLASH_HIDE_DELAY_MS = 100;

/** Shown while the saved session is checked at launch. */
const LoadingScreen = () => {
  useEffect(() => {
    const timer = setTimeout(() => {
      void SplashScreen.hideAsync();
    }, SPLASH_HIDE_DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <LinearGradient colors={usePalette().header} style={styles.container}>
      <Appear kind="pop">
        <Art name="logo" size={250} height={56} />
      </Appear>
      <View style={styles.status}>
        <ActivityIndicator size="large" color="#FFFFFF" />
        <AppText size={16} weight="semibold" color="white">
          Tekshirilmoqda...
        </AppText>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center" },
  status: {
    position: "absolute",
    bottom: s(90),
    alignItems: "center",
    gap: s(14),
  },
});

export default LoadingScreen;
