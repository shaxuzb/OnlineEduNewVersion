import * as ScreenOrientation from "expo-screen-orientation";
import { useCallback, useState } from "react";

const { OrientationLock } = ScreenOrientation;

export const useFullscreen = () => {
  const [isFullscreen, setIsFullscreen] = useState(false);

  const setFullscreen = useCallback(async (next: boolean) => {
    try {
      await ScreenOrientation.lockAsync(
        next ? OrientationLock.LANDSCAPE : OrientationLock.PORTRAIT_UP,
      );
      setIsFullscreen(next);
    } catch (error) {
      console.warn("Orientation change failed:", error);
    }
  }, []);

  return { isFullscreen, setFullscreen };
};
