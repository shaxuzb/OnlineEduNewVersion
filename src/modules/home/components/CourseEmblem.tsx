import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  RadialGradient,
  Rect,
  Stop,
} from "react-native-svg";
import { SubjectAccent, SubjectAccentKey } from "@/src/theme";
import { SubjectBadge } from "../constants/subjectAppearance";
import SubjectSymbol from "./SubjectSymbol";

/** Tilt of the tile, in degrees. The symbol overlay uses the same angle. */
const TILT = -12;

// Tile geometry in the 0–100 view box.
const FACE = { x: 18, y: 14, width: 54, height: 62, radius: 13 };
const DEPTH_OFFSET = 6;
/** Center of the face after the tilt around (50, 50); the symbol sits here. */
const FACE_CENTER = (() => {
  const angle = (TILT * Math.PI) / 180;
  const dx = FACE.x + FACE.width / 2 - 50;
  const dy = FACE.y + FACE.height / 2 - 50;
  return {
    x: 50 + dx * Math.cos(angle) - dy * Math.sin(angle),
    y: 50 + dx * Math.sin(angle) + dy * Math.cos(angle),
  };
})();

type CourseEmblemProps = {
  badge: SubjectBadge;
  accent: SubjectAccent;
  accentKey: SubjectAccentKey;
  size: number;
};

/**
 * Lit, tilted tile with the subject's symbol: a glossy face, a darker side
 * for depth, a small sphere and a ground shadow. Drawn as vectors, so it
 * stays crisp at any size until the final 3D illustrations replace it.
 */
const CourseEmblem = ({
  badge,
  accent,
  accentKey,
  size,
}: CourseEmblemProps) => {
  // Gradient ids are scoped per accent so several emblems never collide.
  const id = (name: string) => `${accentKey}-${name}`;
  const [light, dark] = accent.gradient;
  // The symbol slightly overhangs the face box so it reads as printed on it.
  const symbolBox = size * (FACE.width / 100) * 1.15;

  return (
    <View style={{ width: size, height: size }} pointerEvents="none">
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Defs>
          <RadialGradient id={id("ground")} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#000000" stopOpacity="0.32" />
            <Stop offset="1" stopColor="#000000" stopOpacity="0" />
          </RadialGradient>
          <LinearGradient id={id("face")} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#FFFFFF" />
            <Stop offset="1" stopColor="#D9E2FF" />
          </LinearGradient>
          <LinearGradient id={id("side")} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={dark} />
            <Stop offset="1" stopColor="#0B1550" stopOpacity="0.85" />
          </LinearGradient>
          <RadialGradient id={id("gloss")} cx="28%" cy="18%" r="70%">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
            <Stop offset="0.55" stopColor="#FFFFFF" stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id={id("sphere")} cx="35%" cy="30%" r="70%">
            <Stop offset="0" stopColor="#FFFFFF" />
            <Stop offset="0.35" stopColor={light} />
            <Stop offset="1" stopColor={dark} />
          </RadialGradient>
        </Defs>

        <Ellipse
          cx="54"
          cy="91"
          rx="36"
          ry="6"
          fill={`url(#${id("ground")})`}
        />

        <G rotation={TILT} origin="50, 50">
          <Rect
            x={FACE.x + DEPTH_OFFSET}
            y={FACE.y + DEPTH_OFFSET}
            width={FACE.width}
            height={FACE.height}
            rx={FACE.radius}
            fill={`url(#${id("side")})`}
          />
          <Rect
            x={FACE.x}
            y={FACE.y}
            width={FACE.width}
            height={FACE.height}
            rx={FACE.radius}
            fill={`url(#${id("face")})`}
          />
          <Rect
            x={FACE.x}
            y={FACE.y}
            width={FACE.width}
            height={FACE.height}
            rx={FACE.radius}
            fill={`url(#${id("gloss")})`}
          />
        </G>

        <Ellipse
          cx="17"
          cy="88"
          rx="9"
          ry="2.2"
          fill={`url(#${id("ground")})`}
        />
        <Circle cx="17" cy="78" r="9.5" fill={`url(#${id("sphere")})`} />
      </Svg>

      <View
        style={[
          styles.symbol,
          {
            width: symbolBox,
            height: symbolBox,
            left: size * (FACE_CENTER.x / 100) - symbolBox / 2,
            top: size * (FACE_CENTER.y / 100) - symbolBox / 2,
            transform: [{ rotate: `${TILT}deg` }],
          },
        ]}
      >
        <SubjectSymbol badge={badge} size={symbolBox} color={dark} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  symbol: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },
});

export default memo(CourseEmblem);
