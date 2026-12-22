import React, { memo } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import LinearGradient from "@/src/components/ui/LinearGradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AppText from "@/src/components/ui/AppText";
import GlassButton from "@/src/components/ui/GlassButton";
import Icon, { IconName } from "@/src/components/ui/Icon";
import PressableScale from "@/src/components/ui/PressableScale";
import { gloss, s } from "@/src/theme";
import type { SkipSide } from "../hooks/useSkipSeek";
import type { PlaybackClock } from "../utils/playbackClock";
import ProgressBar from "./ProgressBar";
import { VIDEO } from "./videoTheme";
import { liteShadow } from "@/src/utils/devicePerformance";

type VideoControlsProps = {
  title: string;
  clock: PlaybackClock;
  isPaused: boolean;
  hasEnded: boolean;
  isBuffering: boolean;
  /** Hides everything except going back. */
  hasFailed: boolean;
  isFullscreen: boolean;
  rate: number;
  onBack: () => void;
  onPlayPause: () => void;
  onSkip: (side: SkipSide) => void;
  onToggleFullscreen: () => void;
  onOpenSpeed: () => void;
  onSlidingChange: (isSliding: boolean) => void;
  onSeek: (seconds: number) => void;
};

const VideoControls = (props: VideoControlsProps) => {
  const insets = useSafeAreaInsets();
  // Every edge counts: in landscape the notch is on the side.
  const side = {
    paddingLeft: Math.max(insets.left, s(16)),
    paddingRight: Math.max(insets.right, s(16)),
  };
  const mainIcon: IconName = props.hasEnded
    ? "replay"
    : props.isPaused
      ? "play"
      : "pause";

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {props.hasFailed ? null : (
        <View style={styles.center} pointerEvents="box-none">
          <SkipButton side="left" onSkip={props.onSkip} />
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel={
              props.hasEnded
                ? "Boshidan ko‘rish"
                : props.isPaused
                  ? "Davom ettirish"
                  : "To‘xtatish"
            }
            onPress={props.onPlayPause}
            pressedScale={0.92}
            style={styles.play}
          >
            <LinearGradient
              colors={["#5B9BFF", "#1F5CF5"]}
              style={styles.playFill}
            >
              {props.isBuffering && !props.isPaused ? (
                <ActivityIndicator size="large" color="#FFFFFF" />
              ) : (
                <Icon name={mainIcon} size={34} color="#FFFFFF" />
              )}
            </LinearGradient>
          </PressableScale>
          <SkipButton side="right" onSkip={props.onSkip} />
        </View>
      )}

      <LinearGradient
        pointerEvents="box-none"
        colors={[VIDEO.scrim, VIDEO.scrimEnd]}
        style={[styles.top, side, { paddingTop: Math.max(insets.top, s(10)) }]}
      >
        <GlassButton
          icon="chevronLeft"
          iconSize={22}
          strokeWidth={2.6}
          accessibilityLabel="Orqaga"
          onPress={props.onBack}
          style={styles.touch}
        />
        <AppText
          accessibilityRole="header"
          size={16}
          weight="bold"
          color="white"
          align="center"
          numberOfLines={2}
          style={styles.title}
        >
          {props.title}
        </AppText>
        {props.hasFailed ? (
          <View style={styles.spacer} />
        ) : (
          <GlassButton
            label={`${props.rate}x`}
            accessibilityLabel={`Tezlik ${props.rate}`}
            onPress={props.onOpenSpeed}
            style={styles.touch}
          />
        )}
      </LinearGradient>

      {props.hasFailed ? null : (
        <LinearGradient
          pointerEvents="box-none"
          colors={[VIDEO.scrimEnd, VIDEO.scrim]}
          style={[
            styles.bottom,
            side,
            { paddingBottom: Math.max(insets.bottom, s(12)) },
          ]}
        >
          <ProgressBar
            clock={props.clock}
            onSlidingChange={props.onSlidingChange}
            onSeek={props.onSeek}
          />
          <GlassButton
            icon={props.isFullscreen ? "shrink" : "fullscreen"}
            iconSize={20}
            accessibilityLabel={
              props.isFullscreen ? "Kichraytirish" : "To‘liq ekran"
            }
            onPress={props.onToggleFullscreen}
            style={styles.touch}
          />
        </LinearGradient>
      )}
    </View>
  );
};

const SkipButton = ({
  side,
  onSkip,
}: {
  side: SkipSide;
  onSkip: (side: SkipSide) => void;
}) => (
  <PressableScale
    accessibilityRole="button"
    accessibilityLabel={
      side === "left" ? "10 soniya orqaga" : "10 soniya oldinga"
    }
    hitSlop={10}
    onPress={() => onSkip(side)}
    pressedScale={0.88}
    style={styles.skip}
  >
    <Icon
      name={side === "left" ? "replay" : "forward"}
      size={34}
      strokeWidth={2.2}
      color="#FFFFFF"
    />
    <AppText size={10.5} weight="bold" color="white" style={styles.skipText}>
      10
    </AppText>
  </PressableScale>
);

const PLAY = s(76);
const SKIP = s(56);

const styles = StyleSheet.create({
  center: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: s(28),
  },
  play: {
    width: PLAY,
    height: PLAY,
    borderRadius: PLAY / 2,
    backgroundColor: "#1F5CF5",
    boxShadow: liteShadow("0px 12px 28px 0px rgba(31, 92, 245, 0.45)"),
  },
  playFill: {
    flex: 1,
    borderRadius: PLAY / 2,
    alignItems: "center",
    justifyContent: "center",
    boxShadow: gloss(0.5),
  },
  skip: {
    width: SKIP,
    height: SKIP,
    borderRadius: SKIP / 2,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(4, 12, 40, 0.45)",
  },
  skipText: { position: "absolute" },
  top: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: s(10),
    paddingBottom: s(28),
  },
  title: { flex: 1 },
  spacer: { width: s(42) },
  touch: { backgroundColor: VIDEO.touch },
  bottom: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: s(12),
    paddingTop: s(28),
  },
});

export default memo(VideoControls);
