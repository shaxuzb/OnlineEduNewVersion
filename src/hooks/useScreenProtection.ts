import * as ScreenCapture from "expo-screen-capture";
import { useCallback, useRef } from "react";
import { InteractionManager, Platform } from "react-native";
import ScreenGuardModule from "react-native-screenguard";

interface ScreenProtectionOptions {
  /** iOS: wait for the navigation animation before touching the native guard. */
  afterInteractions?: boolean;
}

/**
 * Blocks screenshots and screen recording of paid content.
 * Android sets the secure window flag; iOS blurs the captured picture.
 * Returns a stable setter: turn it on when the content shows, off on leave.
 */
export function useScreenProtection({
  afterInteractions = false,
}: ScreenProtectionOptions = {}) {
  const enabledRef = useRef(false);
  const requestIdRef = useRef(0);

  return useCallback(
    (enabled: boolean) => {
      if (Platform.OS === "android") {
        const change = enabled
          ? ScreenCapture.preventScreenCaptureAsync()
          : ScreenCapture.allowScreenCaptureAsync();
        change.catch(console.warn);
        return;
      }
      if (Platform.OS !== "ios" || enabledRef.current === enabled) return;

      enabledRef.current = enabled;
      const requestId = ++requestIdRef.current;
      // A newer request, or a switch-off, makes this one obsolete.
      const isStale = () =>
        requestIdRef.current !== requestId || (enabled && !enabledRef.current);

      const apply = async () => {
        if (isStale()) return;
        try {
          if (!enabled) {
            await ScreenGuardModule.unregister();
            return;
          }
          try {
            await ScreenGuardModule.unregister();
          } catch {}
          await ScreenGuardModule.initSettings({
            displayScreenGuardOverlay: false,
            timeAfterResume: 500,
            getScreenshotPath: false,
          });
          if (isStale()) return;
          await ScreenGuardModule.registerWithBlurView({ radius: 20 });
        } catch (error) {
          console.warn("Screen protection error:", error);
        }
      };

      if (afterInteractions) {
        InteractionManager.runAfterInteractions(() => void apply());
      } else {
        void apply();
      }
    },
    [afterInteractions],
  );
}
