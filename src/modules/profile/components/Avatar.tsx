import React, { memo } from "react";
import { StyleSheet } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import AppText from "@/src/components/ui/AppText";
import { s, usePalette } from "@/src/theme";

/** "Ali Valiyev" → "AV". */
export const getInitials = (name?: string) => {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0][0]?.toUpperCase() ?? "U";
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
};

/** Round badge with the user's initials, ringed in white glass. */
const Avatar = ({ name, size }: { name?: string; size: number }) => {
  const palette = usePalette();

  return (
    <LinearGradient
      colors={["#FFFFFF", "#D8E5FF"]}
      start={{ x: 0.3, y: 0 }}
      end={{ x: 0.7, y: 1 }}
      style={[
        styles.avatar,
        { width: s(size), height: s(size), borderRadius: s(size / 2) },
      ]}
    >
      <AppText
        size={size * 0.37}
        weight="bold"
        color={palette.tones.blue.solid}
      >
        {getInitials(name)}
      </AppText>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  avatar: {
    alignItems: "center",
    justifyContent: "center",
    boxShadow:
      "0px 0px 0px 7px rgba(255, 255, 255, 0.25), 0px 14px 28px 0px rgba(8, 32, 140, 0.32)",
  },
});

export default memo(Avatar);
