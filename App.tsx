import "./src/utils/suppressWarnings";
import React, { useEffect } from "react";
import AppNavigation from "./src/navigation/AppNavigation";
import { AuthProvider } from "./src/context/AuthContext";
import { BookmarkProvider } from "./src/context/BookmarkContext";
import { ThemeProvider } from "./src/context/ThemeContext";
import ThemeStatusBar from "./src/components/system/ThemeStatusBar";
import { QueryProvider } from "./src/providers/QueryProvider";
import { ChatRealtimeProvider } from "./src/providers/ChatRealtimeProvider";
import * as SplashScreen from "expo-splash-screen";
import {
  UpdateNotificationSheet,
  useVersionCheck,
} from "./src/modules/app-update";
import AppToast from "./src/components/feedback/AppToast";
import { SafeAreaProvider } from "react-native-safe-area-context";
import AlertHost from "./src/components/alert/AlertHost";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { enableScreens } from "react-native-screens";
import { KeyboardProvider } from "react-native-keyboard-controller";

enableScreens(true);
SplashScreen.preventAutoHideAsync();

export default function App() {
  const { versionInfo, showUpdateSheet, setShowUpdateSheet, dismissUpdate } =
    useVersionCheck();
  const handleUpdateLater = () => {
    dismissUpdate();
  };
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <KeyboardProvider>
        <QueryProvider>
          <ThemeProvider>
            <ThemeStatusBar />
            <AuthProvider>
              <ChatRealtimeProvider>
                <BookmarkProvider>
                  <SafeAreaProvider>
                    <AppNavigation />
                    <AlertHost />
                    <AppToast />
                    {/* Update Notification Bottom Sheet */}
                    {versionInfo && (
                      <UpdateNotificationSheet
                        visible={showUpdateSheet}
                        versionInfo={versionInfo}
                        onClose={() => setShowUpdateSheet(false)}
                        onUpdateLater={handleUpdateLater}
                      />
                    )}
                  </SafeAreaProvider>
                </BookmarkProvider>
              </ChatRealtimeProvider>
            </AuthProvider>
          </ThemeProvider>
        </QueryProvider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}
