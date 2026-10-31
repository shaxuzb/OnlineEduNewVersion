import React, { memo } from "react";
import { StyleSheet, Text } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { GradientStops, softShadow } from "@/src/theme";
import { SubjectBadge as SubjectBadgeModel } from "../constants/subjectAppearance";

type SubjectBadgeProps = {
  badge: SubjectBadgeModel;
  gradient: GradientStops;
  glow: string;
  size: number;
};

/** Round, lit subject emblem: Σ for algebra, a compass for geometry, … */
const SubjectBadge = ({ badge, gradient, glow, size }: SubjectBadgeProps) => {
  const isLongText = badge.kind === "text" && badge.value.length > 2;

  return (
    <LinearGradient
      colors={gradient}
      start={{ x: 0.15, y: 0 }}
      end={{ x: 0.85, y: 1 }}
      style={[
        styles.badge,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          boxShadow: softShadow(glow, size * 0.12, size * 0.3),
        },
      ]}
    >
      {badge.kind === "icon" ? (
        <MaterialCommunityIcons
          name={badge.name}
          size={size * 0.52}
          color="#FFFFFF"
        />
      ) : (
        <Text
          style={[styles.text, { fontSize: size * (isLongText ? 0.3 : 0.46) }]}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {badge.value}
        </Text>
      )}
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  badge: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.45)",
  },
  text: {
    color: "#FFFFFF",
    fontWeight: "800",
    paddingHorizontal: 4,
  },
});

export default memo(SubjectBadge);
