import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { StyleSheet, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import AppText from "@/src/components/ui/AppText";
import { s } from "@/src/theme";
import { formatTime, PlaybackClock } from "../utils/playbackClock";
import { VIDEO } from "./videoTheme";

type ProgressBarProps = {
  clock: PlaybackClock;
  onSlidingChange: (isSliding: boolean) => void;
  onSeek: (seconds: number) => void;
};

const STEP_SECONDS = 10;

/** Time, buffer and position. The thumb follows the finger on the UI thread. */
const ProgressBar = ({ clock, onSlidingChange, onSeek }: ProgressBarProps) => {
  const { current, duration, buffered } = useSyncExternalStore(
    clock.subscribe,
    clock.get,
    clock.get,
  );
  const [scrubTime, setScrubTime] = useState<number | null>(null);
  const width = useSharedValue(0);
  const fraction = useSharedValue(0);
  const isSliding = useSharedValue(false);
  const lastSecond = useSharedValue(-1);

  useEffect(() => {
    if (isSliding.value || duration <= 0) return;
    fraction.value = Math.min(1, current / duration);
  }, [current, duration, fraction, isSliding]);

  const begin = useCallback(() => onSlidingChange(true), [onSlidingChange]);
  const finish = useCallback(
    (value: number, shouldSeek: boolean) => {
      setScrubTime(null);
      onSlidingChange(false);
      if (shouldSeek) onSeek(value);
    },
    [onSeek, onSlidingChange],
  );

  const gesture = useMemo(
    () =>
      Gesture.Pan()
        .minDistance(0)
        .enabled(duration > 0)
        .onStart((event) => {
          isSliding.value = true;
          fraction.value = Math.min(1, Math.max(0, event.x / width.value));
          runOnJS(begin)();
          runOnJS(setScrubTime)(fraction.value * duration);
        })
        .onUpdate((event) => {
          fraction.value = Math.min(1, Math.max(0, event.x / width.value));
          // The label changes once a second, not on every frame.
          const second = Math.floor(fraction.value * duration);
          if (second !== lastSecond.value) {
            lastSecond.value = second;
            runOnJS(setScrubTime)(second);
          }
        })
        .onFinalize((_event, success) => {
          if (!isSliding.value) return;
          isSliding.value = false;
          runOnJS(finish)(fraction.value * duration, success);
        }),
    [begin, duration, finish, fraction, isSliding, lastSecond, width],
  );

  const playedStyle = useAnimatedStyle(() => ({
    width: `${fraction.value * 100}%`,
  }));
  const thumbStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: fraction.value * width.value },
      { scale: withTiming(isSliding.value ? 1.35 : 1, { duration: 120 }) },
    ],
  }));
  const bufferedPercent =
    duration > 0 ? Math.min(100, (buffered / duration) * 100) : 0;

  return (
    <View style={styles.row}>
      <AppText size={13} weight="bold" color="white" style={styles.time}>
        {formatTime(scrubTime ?? current)}
      </AppText>
      <GestureDetector gesture={gesture}>
        <View
          collapsable={false}
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel="Video vaqti"
          accessibilityValue={{
            text: `${formatTime(current)} / ${formatTime(duration)}`,
          }}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={({ nativeEvent }) =>
            onSeek(
              current +
                (nativeEvent.actionName === "increment"
                  ? STEP_SECONDS
                  : -STEP_SECONDS),
            )
          }
          onLayout={(event) => {
            width.value = event.nativeEvent.layout.width;
          }}
          style={styles.touch}
        >
          <View style={styles.track}>
            <View style={[styles.buffered, { width: `${bufferedPercent}%` }]} />
            <Animated.View style={[styles.played, playedStyle]} />
          </View>
          <Animated.View style={[styles.thumb, thumbStyle]} />
        </View>
      </GestureDetector>
      <AppText size={13} weight="bold" color="white" style={styles.time}>
        {formatTime(duration)}
      </AppText>
    </View>
  );
};

const THUMB = s(18);
const TRACK = s(5);

const styles = StyleSheet.create({
  row: { flex: 1, flexDirection: "row", alignItems: "center", gap: s(10) },
  time: { fontVariant: ["tabular-nums"], textAlign: "center" },
  touch: {
    flex: 1,
    height: s(40),
    justifyContent: "center",
    backgroundColor: VIDEO.touch,
  },
  track: {
    height: TRACK,
    borderRadius: TRACK / 2,
    overflow: "hidden",
    backgroundColor: VIDEO.track,
  },
  buffered: {
    ...StyleSheet.absoluteFillObject,
    right: undefined,
    backgroundColor: VIDEO.buffered,
  },
  played: {
    ...StyleSheet.absoluteFillObject,
    right: undefined,
    borderRadius: TRACK / 2,
    backgroundColor: VIDEO.accent,
  },
  thumb: {
    position: "absolute",
    left: -THUMB / 2,
    width: THUMB,
    height: THUMB,
    borderRadius: THUMB / 2,
    backgroundColor: "#FFFFFF",
    borderWidth: s(4),
    borderColor: VIDEO.accent,
  },
});

export default memo(ProgressBar);
