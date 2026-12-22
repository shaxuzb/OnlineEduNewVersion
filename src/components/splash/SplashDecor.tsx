import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import { IllustrationName, s } from "@/src/theme";
import Appear from "../ui/Appear";
import Art from "../ui/Art";
import Ball from "../ui/Ball";
import Floating from "../ui/Floating";

type Badge = { art: IllustrationName; size: number; x: number; y: number };

/** One badge per subject. `x` and `y` are measured from the logo's center. */
const BADGES: Badge[] = [
  { art: "badgeAlgebra", size: 88, x: -98, y: -150 },
  { art: "badgeGeometriya", size: 72, x: 104, y: -122 },
  { art: "badgeMajburiy", size: 72, x: -104, y: 128 },
  { art: "badgeSertifikat", size: 88, x: 96, y: 152 },
];

const BADGE_STEP_MS = 80;

/** Subject badges and spheres that pop in around the logo. */
const SplashDecor = () => (
  <View pointerEvents="none" style={styles.origin}>
    <Appear style={styles.origin} delay={120}>
      <Ball tone="violet" size={20} style={place(20, 22, -196)} />
      <Ball tone="blue" size={14} style={place(14, -146, -58)} />
      <Ball tone="amber" size={16} style={place(16, 146, 48)} />
      <Ball tone="blue" size={22} style={place(22, -14, 204)} />
    </Appear>
    {BADGES.map(({ art, size, x, y }, index) => (
      <Appear
        key={art}
        kind="pop"
        delay={index * BADGE_STEP_MS}
        style={[styles.badge, place(size, x, y)]}
      >
        <Floating distance={6} duration={2000 + index * 250}>
          <Art name={art} size={size} />
        </Floating>
      </Appear>
    ))}
  </View>
);

const place = (size: number, x: number, y: number) => ({
  left: s(x) - s(size) / 2,
  top: s(y) - s(size) / 2,
});

const styles = StyleSheet.create({
  /** Zero-size point in the middle of the screen. */
  origin: { position: "absolute", width: 0, height: 0 },
  badge: { position: "absolute" },
});

export default memo(SplashDecor);
