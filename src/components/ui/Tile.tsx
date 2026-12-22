import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import LinearGradient from "@/src/components/ui/LinearGradient";
import { dropShadow, gloss, s, ToneKey, usePalette } from "@/src/theme";
import AppText from "./AppText";
import Icon, { IconName } from "./Icon";

type TileProps = {
  tone: ToneKey;
  /** Number or short text. */
  label?: string | number;
  icon?: IconName;
  size?: number;
  radius?: number;
  strokeWidth?: number;
};

/** Rounded gradient square that opens a row. */
const Tile = ({
  tone,
  label,
  icon,
  size = 46,
  radius = 16,
  strokeWidth = 2.2,
}: TileProps) => {
  const colors = usePalette().tones[tone];
  const box = { width: s(size), height: s(size), borderRadius: s(radius) };

  return (
    <View style={[box, dropShadow(colors.glow, 5, 10, colors.gradient[1])]}>
      <LinearGradient
        colors={colors.gradient}
        start={{ x: 0.3, y: 0 }}
        end={{ x: 0.7, y: 1 }}
        style={[styles.fill, box, { boxShadow: gloss() }]}
      >
        {icon ? (
          <Icon
            name={icon}
            size={size * 0.48}
            color="#FFFFFF"
            strokeWidth={strokeWidth}
          />
        ) : (
          <AppText
            size={size * 0.37}
            weight="bold"
            color="white"
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {label}
          </AppText>
        )}
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  fill: { alignItems: "center", justifyContent: "center", padding: 2 },
});

export default memo(Tile);
