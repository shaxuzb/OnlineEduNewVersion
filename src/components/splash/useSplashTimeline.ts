import * as SplashScreen from "expo-splash-screen";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Easing,
  runOnJS,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import {
  EXIT_MS,
  LOGO_TIMEOUT_MS,
  MIN_VISIBLE_MS,
  NATIVE_FADE_MS,
} from "./constants";

/** Native splash → entrance → waits for the app → fade out. */
export const useSplashTimeline = (isReady: boolean, onFinish: () => void) => {
  const [isLogoShown, setIsLogoShown] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [canLeave, setCanLeave] = useState(false);
  const intro = useSharedValue(0);
  const exit = useSharedValue(0);
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;

  const start = useCallback(() => setIsLogoShown(true), []);
  const finish = useCallback(() => onFinishRef.current(), []);

  useEffect(() => {
    const timer = setTimeout(start, LOGO_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [start]);

  useEffect(() => {
    if (!isLogoShown) return;
    SplashScreen.hide();
    const introTimer = setTimeout(() => {
      setHasStarted(true);
      intro.value = withSpring(1, { damping: 14, stiffness: 120, mass: 0.9 });
    }, NATIVE_FADE_MS);
    const leaveTimer = setTimeout(
      () => setCanLeave(true),
      NATIVE_FADE_MS + MIN_VISIBLE_MS,
    );
    return () => {
      clearTimeout(introTimer);
      clearTimeout(leaveTimer);
    };
  }, [intro, isLogoShown]);

  const isLeaving = canLeave && isReady;

  useEffect(() => {
    if (!isLeaving) return;
    exit.value = withTiming(
      1,
      { duration: EXIT_MS, easing: Easing.in(Easing.quad) },
      () => runOnJS(finish)(),
    );
  }, [exit, finish, isLeaving]);

  return { hasStarted, isLeaving, intro, exit, start };
};
