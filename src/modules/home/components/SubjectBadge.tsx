import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import Svg, { Circle, Defs, RadialGradient, Stop } from "react-native-svg";
import { GradientStops, softShadow } from "@/src/theme";
import { SubjectBadge as SubjectBadgeModel } from "../constants/subjectAppearance";
import SubjectSymbol from "./SubjectSymbol";

type SubjectBadgeProps = {
  badge: SubjectBadgeModel;
  gradient: GradientStops;
  glow: string;
  size: number;
};

/**
 * Round subject emblem lit like a sphere: the accent gradient, a specular
 * highlight at the top left and a shade at the bottom.
 */
const SubjectBadge = ({ badge, gradient, glow, size }: SubjectBadgeProps) => (
  <View
    style={[
      styles.shadowHost,
      {
        width: size,
        height: size,
        borderRadius: size / 2,
        boxShadow: softShadow(glow, size * 0.14, size * 0.32),
      },
    ]}
  >
    <LinearGradient
      colors={gradient}
      start={{ x: 0.15, y: 0 }}
      end={{ x: 0.85, y: 1 }}
      style={[styles.sphere, { borderRadius: size / 2 }]}
    >
      <Svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        style={StyleSheet.absoluteFill}
      >
        <Defs>
          <RadialGradient id="badge-light" cx="32%" cy="24%" r="62%">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.7" />
            <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="badge-shade" cx="60%" cy="95%" r="60%">
            <Stop offset="0" stopColor="#000000" stopOpacity="0.28" />
            <Stop offset="1" stopColor="#000000" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Circle cx="50" cy="50" r="50" fill="url(#badge-shade)" />
        <Circle cx="50" cy="50" r="50" fill="url(#badge-light)" />
      </Svg>
      <SubjectSymbol badge={badge} size={size} color="#FFFFFF" />
    </LinearGradient>
  </View>
);

const styles = StyleSheet.create({
  shadowHost: {
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.5)",
  },
  sphere: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
});

export default memo(SubjectBadge);
