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
import { formatTime, PlaybackClock, widestTime } from "../utils/playbackClock";
import { VIDEO } from "./videoTheme";

type ProgressBarProps = {
  clock: PlaybackClock;
  onSlidingChange: (isSliding: boolean) => void;
  onSeek: (seconds: number) => void;
};

const STEP_SECONDS = 10;
/** A slow press is still a tap. */
const MAX_PRESS_MS = 10000;

/** Taps slightly above or below the thin line count too. */
const HIT_SLOP = { top: 10, bottom: 10 };

/**
 * Time, buffer and position. A tap anywhere on the line jumps there; a drag
 * moves the thumb on the UI thread and jumps on release.
 */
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
  const isPressed = useSharedValue(false);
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

  // iOS starts a pan only after the finger has moved, so a plain touch needs
  // its own gesture. Whichever wins cancels the other.
  const gesture = useMemo(() => {
    const isReady = duration > 0;
    const follow = (x: number) => {
      "worklet";
      if (width.value <= 0) return;
      fraction.value = Math.min(1, Math.max(0, x / width.value));
    };

    const tap = Gesture.Tap()
      .enabled(isReady)
      .hitSlop(HIT_SLOP)
      .maxDuration(MAX_PRESS_MS)
      .onEnd((event, success) => {
        if (!success) return;
        follow(event.x);
        runOnJS(onSeek)(fraction.value * duration);
      });
    const pan = Gesture.Pan()
      .enabled(isReady)
      .hitSlop(HIT_SLOP)
      .minDistance(4)
      .onBegin(() => {
        isPressed.value = true;
        runOnJS(begin)();
      })
      .onStart((event) => {
        isSliding.value = true;
        lastSecond.value = -1;
        follow(event.x);
        runOnJS(setScrubTime)(fraction.value * duration);
      })
      .onUpdate((event) => {
        follow(event.x);
        // The label changes once a second, not on every frame.
        const second = Math.floor(fraction.value * duration);
        if (second !== lastSecond.value) {
          lastSecond.value = second;
          runOnJS(setScrubTime)(second);
        }
      })
      .onFinalize((_event, success) => {
        const shouldSeek = isSliding.value && success;
        isPressed.value = false;
        isSliding.value = false;
        runOnJS(finish)(fraction.value * duration, shouldSeek);
      });
    return Gesture.Race(pan, tap);
  }, [
    begin,
    duration,
    finish,
    fraction,
    isPressed,
    isSliding,
    lastSecond,
    onSeek,
    width,
  ]);

  const playedStyle = useAnimatedStyle(() => ({
    width: `${fraction.value * 100}%`,
  }));
  const thumbStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: fraction.value * width.value },
      { scale: withTiming(isPressed.value ? 1.4 : 1, { duration: 120 }) },
    ],
  }));
  const trackStyle = useAnimatedStyle(() => ({
    transform: [
      { scaleY: withTiming(isPressed.value ? 1.7 : 1, { duration: 120 }) },
    ],
  }));
  const bubbleStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: fraction.value * width.value }],
  }));
  const bufferedPercent =
    duration > 0 ? Math.min(100, (buffered / duration) * 100) : 0;

  return (
    <View style={styles.row}>
      <TimeLabel seconds={scrubTime ?? current} longest={duration} />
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
          <Animated.View style={[styles.track, trackStyle]}>
            <View style={[styles.buffered, { width: `${bufferedPercent}%` }]} />
            <Animated.View style={[styles.played, playedStyle]} />
          </Animated.View>
          <Animated.View style={[styles.thumb, thumbStyle]} />
          {scrubTime !== null ? (
            <Animated.View
              pointerEvents="none"
              style={[styles.bubble, bubbleStyle]}
            >
              <AppText
                size={13.5}
                weight="bold"
                color="white"
                style={styles.time}
              >
                {formatTime(scrubTime)}
              </AppText>
            </Animated.View>
          ) : null}
        </View>
      </GestureDetector>
      <TimeLabel seconds={duration} longest={duration} />
    </View>
  );
};

/**
 * A time in a box as wide as the video's longest time. "9:59" turning into
 * "10:00" used to widen the label, and the slider next to it jumped.
 */
const TimeLabel = ({
  seconds,
  longest,
}: {
  seconds: number;
  longest: number;
}) => (
  <View>
    <AppText
      size={13}
      weight="bold"
      numberOfLines={1}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.time, styles.sizer]}
    >
      {widestTime(longest)}
    </AppText>
    <View style={styles.timeBox}>
      <AppText
        size={13}
        weight="bold"
        color="white"
        numberOfLines={1}
        ellipsizeMode="clip"
        style={styles.time}
      >
        {formatTime(seconds)}
      </AppText>
    </View>
  </View>
);

const THUMB = s(18);
const TRACK = s(5);
const BUBBLE = s(72);

const styles = StyleSheet.create({
  row: { flex: 1, flexDirection: "row", alignItems: "center", gap: s(10) },
  time: { fontVariant: ["tabular-nums"], textAlign: "center" },
  sizer: { opacity: 0 },
  timeBox: { ...StyleSheet.absoluteFillObject, justifyContent: "center" },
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
  bubble: {
    position: "absolute",
    left: -BUBBLE / 2,
    bottom: s(40),
    width: BUBBLE,
    alignItems: "center",
    paddingVertical: s(5),
    borderRadius: s(12),
    backgroundColor: VIDEO.panel,
  },
});

export default memo(ProgressBar);
