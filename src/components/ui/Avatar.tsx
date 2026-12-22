import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import LinearGradient from "@/src/components/ui/LinearGradient";
import AppText from "@/src/components/ui/AppText";
import { s, usePalette } from "@/src/theme";

/** "Ali Valiyev" → "AV". */
export const getInitials = (name?: string) => {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0][0]?.toUpperCase() ?? "U";
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
};

/** Below this size the wide ring would outweigh the badge. */
const SMALL = 48;

/** Round badge with the user's initials, ringed in white glass. */
const Avatar = ({ name, size }: { name?: string; size: number }) => {
  const palette = usePalette();
  const box = {
    width: s(size),
    height: s(size),
    borderRadius: s(size / 2),
  };

  // The ring sits on a plain view: iOS cuts it off a gradient.
  return (
    <View style={[box, size < SMALL ? styles.smallRing : styles.ring]}>
      <LinearGradient
        colors={["#FFFFFF", "#D8E5FF"]}
        start={{ x: 0.3, y: 0 }}
        end={{ x: 0.7, y: 1 }}
        style={[styles.avatar, box]}
      >
        <AppText
          size={size * 0.37}
          weight="bold"
          color={palette.tones.blue.solid}
        >
          {getInitials(name)}
        </AppText>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  avatar: { alignItems: "center", justifyContent: "center" },
  smallRing: { boxShadow: "0px 0px 0px 2px rgba(255, 255, 255, 0.3)" },
  ring: {
    boxShadow:
      "0px 0px 0px 7px rgba(255, 255, 255, 0.25), 0px 14px 28px 0px rgba(8, 32, 140, 0.32)",
  },
});

export default memo(Avatar);
