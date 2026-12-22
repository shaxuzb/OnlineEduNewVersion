import React, { memo, useEffect, useId } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedProps,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Defs, LinearGradient, Stop } from "react-native-svg";
import { s } from "@/src/theme";
import AppText from "./AppText";
import { liteShadow } from "@/src/utils/devicePerformance";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const RADIUS = 40.5;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

type ProgressRingProps = {
  /** Design size at 390 wide. */
  size: number;
  /** 0–100. */
  percent: number;
  /** Text in the middle: the percent unless something else matters more. */
  value?: string;
  caption?: string;
};

/** White ring with a blue core and an amber arc that fills on mount. */
const ProgressRing = ({ size, percent, value, caption }: ProgressRingProps) => {
  const clamped = Math.min(100, Math.max(0, percent || 0));
  const box = s(size);
  const progress = useSharedValue(0);
  // Unique per ring: two rings on screen must not share gradients.
  const id = useId().replace(/:/g, "");
  const text = value ?? `${Math.round(clamped)}%`;

  useEffect(() => {
    progress.value = withDelay(
      150,
      withTiming(clamped / 100, {
        duration: 900,
        easing: Easing.out(Easing.cubic),
      }),
    );
  }, [clamped, progress]);

  const arcProps = useAnimatedProps(() => ({
    strokeDashoffset: CIRCUMFERENCE * (1 - progress.value),
  }));

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={caption ? `${text}, ${caption}` : text}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped) }}
      style={[styles.disc, { width: box, height: box, borderRadius: box / 2 }]}
    >
      <Svg
        width={box}
        height={box}
        viewBox="0 0 100 100"
        style={StyleSheet.absoluteFill}
      >
        <Defs>
          <LinearGradient id={`${id}-track`} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#FFFFFF" />
            <Stop offset="1" stopColor="#D5E2FF" />
          </LinearGradient>
          <LinearGradient id={`${id}-core`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#3D80FF" />
            <Stop offset="1" stopColor="#1B58EC" />
          </LinearGradient>
        </Defs>
        <Circle cx="50" cy="50" r="38" fill={`url(#${id}-core)`} />
        <Circle
          cx="50"
          cy="50"
          r={RADIUS}
          stroke={`url(#${id}-track)`}
          strokeWidth="7"
          fill="none"
        />
        {clamped > 0 ? (
          <AnimatedCircle
            cx="50"
            cy="50"
            r={RADIUS}
            stroke="#FFC238"
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={`${CIRCUMFERENCE} ${CIRCUMFERENCE}`}
            animatedProps={arcProps}
            fill="none"
            // Start the arc at 12 o'clock.
            rotation={-90}
            origin="50, 50"
          />
        ) : null}
      </Svg>
      <AppText
        size={size * 0.25}
        weight="bold"
        color="white"
        numberOfLines={1}
        adjustsFontSizeToFit
        style={styles.value}
      >
        {text}
      </AppText>
      {caption ? (
        <AppText size={12.5} weight="semibold" color="white">
          {caption}
        </AppText>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  disc: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 255, 255, 0.62)",
    boxShadow: liteShadow("0px 14px 30px 0px rgba(8, 32, 140, 0.28)"),
  },
  value: {
    maxWidth: "62%",
    textShadowColor: "rgba(8, 32, 140, 0.35)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 5,
  },
});

export default memo(ProgressRing);
