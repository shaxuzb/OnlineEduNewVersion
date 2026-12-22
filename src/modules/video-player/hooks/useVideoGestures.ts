import { useCallback, useMemo } from "react";
import { LayoutChangeEvent } from "react-native";
import { Gesture } from "react-native-gesture-handler";
import {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import type { SkipSide } from "./useSkipSeek";

const MAX_SCALE = 3.5;

const clamp = (value: number, min: number, max: number) => {
  "worklet";
  return Math.min(max, Math.max(min, value));
};

/**
 * Tap shows or hides the controls, double tap skips, two fingers zoom and one
 * finger moves the zoomed picture. All of it runs on the UI thread.
 */
export const useVideoGestures = (
  onTap: (side: SkipSide) => void,
  onDoubleTap: (side: SkipSide) => void,
) => {
  const width = useSharedValue(0);
  const height = useSharedValue(0);
  const scale = useSharedValue(1);
  const startScale = useSharedValue(1);
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const startX = useSharedValue(0);
  const startY = useSharedValue(0);

  // Measured, so halves and edges stay right after turning the phone.
  const handleLayout = useCallback(
    (event: LayoutChangeEvent) => {
      width.value = event.nativeEvent.layout.width;
      height.value = event.nativeEvent.layout.height;
      scale.value = 1;
      x.value = 0;
      y.value = 0;
    },
    [height, scale, width, x, y],
  );

  const gesture = useMemo(() => {
    const keepInside = () => {
      "worklet";
      const maxX = (width.value * (scale.value - 1)) / 2;
      const maxY = (height.value * (scale.value - 1)) / 2;
      x.value = clamp(x.value, -maxX, maxX);
      y.value = clamp(y.value, -maxY, maxY);
    };

    const tap = Gesture.Tap()
      .maxDuration(250)
      .onEnd((event, success) => {
        if (!success) return;
        runOnJS(onTap)(event.x < width.value / 2 ? "left" : "right");
      });
    const doubleTap = Gesture.Tap()
      .numberOfTaps(2)
      .maxDelay(260)
      .onEnd((event, success) => {
        if (!success) return;
        runOnJS(onDoubleTap)(event.x < width.value / 2 ? "left" : "right");
      });
    const pinch = Gesture.Pinch()
      .onStart(() => {
        startScale.value = scale.value;
      })
      .onUpdate((event) => {
        scale.value = clamp(startScale.value * event.scale, 1, MAX_SCALE);
        keepInside();
      })
      .onEnd(() => {
        // Nearly the original size snaps back to it.
        if (scale.value < 1.08) {
          scale.value = withTiming(1);
          x.value = withTiming(0);
          y.value = withTiming(0);
        }
      });
    const pan = Gesture.Pan()
      .averageTouches(true)
      .minDistance(8)
      .onStart(() => {
        startX.value = x.value;
        startY.value = y.value;
      })
      .onUpdate((event) => {
        if (scale.value <= 1) return;
        x.value = startX.value + event.translationX;
        y.value = startY.value + event.translationY;
        keepInside();
      });

    return Gesture.Simultaneous(pinch, pan, Gesture.Exclusive(doubleTap, tap));
  }, [
    height,
    onDoubleTap,
    onTap,
    scale,
    startScale,
    startX,
    startY,
    width,
    x,
    y,
  ]);

  const zoomStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: x.value },
      { translateY: y.value },
      { scale: scale.value },
    ],
  }));

  return { gesture, handleLayout, zoomStyle };
};
