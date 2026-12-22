import React, { useCallback, useEffect, useRef, useState } from "react";
import { BackHandler, Platform, StyleSheet, View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Video, {
  OnLoadData,
  OnProgressData,
  VideoRef,
  ViewType,
} from "react-native-video";
import { useFullscreen } from "../hooks/useFullscreen";
import { SkipSide, useSkipSeek } from "../hooks/useSkipSeek";
import { useVideoGestures } from "../hooks/useVideoGestures";
import { useVideoSource } from "../hooks/useVideoSource";
import {
  createPlaybackClock,
  isStaleProgress,
  PendingSeek,
} from "../utils/playbackClock";
import SkipHint from "./SkipHint";
import SpeedMenu from "./SpeedMenu";
import VideoControls from "./VideoControls";
import VideoError from "./VideoError";

const CONTROLS_HIDE_DELAY = 3500;

type VideoPlayerCoreProps = {
  lessonTitle: string;
  videoFileId: string;
  onBack: () => void;
};

/** The lesson video with its controls, shared by both platforms. */
const VideoPlayerCore = ({
  lessonTitle,
  videoFileId,
  onBack,
}: VideoPlayerCoreProps) => {
  const videoRef = useRef<VideoRef>(null);
  const [clock] = useState(createPlaybackClock);
  const pendingSeekRef = useRef<PendingSeek>(null);
  const isSlidingRef = useRef(false);

  const [isPaused, setIsPaused] = useState(false);
  const [hasEnded, setHasEnded] = useState(false);
  const [isBuffering, setIsBuffering] = useState(true);
  const [isSliding, setIsSliding] = useState(false);
  const [isSpeedOpen, setIsSpeedOpen] = useState(false);
  const [rate, setRate] = useState(1);
  const [areControlsVisible, setAreControlsVisible] = useState(true);
  /** Every action restarts the countdown that hides the controls. */
  const [activity, setActivity] = useState(0);
  const touch = useCallback(() => setActivity((value) => value + 1), []);

  const { isFullscreen, setFullscreen } = useFullscreen();
  const getPosition = useCallback(() => clock.get().current, [clock]);
  const { source, attempt, hasFailed, handleError, retry } = useVideoSource(
    videoFileId,
    getPosition,
  );

  // ── seeking ──────────────────────────────────────────────
  const seek = useCallback(
    (seconds: number) => {
      const { duration } = clock.get();
      if (duration <= 0) return;
      const target = Math.min(duration, Math.max(0, seconds));
      pendingSeekRef.current = { target, at: Date.now() };
      clock.set({ current: target });
      setHasEnded(false);
      videoRef.current?.seek(target);
    },
    [clock],
  );
  const skipBy = useCallback(
    (seconds: number) => seek(clock.get().current + seconds),
    [clock, seek],
  );
  const { hint, skip, isStreakActive } = useSkipSeek(skipBy);
  const handleSkip = useCallback(
    (side: SkipSide) => {
      touch();
      skip(side);
    },
    [skip, touch],
  );
  const handleSlidingChange = useCallback((next: boolean) => {
    isSlidingRef.current = next;
    setIsSliding(next);
  }, []);

  // ── player events ────────────────────────────────────────
  const handleProgress = useCallback(
    ({ currentTime, playableDuration }: OnProgressData) => {
      if (isSlidingRef.current) return;
      if (isStaleProgress(pendingSeekRef.current, currentTime, Date.now())) {
        return;
      }
      pendingSeekRef.current = null;
      clock.set({
        current: currentTime,
        buffered: Math.max(playableDuration, currentTime),
      });
    },
    [clock],
  );
  const handleLoad = useCallback(
    ({ duration }: OnLoadData) => {
      clock.set({ duration });
      setIsBuffering(false);
    },
    [clock],
  );
  const handleBuffer = useCallback(
    ({ isBuffering: next }: { isBuffering: boolean }) => setIsBuffering(next),
    [],
  );
  const showBuffering = useCallback(() => setIsBuffering(true), []);
  const hideBuffering = useCallback(() => setIsBuffering(false), []);
  const handleEnd = useCallback(() => {
    clock.set({ current: clock.get().duration });
    setHasEnded(true);
    setIsPaused(true);
    setAreControlsVisible(true);
  }, [clock]);

  // ── controls ─────────────────────────────────────────────
  const togglePlay = useCallback(() => {
    touch();
    if (hasEnded) {
      seek(0);
      setIsPaused(false);
    } else {
      setIsPaused((value) => !value);
    }
  }, [hasEnded, seek, touch]);

  // The picture is free for the skip animation, as in other players.
  const handleDoubleTap = useCallback(
    (side: SkipSide) => {
      setAreControlsVisible(false);
      skip(side);
    },
    [skip],
  );
  const handleTap = useCallback(
    (side: SkipSide) => {
      // Right after a double tap every next tap adds ten seconds.
      if (isStreakActive()) handleDoubleTap(side);
      else setAreControlsVisible((value) => !value);
    },
    [handleDoubleTap, isStreakActive],
  );
  const handleSeek = useCallback(
    (seconds: number) => {
      touch();
      seek(seconds);
    },
    [seek, touch],
  );
  const openSpeed = useCallback(() => setIsSpeedOpen(true), []);
  const closeSpeed = useCallback(() => setIsSpeedOpen(false), []);
  const selectRate = useCallback((value: number) => {
    setRate(value);
    setIsSpeedOpen(false);
  }, []);
  const toggleFullscreen = useCallback(() => {
    touch();
    void setFullscreen(!isFullscreen);
  }, [isFullscreen, setFullscreen, touch]);

  // Back leaves the menu, then full screen, then the lesson.
  const goBack = useCallback(() => {
    if (isSpeedOpen) setIsSpeedOpen(false);
    else if (isFullscreen) void setFullscreen(false);
    else onBack();
  }, [isFullscreen, isSpeedOpen, onBack, setFullscreen]);

  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      goBack();
      return true;
    });
    return () => sub.remove();
  }, [goBack]);

  const staysOpen = isPaused || isSliding || isSpeedOpen || hasFailed;
  useEffect(() => {
    if (!areControlsVisible || staysOpen) return;
    const timer = setTimeout(
      () => setAreControlsVisible(false),
      CONTROLS_HIDE_DELAY,
    );
    return () => clearTimeout(timer);
  }, [activity, areControlsVisible, staysOpen]);

  const isShown = areControlsVisible || hasFailed;
  const opacity = useSharedValue(1);
  useEffect(() => {
    opacity.value = withTiming(isShown ? 1 : 0, { duration: 220 });
  }, [isShown, opacity]);
  const controlsStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  const { gesture, handleLayout, zoomStyle } = useVideoGestures(
    handleTap,
    handleDoubleTap,
  );

  return (
    <View style={styles.root}>
      <GestureDetector gesture={gesture}>
        <View collapsable={false} style={styles.stage} onLayout={handleLayout}>
          <Animated.View style={[StyleSheet.absoluteFill, zoomStyle]}>
            {source && !hasFailed ? (
              <Video
                key={attempt}
                ref={videoRef}
                source={source}
                style={StyleSheet.absoluteFill}
                paused={isPaused}
                rate={rate}
                resizeMode="contain"
                // A texture can be zoomed and moved; a surface cannot.
                viewType={
                  Platform.OS === "android" ? ViewType.TEXTURE : undefined
                }
                onProgress={handleProgress}
                onLoadStart={showBuffering}
                onLoad={handleLoad}
                onReadyForDisplay={hideBuffering}
                onBuffer={handleBuffer}
                onEnd={handleEnd}
                onError={handleError}
                maxBitRate={4000000}
                ignoreSilentSwitch="ignore"
                playInBackground={false}
                progressUpdateInterval={500}
              />
            ) : null}
          </Animated.View>
        </View>
      </GestureDetector>

      <SkipHint hint={hint} />
      {hasFailed ? <VideoError onRetry={retry} /> : null}

      {/* Beside the picture, not inside it: a button never counts as a tap. */}
      <Animated.View
        pointerEvents={isShown ? "box-none" : "none"}
        style={[StyleSheet.absoluteFill, controlsStyle]}
      >
        <VideoControls
          title={lessonTitle}
          clock={clock}
          isPaused={isPaused}
          hasEnded={hasEnded}
          isBuffering={isBuffering}
          hasFailed={hasFailed}
          isFullscreen={isFullscreen}
          rate={rate}
          onBack={goBack}
          onPlayPause={togglePlay}
          onSkip={handleSkip}
          onToggleFullscreen={toggleFullscreen}
          onOpenSpeed={openSpeed}
          onSlidingChange={handleSlidingChange}
          onSeek={handleSeek}
        />
      </Animated.View>

      {isSpeedOpen ? (
        <SpeedMenu rate={rate} onSelect={selectRate} onClose={closeSpeed} />
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#000000" },
  stage: { flex: 1, overflow: "hidden", backgroundColor: "#000000" },
});

export default VideoPlayerCore;
