import NetInfo from "@react-native-community/netinfo";
import { DefaultTheme, NavigationContainer } from "@react-navigation/native";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { View } from "react-native";
import LoadingScreen from "@/src/components/feedback/LoadingScreen";
import NoConnection from "@/src/components/feedback/NoConnection";
import { useAuth } from "@/src/context/AuthContext";
import { useTheme } from "@/src/context/ThemeContext";
import { PurchaseModal, PurchaseProvider } from "@/src/modules/purchases";
import { isNetworkUsable } from "@/src/services/api/networkState";
import { AuthStackNavigator } from "./AuthStackNavigator";
import { MainStackNavigator } from "./MainStackNavigator";

export default function AppNavigation() {
  const { isAuthenticated, isLoading } = useAuth();
  const { theme } = useTheme();
  const [isOnline, setIsOnline] = useState(true);

  const navigationTheme = useMemo(
    () => ({
      ...DefaultTheme,
      dark: theme.isDark,
      colors: {
        ...DefaultTheme.colors,
        background: theme.colors.background,
      },
    }),
    [theme.colors.background, theme.isDark],
  );

  const applyNetworkState = useCallback(
    (state: {
      isConnected: boolean | null;
      isInternetReachable: boolean | null;
    }) => {
      const next = isNetworkUsable(state);
      setIsOnline((previous) => (previous === next ? previous : next));
    },
    [],
  );

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(applyNetworkState);
    void NetInfo.fetch().then(applyNetworkState);
    return () => unsubscribe();
  }, [applyNetworkState]);

  const handleRetry = useCallback(async () => {
    applyNetworkState(await NetInfo.fetch());
  }, [applyNetworkState]);

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <View style={{ flex: 1 }}>
      <NavigationContainer theme={navigationTheme}>
        <PurchaseProvider>
          {isAuthenticated ? <MainStackNavigator /> : <AuthStackNavigator />}
          <PurchaseModal />
        </PurchaseProvider>
      </NavigationContainer>
      {!isOnline && <NoConnection onRetry={handleRetry} />}
    </View>
  );
}
